import type { Tag } from '@/types/tag.types'
import { ClipboardCopy, Edit, Eye, Trash2 } from 'lucide-react'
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
}

const TagList: React.FC<TagListProps> = ({
	tags,
	onFill,
	onEdit,
	onDelete,
}) => {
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
			<Accordion type="single" collapsible className="space-y-3">
				{tags.map(tag => (
					<AccordionItem key={tag.id} value={tag.id} className="bg-card overflow-hidden rounded-lg border shadow-xs">
						<div className="justify之间 flex items-center gap-3 p-3">
							<div className="min-w-0 flex-1">
								<p className="text-foreground text-sm font-medium" title={tag.name}>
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
				))}
			</Accordion>
		</TooltipProvider>
	)
}

export default TagList
