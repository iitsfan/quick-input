import type { Tag } from '@/types/tag.types'
import { toast } from 'sonner'
import { checkInputStatus, fillActiveInput } from '@/utils/messaging'

export const handleTagClick = async (tag: Tag): Promise<void> => {
	const hasInput = await checkInputStatus()
	if (!hasInput) {
		toast.warning('请先点击有效的输入框，再进行填充')
		return
	}

	try {
		const response = await fillActiveInput(tag.content)

		if (response?.success) {
			window.close()
			return
		}

		toast.error('填充失败，请确认输入框是否可编辑')
	}
	catch (error) {
		console.error('填充失败:', error)
		const message = error instanceof Error ? error.message : '未知错误'
		toast.error(`填充过程中出现异常：${message}`)
	}
}
