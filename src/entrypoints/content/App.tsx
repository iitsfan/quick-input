import type { TagWithCategory } from '@/types/tag.types'
import React, { useCallback, useEffect, useRef } from 'react'
import TagSelect from '@/components/TagSelect'
import { useTheme } from '@/hooks/useTheme'
import { isQuickInputTarget } from '@/utils/isQuickInputTarget'

const App: React.FC = () => {
	const { currentInput, isVisible, hideSelector } = useInputDetection()
	const { tags, settings, isLoading, onTagClick, onHide } = useTagSelector(currentInput)
	const { resolvedTheme } = useTheme(settings.themeMode ?? 'system')

	const currentInputRef = useRef(currentInput)
	currentInputRef.current = currentInput

	const handleTagClick = useCallback(async (tag: TagWithCategory) => {
		await onTagClick(tag)
		hideSelector()
	}, [onTagClick, hideSelector])

	const handleHide = useCallback(() => {
		hideSelector()
		onHide()
	}, [hideSelector, onHide])

	useEffect(() => {
		const handleMessage = (message: any, sender: any, sendResponse: any) => {
			const getTargetInput = (): HTMLInputElement | HTMLTextAreaElement | null => {
				const input = currentInputRef.current
				if (input && document.contains(input) && isQuickInputTarget(input)) {
					return input
				}
				return null
			}

			if (message.type === 'FILL_INPUT') {
				const targetInput = getTargetInput()
				if (targetInput) {
					fillInputWithTag(targetInput, message.content)
					sendResponse({ success: true })
				}
				else {
					sendResponse({ success: false, error: 'No active input found' })
				}
				return true
			}

			if (message.type === 'CHECK_INPUT_STATUS') {
				const hasTarget = !!getTargetInput()
				sendResponse({ hasActiveInput: hasTarget })
				return true
			}

			if (message.type === 'GET_INPUT_INFO') {
				const targetInput = getTargetInput()
				if (targetInput) {
					sendResponse({
						success: true,
						info: {
							tagName: targetInput.tagName,
							type: targetInput.type || 'text',
							id: targetInput.id,
							className: targetInput.className,
							placeholder: targetInput.placeholder,
							name: (targetInput as HTMLInputElement).name || '',
						},
					})
				}
				else {
					sendResponse({ success: false })
				}
				return true
			}
		}

		browser.runtime.onMessage.addListener(handleMessage)
		return () => browser.runtime.onMessage.removeListener(handleMessage)
	}, [])

	if (!settings.autoShowTagSelector || tags.length === 0 || !isVisible || !currentInput || isLoading) {
		return null
	}

	return (
		<TagSelect
			tags={tags}
			targetInput={currentInput}
			onTagClick={handleTagClick}
			onHide={handleHide}
			appearance={resolvedTheme}
		/>
	)
}

export default App
