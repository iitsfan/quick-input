import type { Tag } from '@/types/tag.types'
import { Edit, Trash2 } from 'lucide-react'
import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface TagItemProps {
	tag: Tag
	onTagClick?: (tag: Tag) => void
}

const TagItem: React.FC<TagItemProps> = ({ tag, onTagClick }) => {
	const handleClick = () => {
		if (onTagClick) {
			onTagClick(tag)
		}
	}

	return (
		<Card
			className="hover:border-primary/50 hover:shadow-md cursor-pointer transition-all duration-200 active:scale-95"
			onClick={handleClick}
		>
			<CardContent className="flex h-full items-center justify-center">
				<div className="w-full text-center">
					<h3 className="text-foreground truncate px-1 text-sm font-medium">{tag.name}</h3>
				</div>
			</CardContent>
		</Card>
	)
}

interface TagListProps {
	tags: Tag[]
	onEdit?: (tag: Tag) => void
	onDelete?: (tagId: string) => void
	onTagClick?: (tag: Tag) => void
	isSettingsView?: boolean
}

const TagList: React.FC<TagListProps> = ({
	tags,
	onEdit,
	onDelete,
	onTagClick,
	isSettingsView = false,
}) => {
	const handleDelete = (tagId: string) => {
		onDelete?.(tagId)
	}

	if (tags.length === 0) {
		if (isSettingsView) {
			return (
				<Card>
					<CardHeader>
						<CardTitle className="text-sm">现有标签</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-muted-foreground py-4 text-center">
							<p className="text-sm">还没有标签</p>
						</div>
					</CardContent>
				</Card>
			)
		}

		return (
			<div className="text-muted-foreground flex h-full flex-col items-center justify-center py-8 text-center">
				<p className="text-sm">还没有标签</p>
				<p className="mt-1 text-xs">点击下方按钮添加第一个标签</p>
			</div>
		)
	}

	if (isSettingsView) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className="text-sm">现有标签</CardTitle>
				</CardHeader>
				<CardContent className="max-h-64 space-y-2 overflow-y-auto">
					{tags.map(tag => (
						<div key={tag.id} className="rounded-lg border p-3">
							<div className="space-y-2">
								<div className="flex items-center justify-between">
									<div className="flex-1">
										<div className="mb-1 flex items-center space-x-2">
											<span className="text-sm font-medium">{tag.name}</span>
										</div>
									</div>
									<div className="ml-2 flex space-x-1">
										<Button
											variant="ghost"
											size="sm"
											onClick={() => onEdit?.(tag)}
											className="hover:bg-muted size-8 p-0"
											title="编辑标签"
										>
											<Edit className="size-4" />
										</Button>
										<Button
											variant="ghost"
											size="sm"
											onClick={() => handleDelete(tag.id)}
											className="text-destructive size-8 p-0 hover:bg-destructive/10"
											title="删除标签"
										>
											<Trash2 className="size-4" />
										</Button>
									</div>
								</div>
							</div>
						</div>
					))}
				</CardContent>
			</Card>
		)
	}

	return (
		<div className="grid grid-cols-3 gap-3">
			{tags.map(tag => (
				<TagItem
					key={tag.id}
					tag={tag}
					onTagClick={onTagClick}
				/>
			))}
		</div>
	)
}

export default TagList
