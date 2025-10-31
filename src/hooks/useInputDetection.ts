import { useCallback, useEffect, useState } from 'react'
import { isQuickInputTarget } from '@/utils/isQuickInputTarget'

interface InputDetectionState {
	currentInput: HTMLInputElement | HTMLTextAreaElement | null
	isVisible: boolean
}

export const useInputDetection = () => {
	const [state, setState] = useState<InputDetectionState>({
		currentInput: null,
		isVisible: false,
	})

	const hideSelector = useCallback(() => {
		setState({ currentInput: null, isVisible: false })
	}, [])

	const handleInputEvent = useCallback((element: HTMLElement) => {
		if (isQuickInputTarget(element)) {
			setState({
				currentInput: element,
				isVisible: true,
			})
		}
		else {
			hideSelector()
		}
	}, [hideSelector])

	const handleClick = useCallback((event: MouseEvent) => {
		handleInputEvent(event.target as HTMLElement)
	}, [handleInputEvent])

	const handleFocus = useCallback((event: FocusEvent) => {
		handleInputEvent(event.target as HTMLElement)
	}, [handleInputEvent])

	useEffect(() => {
		document.addEventListener('click', handleClick, true)
		document.addEventListener('focusin', handleFocus, true)

		return () => {
			document.removeEventListener('click', handleClick, true)
			document.removeEventListener('focusin', handleFocus, true)
		}
	}, [handleClick, handleFocus])

	return {
		currentInput: state.currentInput,
		isVisible: state.isVisible,
		hideSelector,
	}
}
