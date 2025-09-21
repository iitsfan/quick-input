export interface InputInfo {
	tagName: string
	type: string
	id: string
	className: string
	placeholder: string
	name: string
}

/**
 * 消息发送
 */
export const sendMessageToContent = async (message: {
	type: 'FILL_INPUT' | 'CHECK_INPUT_STATUS' | 'GET_INPUT_INFO'
	content?: string
}) => {
	const [currentTab] = await browser.tabs.query({ active: true, currentWindow: true })

	if (!currentTab?.id) {
		throw new Error('无法找到当前标签页')
	}

	return browser.tabs.sendMessage(currentTab.id, message)
}

/**
 * 填充输入框
 */
export const fillActiveInput = (content: string) =>
	sendMessageToContent({ type: 'FILL_INPUT', content })

/**
 * 检查输入状态
 */
export const checkInputStatus = async (): Promise<boolean> => {
	try {
		const response = await sendMessageToContent({ type: 'CHECK_INPUT_STATUS' })
		return response?.hasActiveInput || false
	}
	catch {
		return false
	}
}

/**
 * 获取输入框信息
 */
export const getInputInfo = async (): Promise<InputInfo | null> => {
	try {
		const response = await sendMessageToContent({ type: 'GET_INPUT_INFO' })
		return response?.success ? response.info : null
	}
	catch {
		return null
	}
}
