import type { Category, Tag } from '@/types/tag.types'
import { isCategory, isTag } from '@/types/tag.types'

const isLegacyTag = (tag: unknown): boolean => {
	if (!tag || typeof tag !== 'object') return false

	const candidate = tag as Record<string, unknown>
	return (
		typeof candidate.id === 'string'
		&& typeof candidate.name === 'string'
		&& typeof candidate.content === 'string'
		&& typeof candidate.categoryId === 'string'
		&& (candidate.createdAt === undefined || typeof candidate.createdAt === 'number')
		&& (candidate.order === undefined || typeof candidate.order === 'number')
	)
}

export interface ExportData {
	version: string
	timestamp: string
	data: {
		tags: Tag[]
		categories: Category[]
	}
}

/**
 * Generate a filename for export with current date
 * Format: quick-input-backup-YYYY-MM-DD.json
 */
export const generateFileName = (): string => {
	const date = new Date().toISOString().split('T')[0]
	return `quick-input-backup-${date}.json`
}

/**
 * Validate import data structure
 */
export const validateImportData = (data: unknown): data is ExportData => {
	if (!data || typeof data !== 'object') return false

	const obj = data as Record<string, unknown>

	// Check required fields
	if (typeof obj.version !== 'string') return false
	if (typeof obj.timestamp !== 'string') return false
	if (!obj.data || typeof obj.data !== 'object') return false

	const dataObj = obj.data as Record<string, unknown>

	// Validate tags array
	if (!Array.isArray(dataObj.tags)) return false
	if (!dataObj.tags.every(tag => isTag(tag) || isLegacyTag(tag))) return false

	// Validate categories array
	if (!Array.isArray(dataObj.categories)) return false
	if (!dataObj.categories.every(isCategory)) return false

	return true
}

/**
 * Download JSON data as a file
 */
export const downloadJSON = (data: ExportData, filename: string): void => {
	const jsonString = JSON.stringify(data, null, 2)
	const blob = new Blob([jsonString], { type: 'application/json' })
	const url = URL.createObjectURL(blob)

	const link = document.createElement('a')
	link.href = url
	link.download = filename
	document.body.appendChild(link)
	link.click()
	document.body.removeChild(link)

	URL.revokeObjectURL(url)
}

/**
 * Read file content as text
 */
export const readFileAsText = (file: File): Promise<string> => {
	return new Promise((resolve, reject) => {
		const reader = new FileReader()
		reader.onload = () => resolve(reader.result as string)
		reader.onerror = () => reject(new Error('文件读取失败'))
		reader.readAsText(file)
	})
}
