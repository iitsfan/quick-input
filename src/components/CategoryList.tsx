import type { Category } from '@/types/tag.types'
import { Edit, Trash2 } from 'lucide-react'
import React from 'react'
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BUILTIN_CATEGORY_IDS } from '@/types/tag.types'

interface CategoryListProps {
	categories: Category[]
	onEdit: (category: Category) => void
	onDelete: (categoryId: string) => void
}

const CategoryList: React.FC<CategoryListProps> = ({
	categories,
	onEdit,
	onDelete,
}) => {
	const selectableCategories = categories.filter(cat => cat.id !== BUILTIN_CATEGORY_IDS.ALL)

	const handleDelete = (categoryId: string) => {
		if (categoryId !== BUILTIN_CATEGORY_IDS.ALL) {
			onDelete(categoryId)
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-sm">现有分类</CardTitle>
			</CardHeader>
			<CardContent className="max-h-64 space-y-2 overflow-y-auto">
				{selectableCategories.map(category => (
					<div key={category.id} className="rounded-lg border p-3">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								{category.color && (
									<div
										className={`size-3 rounded-full ${category.color}`}
									/>
								)}
								<span className="text-sm font-medium">{category.name}</span>
							</div>
							<div className="flex space-x-1">
								<Button
									variant="ghost"
									size="sm"
									onClick={() => onEdit(category)}
									className="hover:bg-muted size-8 p-0"
									title="编辑分类"
								>
									<Edit className="size-4" />
								</Button>
								<AlertDialog>
									<AlertDialogTrigger asChild>
										<Button
											variant="ghost"
											size="sm"
											type="button"
											className="text-destructive size-8 p-0 hover:bg-destructive/10"
											title="删除分类"
										>
											<Trash2 className="size-4" />
										</Button>
									</AlertDialogTrigger>
									<AlertDialogContent>
										<AlertDialogHeader>
											<AlertDialogTitle>确认删除分类</AlertDialogTitle>
											<AlertDialogDescription>
												删除后无法恢复「
												{category.name}
												」分类下的全部标签，确定继续吗？
											</AlertDialogDescription>
										</AlertDialogHeader>
										<AlertDialogFooter>
											<AlertDialogCancel>取消</AlertDialogCancel>
											<AlertDialogAction onClick={() => handleDelete(category.id)}>
												确认
											</AlertDialogAction>
										</AlertDialogFooter>
									</AlertDialogContent>
								</AlertDialog>
							</div>
						</div>
					</div>
				))}
			</CardContent>
		</Card>
	)
}

export default CategoryList
