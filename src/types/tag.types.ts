/**
 * Core domain types for Quick Input Chrome Extension
 * Optimized for minimal storage footprint and type safety
 */

/**
 * Tag entity - represents a reusable input content
 */
export interface Tag {
	/** Unique identifier using nanoid */
	id: string
	/** Display name of the tag */
	name: string
	/** Content to be filled into inputs */
	content: string
	/** Reference to parent category ID */
	categoryId: string
	/** Timestamp */
	createdAt: number
	/** Manual order index, lower value means higher priority */
	order?: number
}

/**
 * Category entity - for organizing tags
 */
export interface Category {
	/** Unique identifier using nanoid */
	id: string
	/** Display name of the category */
	name: string
	/** Optional color for UI display (Tailwind CSS class) */
	color?: string
}

/**
 * Application settings
 */
export type ThemeMode = 'light' | 'dark' | 'system'

export interface PluginSettings {
	/** Whether to auto-show tag selector on input focus */
	autoShowTagSelector: boolean
	/** Popup 与内容脚本使用的主题模式 */
	themeMode: ThemeMode
}

/**
 * Complete application state
 */
export interface TagState {
	categories: Category[]
	tags: Tag[]
	activeCategory: string
	settings: PluginSettings
	searchQuery: string
	isLoaded: boolean
}

/**
 * TagStore interface for hook return type
 */
export interface TagStore {
	// Base
	tags: Tag[]
	categories: Category[]
	activeCategory: string
	searchQuery: string
	settings: PluginSettings
	isLoaded: boolean

	// Category
	setActiveCategory: (categoryId: string) => void
	addCategory: (name: string, color?: string) => void
	updateCategory: (id: string, updates: Partial<Category>) => void
	deleteCategory: (id: string) => void

	// Tag
	addTag: (name: string, content: string, categoryId: string) => void
	updateTag: (id: string, updates: Partial<Tag>) => void
	reorderTags: (orderedIds: string[]) => void
	deleteTag: (id: string) => void

	// Search
	setSearchQuery: (query: string) => void
	getFilteredTags: () => Tag[]

	// Settings
	updateSettings: (updates: Partial<PluginSettings>) => void

	// Export/Import
	exportConfiguration: () => { tags: Tag[], categories: Category[] }
	importConfiguration: (data: { tags: Tag[], categories: Category[] }) => Promise<void>
}

/**
 * Tag with resolved category information for display
 */
export interface TagWithCategory extends Tag {
	categoryColor?: string
}

/**
 * Type guards for runtime type checking
 */
export const isTag = (obj: unknown): obj is Tag => {
	return (
		typeof obj === 'object'
		&& obj !== null
		&& typeof (obj as Tag).id === 'string'
		&& typeof (obj as Tag).name === 'string'
		&& typeof (obj as Tag).content === 'string'
		&& typeof (obj as Tag).categoryId === 'string'
		&& typeof (obj as Tag).createdAt === 'number'
		&& ((obj as Tag).order === undefined || typeof (obj as Tag).order === 'number')
	)
}

export const isCategory = (obj: unknown): obj is Category => {
	return (
		typeof obj === 'object'
		&& obj !== null
		&& typeof (obj as Category).id === 'string'
		&& typeof (obj as Category).name === 'string'
	)
}

/**
 * Built-in category IDs - these should never be deleted
 */
export const BUILTIN_CATEGORY_IDS = {
	ALL: 'all',
	PERSONAL: 'personal',
	WORK: 'work',
	OTHER: 'other',
} as const

export type BuiltinCategoryId = typeof BUILTIN_CATEGORY_IDS[keyof typeof BUILTIN_CATEGORY_IDS]
