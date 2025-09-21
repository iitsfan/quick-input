import type { TagWithCategory } from '@/types/tag.types'
import React from 'react'
import { Button } from '@/components/ui/button'
import { getColorFromClass } from '@/utils/helpers'

interface TagItemProps {
	tag: TagWithCategory
	onClick: () => void
}

const TagSelectItem: React.FC<TagItemProps> = ({ tag, onClick }) => {
	const dotColor = getColorFromClass(tag.categoryColor)

	const handleMouseDown = async (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()

		if (e.button !== 0) return

		await onClick()
	}

	return (
		<Button
			variant="ghost"
			size="sm"
			className="bg-muted/60 flex size-auto min-h-9 w-auto cursor-pointer items-center justify-start p-2 hover:bg-muted/100"
			onMouseDown={handleMouseDown}
		>
			<span
				className="mr-1.5 size-1.5 shrink-0 rounded-full"
				style={{ backgroundColor: dotColor }}
			/>
			<span className="text-left text-xs whitespace-nowrap">
				{tag.name}
			</span>
		</Button>
	)
}

export default TagSelectItem
