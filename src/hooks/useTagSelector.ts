import type { TagWithCategory } from '@/types/tag.types'
import { useCallback, useMemo } from 'react'
import { useTagStore } from '@/hooks/useTagStore'
import { fillInputWithTag } from '@/utils/helpers'

export const useTagSelector = (
	currentInput: HTMLInputElement | HTMLTextAreaElement | null,
) => {
	const { tags: allTags, categories, settings, isLoaded } = useTagStore()

	const tagsWithCategory: TagWithCategory[] = useMemo(() => {
		const sortedTags = [...allTags].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))

		return sortedTags.map((tag) => {
			const category = categories.find(cat => cat.id === tag.categoryId)
			return { ...tag, categoryColor: category?.color }
		})
	}, [allTags, categories])

	const shouldShow = useMemo(() => {
		if (!settings.autoShowTagSelector) return false
		if (tagsWithCategory.length === 0) return false
		if (!currentInput) return false
		return true
	}, [settings.autoShowTagSelector, tagsWithCategory.length, currentInput])

	const tags = useMemo(() => {
		return shouldShow ? tagsWithCategory : []
	}, [shouldShow, tagsWithCategory])

	const onTagClick = useCallback(async (tag: TagWithCategory) => {
		if (currentInput) {
			fillInputWithTag(currentInput, tag.content)
		}
	}, [currentInput])

	const onHide = useCallback(() => {
	}, [])

	return {
		tags,
		settings,
		isLoading: !isLoaded,
		onTagClick,
		onHide,
	}
}
