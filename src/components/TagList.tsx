import type { DragEndEvent } from '@dnd-kit/core'
import type { Tag } from '@/types/tag.types'
import {
	DndContext,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
} from '@dnd-kit/core'
import {
	arrayMove,
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
	verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { ClipboardCopy, Edit, Eye, GripVertical, Trash2 } from 'lucide-react'
import React from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface TagListProps {
	tags: Tag[]
	onFill?: (tag: Tag) => void
	onEdit?: (tag: Tag) => void
	onDelete?: (tagId: string) => void
	onReorder?: (orderedIds: string[]) => void
}

interface TagItemBaseProps {
	tag: Tag
	onFill?: (tag: Tag) => void
	onEdit?: (tag: Tag) => void
	onDelete?: (tagId: string) => void
	itemRef?: (element: HTMLDivElement | null) => void
	style?: React.CSSProperties
	dragHandle?: React.ReactNode
}

const TagItemBase: React.FC<TagItemBaseProps> = ({
	tag,
	onFill,
	onEdit,
	onDelete,
	itemRef,
	style,
	dragHandle,
}) => (
	<AccordionItem
		ref={itemRef}
		value={tag.id}
		className="bg-card overflow-hidden rounded-lg border shadow-xs"
		style={style}
	>
		<div className="flex items-center justify-between gap-3 p-3">
			<div className="flex min-w-0 flex-1 items-center">
				{dragHandle}
				<p className="text-foreground ml-2 truncate text-sm font-medium" title={tag.name}>
					{tag.name}
				</p>
			</div>
			<div className="flex shrink-0 items-center gap-1.5">
				{onFill && (
					<Tooltip>
						<TooltipTrigger asChild>
							<Button
								variant="ghost"
								size="icon"
								type="button"
								className="size-8"
								onClick={() => onFill(tag)}
								aria-label="填充到当前输入框"
							>
								<ClipboardCopy className="size-4" />
							</Button>
						</TooltipTrigger>
						<TooltipContent>填充到当前输入框</TooltipContent>
					</Tooltip>
				)}
				<Tooltip>
					<TooltipTrigger asChild>
						<AccordionTrigger className="hover:bg-muted flex size-8 items-center justify-center rounded-md transition-colors">
							<Eye className="size-4" />
							<span className="sr-only">查看内容</span>
						</AccordionTrigger>
					</TooltipTrigger>
					<TooltipContent>查看内容</TooltipContent>
				</Tooltip>
				{onEdit && (
					<Tooltip>
						<TooltipTrigger asChild>
							<Button
								variant="ghost"
								size="icon"
								type="button"
								className="size-8"
								onClick={() => onEdit(tag)}
								aria-label="编辑标签"
							>
								<Edit className="size-4" />
							</Button>
						</TooltipTrigger>
						<TooltipContent>编辑标签</TooltipContent>
					</Tooltip>
				)}
				{onDelete && (
					<AlertDialog>
						<Tooltip>
							<TooltipTrigger asChild>
								<AlertDialogTrigger asChild>
									<Button
										variant="ghost"
										size="icon"
										type="button"
										className="text-destructive size-8 hover:bg-destructive/10"
										aria-label="删除标签"
									>
										<Trash2 className="size-4" />
									</Button>
								</AlertDialogTrigger>
							</TooltipTrigger>
							<TooltipContent>删除标签</TooltipContent>
						</Tooltip>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>确认删除标签</AlertDialogTitle>
								<AlertDialogDescription>
									删除后无法恢复「
									{tag.name}
									」，确定继续吗？
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel>取消</AlertDialogCancel>
								<AlertDialogAction onClick={() => onDelete(tag.id)}>
									确认
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				)}
			</div>
		</div>

		<AccordionContent className="border-t px-3 pt-2 pb-3">
			<div className="text-muted-foreground max-h-40 overflow-y-auto pr-1 text-xs break-words whitespace-pre-wrap">
				{tag.content || '暂无内容'}
			</div>
		</AccordionContent>
	</AccordionItem>
)

interface SortableTagItemProps {
	tag: Tag
	onFill?: (tag: Tag) => void
	onEdit?: (tag: Tag) => void
	onDelete?: (tagId: string) => void
}

const SortableTagItem: React.FC<SortableTagItemProps> = ({
	tag,
	onFill,
	onEdit,
	onDelete,
}) => {
	const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tag.id })

	const style: React.CSSProperties = {
		transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
		transition,
		opacity: isDragging ? 0.96 : 1,
	}

	const dragHandle = (
		<button
			type="button"
			className="hover:bg-muted focus-visible:ring-ring focus-visible:ring-2 -mr-2 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent focus:outline-none"
			aria-label="拖拽排序"
			{...attributes}
			{...listeners}
		>
			<GripVertical className="text-muted-foreground size-4" />
		</button>
	)

	return (
		<TagItemBase
			tag={tag}
			onFill={onFill}
			onEdit={onEdit}
			onDelete={onDelete}
			itemRef={setNodeRef}
			style={style}
			dragHandle={dragHandle}
		/>
	)
}

const StaticTagItem: React.FC<SortableTagItemProps> = ({
	tag,
	onFill,
	onEdit,
	onDelete,
}) => (
	<TagItemBase
		tag={tag}
		onFill={onFill}
		onEdit={onEdit}
		onDelete={onDelete}
	/>
)

const TagList: React.FC<TagListProps> = ({
	tags,
	onFill,
	onEdit,
	onDelete,
	onReorder,
}) => {
	const isSortable = Boolean(onReorder)

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 8 },
		}),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	)

	const handleDragEnd = React.useCallback((event: DragEndEvent) => {
		if (!onReorder) return

		const { active, over } = event
		if (!over || active.id === over.id) return

		const oldIndex = tags.findIndex(tag => tag.id === active.id)
		const newIndex = tags.findIndex(tag => tag.id === over.id)

		if (oldIndex === -1 || newIndex === -1) return

		const reorderedIds = arrayMove(tags, oldIndex, newIndex).map(tag => tag.id)
		onReorder(reorderedIds)
	}, [onReorder, tags])

	if (tags.length === 0) {
		return (
			<div className="text-muted-foreground flex h-full flex-col items-center justify-center py-8 text-center">
				<p className="text-sm">还没有标签</p>
				<p className="mt-1 text-xs">点击下方按钮添加第一个标签</p>
			</div>
		)
	}

	return (
		<TooltipProvider>
			{isSortable
				? (
						<DndContext sensors={sensors} onDragEnd={handleDragEnd}>
							<SortableContext
								items={tags.map(tag => tag.id)}
								strategy={verticalListSortingStrategy}
							>
								<Accordion type="single" collapsible className="space-y-3">
									{tags.map(tag => (
										<SortableTagItem
											key={tag.id}
											tag={tag}
											onFill={onFill}
											onEdit={onEdit}
											onDelete={onDelete}
										/>
									))}
								</Accordion>
							</SortableContext>
						</DndContext>
					)
				: (
						<Accordion type="single" collapsible className="space-y-3">
							{tags.map(tag => (
								<StaticTagItem
									key={tag.id}
									tag={tag}
									onFill={onFill}
									onEdit={onEdit}
									onDelete={onDelete}
								/>
							))}
						</Accordion>
					)}
		</TooltipProvider>
	)
}

export default TagList
