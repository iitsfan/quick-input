import type { Category, PluginSettings, Tag } from '@/types/tag.types'
import { storage } from 'wxt/utils/storage'
import { BUILTIN_CATEGORY_IDS } from '@/types/tag.types'

const DEFAULT_CATEGORIES: Category[] = [
	{ id: BUILTIN_CATEGORY_IDS.ALL, name: '全部' },
	{ id: BUILTIN_CATEGORY_IDS.PERSONAL, name: '个人信息', color: 'bg-blue-500' },
	{ id: BUILTIN_CATEGORY_IDS.WORK, name: '工作', color: 'bg-green-500' },
	{ id: BUILTIN_CATEGORY_IDS.OTHER, name: '其他', color: 'bg-gray-500' },
]

const DEFAULT_SETTINGS: PluginSettings = {
	autoShowTagSelector: true,
	themeMode: 'system',
}

const DEFAULT_UI_STATE = {
	activeCategory: BUILTIN_CATEGORY_IDS.ALL,
	searchQuery: '',
}

export const tagsStorage = storage.defineItem<Tag[]>('local:tags', {
	defaultValue: [],
	version: 1,
})

export const categoriesStorage = storage.defineItem<Category[]>('local:categories', {
	defaultValue: DEFAULT_CATEGORIES,
	version: 1,
})

export const settingsStorage = storage.defineItem<PluginSettings>('local:settings', {
	defaultValue: DEFAULT_SETTINGS,
	version: 1,
})

export const stateStorage = storage.defineItem<{ activeCategory: string, searchQuery: string }>('local:uistate', {
	defaultValue: DEFAULT_UI_STATE,
	version: 1,
})
