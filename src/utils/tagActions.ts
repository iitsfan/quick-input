import type { Tag } from '@/types/tag.types'
import { checkInputStatus, fillActiveInput } from '@/utils/messaging'

export const handleTagClick = async (tag: Tag): Promise<void> => {
	const hasInput = await checkInputStatus()
	if (!hasInput) return

	try {
		const response = await fillActiveInput(tag.content)

		if (response?.success) {
			window.close()
		}
	}
	catch (error) {
		console.error('填充失败:', error)
	}
}
