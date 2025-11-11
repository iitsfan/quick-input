import type { Tag, ThemeMode } from '@/types/tag.types'
import { ArrowLeft, Plus, Settings } from 'lucide-react'
import React from 'react'
import CategoryTabs from '@/components/CategoryTabs'
import SearchBox from '@/components/SearchBox'
import SettingsPage from '@/components/SettingsPage'
import TagList from '@/components/TagList'
import ThemeSwitcher from '@/components/ThemeSwitcher'
import { Button } from '@/components/ui/button'
import { useTagStore } from '@/hooks/useTagStore'
import { useTheme } from '@/hooks/useTheme'
import { cn } from '@/lib/utils'
import { BUILTIN_CATEGORY_IDS } from '@/types/tag.types'
import { handleTagClick } from '@/utils/tagActions'

function App() {
	const {
		tags,
		categories,
		activeCategory,
		searchQuery,
		settings,
		reorderTags,
		setSearchQuery,
		setActiveCategory,
		addCategory,
		updateCategory,
		deleteCategory,
		addTag,
		updateTag,
		deleteTag,
		updateSettings,
		getFilteredTags,
		exportConfiguration,
		importConfiguration,
	} = useTagStore()

	const [currentPage, setCurrentPage] = React.useState<'main' | 'settings'>('main')
	const [defaultSettingsTab, setDefaultSettingsTab] = React.useState<'categories' | 'tags' | 'settings'>('categories')
	const [pendingTagCategoryId, setPendingTagCategoryId] = React.useState<string | null>(null)
	const [pendingEditTagId, setPendingEditTagId] = React.useState<string | null>(null)

	const filteredTags = getFilteredTags()
	const { resolvedTheme, isDark } = useTheme(settings.themeMode ?? 'system', { applyToDocument: true })
	const currentTheme = settings.themeMode ?? 'system'

	const goToSettings = (tab: 'categories' | 'tags' | 'settings') => {
		if (tab !== 'tags') {
			setPendingTagCategoryId(null)
			setPendingEditTagId(null)
		}
		setDefaultSettingsTab(tab)
		setCurrentPage('settings')
	}

	const goToAddCategory = () => goToSettings('categories')
	const goToAddTag = () => {
		if (activeCategory && activeCategory !== BUILTIN_CATEGORY_IDS.ALL) {
			setPendingTagCategoryId(activeCategory)
		}
		else {
			setPendingTagCategoryId(null)
		}
		setPendingEditTagId(null)
		goToSettings('tags')
	}

	const handleEditTag = (tag: Tag) => {
		setPendingTagCategoryId(tag.categoryId)
		setPendingEditTagId(tag.id)
		goToSettings('tags')
	}

	const handleDeleteTag = (tagId: string) => {
		deleteTag(tagId)
	}

	const handleSelectTheme = (mode: ThemeMode) => {
		updateSettings({ themeMode: mode })
	}

	const handleTogglePage = () => {
		if (currentPage === 'settings') {
			setPendingTagCategoryId(null)
			setPendingEditTagId(null)
		}
		setCurrentPage(currentPage === 'main' ? 'settings' : 'main')
	}

	return (
		<div
			className={cn('bg-background flex h-142 w-94 flex-col', isDark && 'dark')}
			data-theme={resolvedTheme}
		>
			{/* Header */}
			<div className="bg-background p-4">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-foreground text-lg font-semibold">
							Quick Input
						</h1>
						<p className="text-muted-foreground mt-1 text-xs">
							{currentPage === 'main' ? '快速输入标签管理' : '设置管理'}
						</p>
					</div>
					<div className="flex items-center">
						<ThemeSwitcher value={currentTheme} onChange={handleSelectTheme} isDark={isDark} />
						<Button
							variant="ghost"
							size="sm"
							onClick={handleTogglePage}
							className="size-10 p-0"
							title={currentPage === 'main' ? '设置' : '返回'}
						>
							{currentPage === 'main'
								? (
										<Settings className="size-5" />
									)
								: (
										<ArrowLeft className="size-5" />
									)}
						</Button>
					</div>
				</div>
			</div>

			{currentPage === 'main'
				? (
						<>
							{/* Search Box */}
							<div className="bg-background px-2 pb-4">
								<SearchBox
									value={searchQuery}
									onChange={setSearchQuery}
									placeholder="搜索标签名称或内容..."
								/>
							</div>

							{/* Tabs */}
							<CategoryTabs
								categories={categories}
								activeCategory={activeCategory}
								onCategoryChange={setActiveCategory}
								onAddCategory={goToAddCategory}
							/>

							{/* Content */}
							<div className="flex-1 overflow-y-auto p-4">
								<TagList
									tags={filteredTags}
									onFill={handleTagClick}
									onEdit={handleEditTag}
									onDelete={handleDeleteTag}
									onReorder={activeCategory === BUILTIN_CATEGORY_IDS.ALL ? reorderTags : undefined}
								/>
							</div>

							{/* Add Tag Button */}
							<div className="bg-background p-4">
								<Button
									onClick={goToAddTag}
									className="w-full text-sm font-medium"
									size="lg"
								>
									<Plus className="mr-2 size-4" />
									添加新标签
								</Button>
							</div>
						</>
					)
				: (
						<SettingsPage
							data={{ categories, tags, settings }}
							actions={{
								onAddCategory: addCategory,
								onUpdateCategory: updateCategory,
								onDeleteCategory: deleteCategory,
								onAddTag: addTag,
								onUpdateTag: updateTag,
								onDeleteTag: deleteTag,
								onUpdateSettings: updateSettings,
								exportConfiguration,
								importConfiguration,
							}}
							defaultTab={defaultSettingsTab}
							defaultTagCategoryId={pendingTagCategoryId ?? undefined}
							editingTagId={pendingEditTagId ?? undefined}
							onEditingTagClear={() => setPendingEditTagId(null)}
						/>
					)}
		</div>
	)
}

export default App
