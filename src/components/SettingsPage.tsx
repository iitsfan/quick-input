import type { Category, PluginSettings, Tag } from '@/types/tag.types'
import React, { useState } from 'react'
import CategoryForm from '@/components/CategoryForm'
import CategoryList from '@/components/CategoryList'
import SettingsTab from '@/components/SettingsTab'
import TagForm from '@/components/TagForm'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface SettingsData {
	categories: Category[]
	tags: Tag[]
	settings: PluginSettings
}

interface SettingsActions {
	onAddCategory: (name: string, color?: string) => void
	onUpdateCategory: (id: string, updates: Partial<Category>) => void
	onDeleteCategory: (categoryId: string) => void
	onAddTag: (name: string, content: string, categoryId: string) => void
	onUpdateTag: (id: string, updates: Partial<Tag>) => void
	onDeleteTag: (id: string) => void
	onUpdateSettings: (updates: Partial<PluginSettings>) => void
	exportConfiguration: () => { tags: Tag[], categories: Category[] }
	importConfiguration: (data: { tags: Tag[], categories: Category[] }) => Promise<void>
}

interface SettingsPageProps {
	data: SettingsData
	actions: SettingsActions
	defaultTab?: 'categories' | 'tags' | 'settings'
	defaultTagCategoryId?: string
	editingTagId?: string
	onEditingTagClear?: () => void
}

const SettingsPage: React.FC<SettingsPageProps> = ({
	data,
	actions,
	defaultTab = 'categories',
	defaultTagCategoryId,
	editingTagId,
	onEditingTagClear,
}) => {
	const [editingCategory, setEditingCategory] = useState<Category | null>(null)
	const [editingTag, setEditingTag] = useState<Tag | null>(null)

	const { categories, tags, settings } = data
	const {
		onAddCategory,
		onUpdateCategory,
		onDeleteCategory,
		onAddTag,
		onUpdateTag,
		onUpdateSettings,
		exportConfiguration,
		importConfiguration,
	} = actions

	const resolvedDefaultTagCategoryId = React.useMemo(() => {
		if (!defaultTagCategoryId) return undefined
		return categories.some(cat => cat.id === defaultTagCategoryId)
			? defaultTagCategoryId
			: undefined
	}, [defaultTagCategoryId, categories])

	const handleCategorySubmit = (name: string, color: string) => {
		if (editingCategory) {
			onUpdateCategory(editingCategory.id, { name, color })
			setEditingCategory(null)
		}
		else {
			onAddCategory(name, color)
		}
	}

	const handleCategoryCancel = () => {
		setEditingCategory(null)
	}

	const handleCategoryEdit = (category: Category) => {
		setEditingCategory(category)
	}

	const handleTagSubmit = (name: string, content: string, categoryId: string) => {
		if (editingTag) {
			onUpdateTag(editingTag.id, { name, content, categoryId })
			setEditingTag(null)
			onEditingTagClear?.()
		}
		else {
			onAddTag(name, content, categoryId)
		}
	}

	const handleTagCancel = () => {
		setEditingTag(null)
		onEditingTagClear?.()
	}

	React.useEffect(() => {
		if (!editingTagId) {
			setEditingTag(null)
			return
		}

		const targetTag = tags.find(tag => tag.id === editingTagId)
		if (targetTag) {
			setEditingTag(targetTag)
		}
	}, [editingTagId, tags])

	return (
		<div className="bg-background flex flex-1 flex-col px-2 pb-4">
			<Tabs defaultValue={defaultTab} className="flex flex-1 flex-col">
				<TabsList className="grid w-full grid-cols-3">
					<TabsTrigger value="categories">分类管理</TabsTrigger>
					<TabsTrigger value="tags">标签管理</TabsTrigger>
					<TabsTrigger value="settings">设置选项</TabsTrigger>
				</TabsList>

				<div className="mt-2 flex-1 overflow-y-auto">
					<TabsContent value="categories" className="mt-0 space-y-4">
						<CategoryForm
							editingCategory={editingCategory}
							categories={categories}
							onSubmit={handleCategorySubmit}
							onCancel={handleCategoryCancel}
						/>

						<CategoryList
							categories={categories}
							onEdit={handleCategoryEdit}
							onDelete={onDeleteCategory}
						/>
					</TabsContent>

					<TabsContent value="tags" className="mt-0 space-y-4">
						<TagForm
							categories={categories}
							tags={tags}
							editingTag={editingTag}
							presetCategoryId={resolvedDefaultTagCategoryId}
							onSubmit={handleTagSubmit}
							onCancel={handleTagCancel}
						/>
					</TabsContent>

					<TabsContent value="settings" className="mt-0 space-y-4">
						<SettingsTab
							settings={settings}
							onUpdateSettings={onUpdateSettings}
							exportConfiguration={exportConfiguration}
							importConfiguration={importConfiguration}
						/>
					</TabsContent>
				</div>
			</Tabs>
		</div>
	)
}
export default SettingsPage
