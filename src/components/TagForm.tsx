import type { Category, Tag } from '@/types/tag.types'
import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useFormValidation } from '@/hooks/useFormValidation'
import { cn } from '@/lib/utils'
import { BUILTIN_CATEGORY_IDS } from '@/types/tag.types'

interface TagFormProps {
	categories: Category[]
	tags: Tag[]
	editingTag: Tag | null
	presetCategoryId?: string
	onSubmit: (name: string, content: string, categoryId: string) => void
	onCancel: () => void
}

const TagForm: React.FC<TagFormProps> = ({
	categories,
	tags,
	editingTag,
	presetCategoryId,
	onSubmit,
	onCancel,
}) => {
	const tagName = useFormValidation({
		maxLength: 10,
		initialValue: editingTag?.name || '',
		existingItems: tags,
		editingItemId: editingTag?.id,
	})

	const { setValue: setTagNameValue, reset: resetTagName } = tagName

	const [tagContent, setTagContent] = React.useState(editingTag?.content || '')
	const [selectedCategoryId, setSelectedCategoryId] = React.useState(() => {
		if (editingTag?.categoryId) {
			return editingTag.categoryId
		}
		if (
			presetCategoryId
			&& categories.some(cat => cat.id === presetCategoryId && cat.id !== BUILTIN_CATEGORY_IDS.ALL)
		) {
			return presetCategoryId
		}
		return ''
	})

	const [, setSelectKey] = React.useState(0)

	const selectableCategories = React.useMemo(
		() => categories.filter(cat => cat.id !== BUILTIN_CATEGORY_IDS.ALL),
		[categories],
	)

	React.useEffect(() => {
		if (editingTag) {
			setTagNameValue(editingTag.name)
			setTagContent(editingTag.content)
			setSelectedCategoryId(editingTag.categoryId)
		}
		else {
			resetTagName()
			setTagContent('')
			setSelectKey(prev => prev + 1)
		}
	}, [editingTag, resetTagName, setTagNameValue])

	React.useEffect(() => {
		if (editingTag) return

		const availableCategoryId = presetCategoryId
			&& selectableCategories.some(cat => cat.id === presetCategoryId)
			? presetCategoryId
			: ''

		setSelectedCategoryId(availableCategoryId)
	}, [editingTag, presetCategoryId, selectableCategories])

	const handleSubmit = () => {
		if (tagName.isValid && tagContent.trim() && selectedCategoryId) {
			onSubmit(tagName.value.trim(), tagContent.trim(), selectedCategoryId)
			if (!editingTag) {
				resetTagName()
				setTagContent('')
				setSelectedCategoryId('')
				setSelectKey(prev => prev + 1)
			}
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-sm">
					{editingTag ? '修改标签' : '添加新标签'}
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				<div>
					<div className="mb-1 flex items-center justify-between">
						<span className="text-muted-foreground block text-xs font-medium">
							标签名称
						</span>
						<span
							className={cn(
								'text-xs',
								tagName.isOverLimit
									? 'text-destructive'
									: 'text-muted-foreground',
							)}
						>
							{tagName.charCount}
							/10
						</span>
					</div>
					<Input
						type="text"
						value={tagName.value}
						onChange={e => tagName.setValue(e.target.value)}
						placeholder="输入标签名称"
						className={cn(
							'text-sm',
							tagName.isOverLimit
								? 'border-destructive focus:ring-destructive'
								: '',
						)}
						maxLength={15}
					/>
					{tagName.errors.overLimit && (
						<p className="text-destructive mt-1 text-xs">
							标签名称不能超过15个字符
						</p>
					)}
					{tagName.errors.duplicate && (
						<p className="text-destructive mt-1 text-xs">标签名称已存在</p>
					)}
				</div>

				<div>
					<span className="text-muted-foreground mb-1 block text-xs font-medium">
						标签内容
					</span>
					<Textarea
						value={tagContent}
						onChange={e => setTagContent(e.target.value)}
						placeholder="输入要快速填入的内容"
						className="resize-none text-sm"
						rows={3}
					/>
				</div>

				<div>
					<span className="text-muted-foreground mb-1 block text-xs font-medium">
						分类
					</span>
					{selectableCategories.length > 0
						? (
								<Select
									value={selectedCategoryId}
									onValueChange={setSelectedCategoryId}
									options={selectableCategories.map(cat => ({
										value: cat.id,
										label: cat.name,
									}))}
									placeholder="选择分类"
								/>
							)
						: (
								<div className="text-muted-foreground bg-muted/50 rounded-lg border p-2 text-sm">
									请先添加分类
								</div>
							)}
				</div>

				<div className="flex space-x-2">
					<Button
						onClick={handleSubmit}
						disabled={
							!tagName.isValid
							|| !tagContent.trim()
							|| !selectedCategoryId
							|| selectableCategories.length === 0
						}
						className="flex-1 text-sm"
					>
						{editingTag ? '保存修改' : '添加标签'}
					</Button>
					{editingTag && (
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

export default TagForm
