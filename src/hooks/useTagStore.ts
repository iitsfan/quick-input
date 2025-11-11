import type { Category, PluginSettings, Tag, TagStore } from '@/types/tag.types'
import { nanoid } from 'nanoid'
import { useCallback, useEffect, useState } from 'react'
import { BUILTIN_CATEGORY_IDS } from '@/types/tag.types'
import { categoriesStorage, settingsStorage, stateStorage, tagsStorage } from '@/utils/tagStorage'

const DEFAULT_SETTINGS: PluginSettings = {
	autoShowTagSelector: true,
	themeMode: 'system',
}

const withDefaultSettings = (raw?: Partial<PluginSettings> | null): PluginSettings => ({
	autoShowTagSelector: raw?.autoShowTagSelector ?? DEFAULT_SETTINGS.autoShowTagSelector,
	themeMode: raw?.themeMode ?? DEFAULT_SETTINGS.themeMode,
})

export const useTagStore = (): TagStore => {
	const [tags, setTags] = useState<Tag[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [settings, setSettings] = useState<PluginSettings>(DEFAULT_SETTINGS)
	const [activeCategory, setActiveCategory] = useState<string>(BUILTIN_CATEGORY_IDS.ALL)
	const [searchQuery, setSearchQuery] = useState<string>('')
	const [isLoaded, setIsLoaded] = useState(false)

	const ensureTagTimestamps = useCallback((tagList: Tag[]): Tag[] => {
		if (!tagList.length) return tagList
		const hasLegacyTag = tagList.some(tag => typeof tag.createdAt !== 'number')

		if (!hasLegacyTag) return tagList

		const baseTime = Date.now() - tagList.length
		const normalizedTags = tagList.map((tag, index) => {
			if (typeof tag.createdAt === 'number') return tag
			return { ...tag, createdAt: baseTime + index }
		})

		tagsStorage.setValue(normalizedTags)
		return normalizedTags
	}, [])

	const ensureTagOrder = useCallback((tagList: Tag[]): Tag[] => {
		if (!tagList.length) return tagList

		const hasExplicitOrder = tagList.every(tag => typeof tag.order === 'number')

		const ordered = hasExplicitOrder
			? [...tagList].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
			: [...tagList].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))

		let needsReindex = !hasExplicitOrder
		if (!needsReindex) {
			for (let index = 0; index < ordered.length; index += 1) {
				if ((ordered[index].order ?? index) !== index) {
					needsReindex = true
					break
				}
			}
		}

		if (!needsReindex) {
			return ordered
		}

		return ordered.map((tag, index) => (tag.order === index ? tag : { ...tag, order: index }))
	}, [])

	const applyTagsUpdate = useCallback((updater: (current: Tag[]) => Tag[]) => {
		setTags((prev) => {
			const updated = updater(prev)
			const reindexed = updated.map((tag, index) => (tag.order === index ? tag : { ...tag, order: index }))
			tagsStorage.setValue(reindexed)
			return reindexed
		})
	}, [])

	// 初始化数据加载
	useEffect(() => {
		const loadData = async () => {
			try {
				const [tagsData, categoriesData, settingsData, uiStateData] = await Promise.all([
					tagsStorage.getValue(),
					categoriesStorage.getValue(),
					settingsStorage.getValue(),
					stateStorage.getValue(),
				])

				const normalizedTags = tagsData ? ensureTagTimestamps(tagsData) : []
				const orderedTags = ensureTagOrder(normalizedTags)
				setTags(orderedTags)
				if (orderedTags !== normalizedTags) {
					tagsStorage.setValue(orderedTags)
				}

				if (categoriesData) setCategories(categoriesData)
				const normalizedSettings = withDefaultSettings(settingsData)
				setSettings(normalizedSettings)
				if (!settingsData || settingsData.themeMode === undefined) {
					settingsStorage.setValue(normalizedSettings)
				}
				if (uiStateData) {
					setActiveCategory(uiStateData.activeCategory)
					setSearchQuery(uiStateData.searchQuery)
				}
			}
			catch (error) {
				console.error('Failed to load data:', error)
			}
			finally {
				setIsLoaded(true)
			}
		}

		loadData()
	}, [ensureTagTimestamps, ensureTagOrder])

	// 存储监听 - 保持响应式更新
	useEffect(() => {
		const unsubscribers = [
			tagsStorage.watch((newTags) => {
				if (!newTags) return

				const normalized = ensureTagTimestamps(newTags)
				const ordered = ensureTagOrder(normalized)
				setTags(ordered)
			}),
			categoriesStorage.watch(newCategories => newCategories && setCategories(newCategories)),
			settingsStorage.watch((newSettings) => {
				if (!newSettings) return
				setSettings(withDefaultSettings(newSettings))
			}),
			stateStorage.watch((newState) => {
				if (newState) {
					setActiveCategory(newState.activeCategory)
					setSearchQuery(newState.searchQuery)
				}
			}),
		]

		return () => unsubscribers.forEach(unsub => unsub())
	}, [ensureTagTimestamps, ensureTagOrder])

	// 分类管理
	const handleSetActiveCategory = (categoryId: string) => {
		setActiveCategory(categoryId)
		stateStorage.setValue({ activeCategory: categoryId, searchQuery })
	}

	const addCategory = (name: string, color?: string): string => {
		const newCategory: Category = {
			id: nanoid(),
			name: name.trim(),
			color: color || 'bg-gray-500',
		}
		const updatedCategories = [...categories, newCategory]
		setCategories(updatedCategories)
		categoriesStorage.setValue(updatedCategories)
		return newCategory.id
	}

	const updateCategory = (id: string, updates: Partial<Category>) => {
		const updatedCategories = categories.map(cat =>
			cat.id === id ? { ...cat, ...updates } : cat,
		)
		setCategories(updatedCategories)
		categoriesStorage.setValue(updatedCategories)
	}

	const deleteCategory = (id: string) => {
		if (id === BUILTIN_CATEGORY_IDS.ALL) return

		const updatedCategories = categories.filter(cat => cat.id !== id)
		const updatedTags = tags.filter(tag => tag.categoryId !== id)

		setCategories(updatedCategories)
		const reindexedTags = updatedTags.map((tag, index) => (tag.order === index ? tag : { ...tag, order: index }))
		setTags(reindexedTags)
		categoriesStorage.setValue(updatedCategories)
		tagsStorage.setValue(reindexedTags)

		// 切换到全部分类如果删除的是当前激活分类
		if (activeCategory === id) {
			const newActiveCategory = BUILTIN_CATEGORY_IDS.ALL
			setActiveCategory(newActiveCategory)
			stateStorage.setValue({ activeCategory: newActiveCategory, searchQuery })
		}
	}

	// 标签管理
	const addTag = (name: string, content: string, categoryId: string): string => {
		const newTag: Tag = {
			id: nanoid(),
			name: name.trim(),
			content: content.trim(),
			categoryId,
			createdAt: Date.now(),
			order: 0,
		}
		applyTagsUpdate(prev => [newTag, ...prev])

		return newTag.id
	}

	const updateTag = (id: string, updates: Partial<Tag>) => {
		applyTagsUpdate(prev => prev.map(tag =>
			tag.id === id ? { ...tag, ...updates } : tag,
		))
	}

	const deleteTag = (id: string) => {
		applyTagsUpdate(prev => prev.filter(tag => tag.id !== id))
	}

	const reorderTags = useCallback((orderedIds: string[]) => {
		if (!orderedIds.length) return

		applyTagsUpdate((prev) => {
			if (!prev.length) return prev

			const idToTag = new Map(prev.map(tag => [tag.id, tag]))
			const seen = new Set<string>()
			const reordered: Tag[] = []

			for (const id of orderedIds) {
				const tag = idToTag.get(id)
				if (tag && !seen.has(id)) {
					reordered.push(tag)
					seen.add(id)
				}
			}

			if (!reordered.length) {
				return prev
			}

			for (const tag of prev) {
				if (!seen.has(tag.id)) {
					reordered.push(tag)
				}
			}

			return reordered
		})
	}, [applyTagsUpdate])

	// 搜索
	const handleSetSearchQuery = (query: string) => {
		setSearchQuery(query)
		stateStorage.setValue({ activeCategory, searchQuery: query })
	}

	// 过滤标签
	const getFilteredTags = useCallback(() => {
		let filteredTags = tags

		if (activeCategory !== BUILTIN_CATEGORY_IDS.ALL) {
			filteredTags = filteredTags.filter(tag => tag.categoryId === activeCategory)
		}

		if (searchQuery.trim()) {
			const query = searchQuery.toLowerCase()
			filteredTags = filteredTags.filter(tag =>
				tag.name.toLowerCase().includes(query)
				|| tag.content.toLowerCase().includes(query),
			)
		}

		const result = filteredTags === tags ? [...filteredTags] : filteredTags.slice()

		if (activeCategory === BUILTIN_CATEGORY_IDS.ALL) {
			return result
		}

		return result.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))
	}, [tags, activeCategory, searchQuery])

	// 设置管理
	const updateSettings = (updates: Partial<PluginSettings>) => {
		const updatedSettings = withDefaultSettings({ ...settings, ...updates })
		setSettings(updatedSettings)
		settingsStorage.setValue(updatedSettings)
	}

	// 配置导出/导入
	const exportConfiguration = (): { tags: Tag[], categories: Category[] } => {
		return { tags, categories }
	}

	const importConfiguration = async (data: { tags: Tag[], categories: Category[] }): Promise<void> => {
		const normalizedTags = ensureTagTimestamps(data.tags)
		const orderedTags = ensureTagOrder(normalizedTags)
		setTags(orderedTags)
		setCategories(data.categories)
		await Promise.all([
			tagsStorage.setValue(orderedTags),
			categoriesStorage.setValue(data.categories),
		])
	}

	return {
		tags,
		categories,
		activeCategory,
		searchQuery,
		settings,
		isLoaded,
		setActiveCategory: handleSetActiveCategory,
		addCategory,
		updateCategory,
		deleteCategory,
		addTag,
		updateTag,
		reorderTags,
		deleteTag,
		setSearchQuery: handleSetSearchQuery,
		getFilteredTags,
		updateSettings,
		exportConfiguration,
		importConfiguration,
	}
}
