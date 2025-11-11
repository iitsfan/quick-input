import type { TagWithCategory, ThemeMode } from '@/types/tag.types'
import { X } from 'lucide-react'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import TagSelectItem from '@/components/TagSelectItem'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { getElementPosition } from '@/utils/helpers'

interface TagSelectProps {
	tags: TagWithCategory[]
	targetInput: HTMLInputElement | HTMLTextAreaElement
	onTagClick: (tag: TagWithCategory) => void
	onHide: () => void
	appearance?: Extract<ThemeMode, 'light' | 'dark'>
}

const BASE_FONT_SIZE = 16

const getRootScale = () => {
	try {
		const rootFontSize = Number.parseFloat(
			getComputedStyle(document.documentElement).fontSize || String(BASE_FONT_SIZE),
		)

		if (!Number.isFinite(rootFontSize) || rootFontSize <= 0) {
			return 1
		}

		return BASE_FONT_SIZE / rootFontSize
	}
	catch {
		return 1
	}
}

const TagSelect: React.FC<TagSelectProps> = ({
	tags,
	targetInput,
	onTagClick,
	onHide,
	appearance = 'light',
}) => {
	const containerRef = useRef<HTMLDivElement>(null)
	const [searchText, setSearchText] = useState<string>('')
	const isDarkTheme = appearance === 'dark'

	// 与当前输入框初始内容对齐
	useEffect(() => {
		setSearchText(targetInput?.value ?? '')
	}, [targetInput])

	useEffect(() => {
		if (!targetInput) return

		const syncSearchText = () => {
			setSearchText(targetInput.value ?? '')
		}

		// 监听输入框内容变化，驱动标签智能匹配
		targetInput.addEventListener('input', syncSearchText)
		targetInput.addEventListener('change', syncSearchText)
		targetInput.addEventListener('keyup', syncSearchText)

		return () => {
			targetInput.removeEventListener('input', syncSearchText)
			targetInput.removeEventListener('change', syncSearchText)
			targetInput.removeEventListener('keyup', syncSearchText)
		}
	}, [targetInput])

	const filteredTags = useMemo(() => {
		if (tags.length === 0) return []

		const query = searchText.trim().toLowerCase()
		if (!query) {
			return tags
		}

		const matched = tags.filter((tag) => {
			const nameMatched = tag.name.toLowerCase().includes(query)
			const contentMatched = tag.content.toLowerCase().includes(query)
			return nameMatched || contentMatched
		})

		return matched.length > 0 ? matched : tags
	}, [searchText, tags])

	useEffect(() => {
		const updatePosition = () => {
			if (!containerRef.current || !targetInput) return

			const position = getElementPosition(targetInput)
			const container = containerRef.current
			const scale = getRootScale()

			container.style.position = 'absolute'
			container.style.top = `${position.top + 4}px`
			container.style.left = `${position.left}px`
			container.style.zIndex = '999999'
			container.style.transformOrigin = 'top left'
			container.style.transform = `scale(${scale})`
		}

		updatePosition()

		const handleScroll = () => updatePosition()
		const handleResize = () => updatePosition()

		window.addEventListener('scroll', handleScroll, { passive: true })
		window.addEventListener('resize', handleResize, { passive: true })

		return () => {
			window.removeEventListener('scroll', handleScroll)
			window.removeEventListener('resize', handleResize)
		}
	}, [targetInput])

	useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			// 防止与输入框的click/focus事件冲突
			const target = e.target as HTMLElement

			// 如果点击的是targetInput，不隐藏（因为会重新显示）
			if (target === targetInput) {
				return
			}

			// 如果点击的是TagSelect容器内部，不隐藏
			if (containerRef.current && containerRef.current.contains(target)) {
				return
			}

			// 其他情况才隐藏
			onHide()
		}

		// 延迟添加监听器，避免与触发显示的事件冲突
		const timer = setTimeout(() => {
			document.addEventListener('click', handleClickOutside)
		}, 0)

		return () => {
			clearTimeout(timer)
			document.removeEventListener('click', handleClickOutside)
		}
	}, [onHide, targetInput])

	if (tags.length === 0) {
		return null
	}

	return (
		<div
			ref={containerRef}
			className={cn('qi-tag-select-root', isDarkTheme && 'dark')}
			data-theme={appearance}
		>
			<Card className="max-h-60 max-w-96 min-w-56 gap-2 overflow-y-auto border px-3 py-2 shadow-lg transition-colors">
				<div className="flex items-center justify-between">
					<span className="text-muted-foreground text-xs font-medium">Quick Input</span>
					<button
						type="button"
						className="hover:bg-muted focus-visible:ring-ring focus-visible:ring-2 inline-flex size-5 items-center justify-center rounded-sm focus:outline-none"
						onPointerDown={(event) => {
							// 阻止按钮抢占焦点，避免输入框重新触发 focus
							event.preventDefault()
						}}
						onClick={(event) => {
							event.stopPropagation()
							onHide()
						}}
						aria-label="关闭标签选择"
					>
						<X className="text-muted-foreground size-3" strokeWidth={2} />
					</button>
				</div>
				<div className="flex flex-wrap gap-1">
					{filteredTags.map(tag => (
						<TagSelectItem
							key={tag.id}
							tag={tag}
							onClick={() => onTagClick(tag)}
						/>
					))}
				</div>
			</Card>
		</div>
	)
}

export default TagSelect
