import type { Category, PluginSettings, Tag, TagStore } from '@/types/tag.types'
import { nanoid } from 'nanoid'
import { useCallback, useEffect, useState } from 'react'
import { BUILTIN_CATEGORY_IDS } from '@/types/tag.types'
import { categoriesStorage, settingsStorage, stateStorage, tagsStorage } from '@/utils/tagStorage'

export const useTagStore = (): TagStore => {
	const [tags, setTags] = useState<Tag[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [settings, setSettings] = useState<PluginSettings>({ autoShowTagSelector: true })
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

				if (tagsData) setTags(ensureTagTimestamps(tagsData))
				if (categoriesData) setCategories(categoriesData)
				if (settingsData) setSettings(settingsData)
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
	}, [ensureTagTimestamps])

	// 存储监听 - 保持响应式更新
	useEffect(() => {
		const unsubscribers = [
			tagsStorage.watch(newTags => newTags && setTags(ensureTagTimestamps(newTags))),
			categoriesStorage.watch(newCategories => newCategories && setCategories(newCategories)),
			settingsStorage.watch(newSettings => newSettings && setSettings(newSettings)),
			stateStorage.watch((newState) => {
				if (newState) {
					setActiveCategory(newState.activeCategory)
					setSearchQuery(newState.searchQuery)
				}
			}),
		]

		return () => unsubscribers.forEach(unsub => unsub())
	}, [ensureTagTimestamps])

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
		setTags(updatedTags)
		categoriesStorage.setValue(updatedCategories)
		tagsStorage.setValue(updatedTags)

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
		}
		const updatedTags = [...tags, newTag]
		setTags(updatedTags)
		tagsStorage.setValue(updatedTags)
		return newTag.id
	}

	const updateTag = (id: string, updates: Partial<Tag>) => {
		const updatedTags = tags.map(tag =>
			tag.id === id ? { ...tag, ...updates } : tag,
		)
		setTags(updatedTags)
		tagsStorage.setValue(updatedTags)
	}

	const deleteTag = (id: string) => {
		const updatedTags = tags.filter(tag => tag.id !== id)
		setTags(updatedTags)
		tagsStorage.setValue(updatedTags)
	}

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

		return [...filteredTags].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))
	}, [tags, activeCategory, searchQuery])

	// 设置管理
	const updateSettings = (updates: Partial<PluginSettings>) => {
		const updatedSettings = { ...settings, ...updates }
		setSettings(updatedSettings)
		settingsStorage.setValue(updatedSettings)
	}

	// 配置导出/导入
	const exportConfiguration = (): { tags: Tag[], categories: Category[] } => {
		return { tags, categories }
	}

	const importConfiguration = async (data: { tags: Tag[], categories: Category[] }): Promise<void> => {
		const normalizedTags = ensureTagTimestamps(data.tags)
		setTags(normalizedTags)
		setCategories(data.categories)
		await Promise.all([
			tagsStorage.setValue(normalizedTags),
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
		deleteTag,
		setSearchQuery: handleSetSearchQuery,
		getFilteredTags,
		updateSettings,
		exportConfiguration,
		importConfiguration,
	}
}
