import type { Category } from '@/types/tag.types'
import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { getColorFromClass } from '@/utils/helpers'

interface CategoryFormProps {
	editingCategory: Category | null
	categories: Category[]
	onSubmit: (name: string, color: string) => void
	onCancel: () => void
}

const CategoryForm: React.FC<CategoryFormProps> = ({
	editingCategory,
	categories,
	onSubmit,
	onCancel,
}) => {
	const categoryName = useFormValidation({
		maxLength: 10,
		initialValue: editingCategory?.name || '',
		existingItems: categories,
		editingItemId: editingCategory?.id,
	})

	const [selectedColor, setSelectedColor] = React.useState(
		editingCategory?.color || 'bg-blue-500',
	)

	const { setValue: setCategoryNameValue, reset: resetCategoryName } = categoryName

	const colors = [
		'bg-blue-500',
		'bg-green-500',
		'bg-purple-500',
		'bg-red-500',
		'bg-yellow-500',
		'bg-pink-500',
		'bg-indigo-500',
		'bg-gray-500',
	]

	React.useEffect(() => {
		if (editingCategory) {
			setCategoryNameValue(editingCategory.name)
			setSelectedColor(editingCategory.color || 'bg-blue-500')
		}
		else {
			resetCategoryName()
			setSelectedColor('bg-blue-500')
		}
	}, [editingCategory, resetCategoryName, setCategoryNameValue])

	const handleSubmit = () => {
		if (categoryName.isValid) {
			onSubmit(categoryName.value.trim(), selectedColor)
			if (!editingCategory) {
				categoryName.reset()
				setSelectedColor('bg-blue-500')
			}
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-sm">
					{editingCategory ? '修改分类' : '添加新分类'}
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				<div>
					<div className="mb-1 flex items-center justify-between">
						<span className="text-muted-foreground block text-xs font-medium">
							分类名称
						</span>
						<span className={cn(
							'text-xs',
							categoryName.isOverLimit ? 'text-destructive' : 'text-muted-foreground',
						)}
						>
							{categoryName.charCount}
							/10
						</span>
					</div>
					<Input
						type="text"
						value={categoryName.value}
						onChange={e => categoryName.setValue(e.target.value)}
						placeholder="输入分类名称"
						className={cn(
							'text-sm',
							categoryName.isOverLimit ? 'border-destructive focus:ring-destructive' : '',
						)}
						maxLength={15}
					/>
					{categoryName.errors.overLimit && (
						<p className="text-destructive mt-1 text-xs">
							分类名称不能超过10个字符
						</p>
					)}
					{categoryName.errors.duplicate && (
						<p className="text-destructive mt-1 text-xs">
							分类名称已存在
						</p>
					)}
				</div>

				<div>
					<span className="text-muted-foreground mb-1 block text-xs font-medium">
						颜色
					</span>
					<div className="flex space-x-2">
						{colors.map(color => (
							<Button
								key={color}
								variant="ghost"
								size="sm"
								type="button"
								onClick={() => setSelectedColor(color)}
								className={cn(
									'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 size-6 cursor-pointer rounded-full border-2 p-0 transition',
									selectedColor === color
										? 'ring-primary ring-2 ring-offset-2'
										: 'ring-transparent',
								)}
								style={{ backgroundColor: getColorFromClass(color) }}
								title={color.replace('bg-', '').replace('-500', '')}
								aria-label={`选择${color.replace('bg-', '').replace('-500', '')}颜色`}
							/>
						))}
					</div>
				</div>

				<div className="flex space-x-2">
					<Button
						onClick={handleSubmit}
						disabled={!categoryName.isValid}
						className="flex-1 text-sm"
					>
						{editingCategory ? '保存修改' : '添加分类'}
					</Button>
					{editingCategory && (
						<Button
							onClick={onCancel}
							variant="outline"
							className="flex-1 text-sm"
						>
							取消
						</Button>
					)}
				</div>
			</CardContent>
		</Card>
	)
}

export default CategoryForm
