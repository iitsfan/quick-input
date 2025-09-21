export function isValidInput(
	element: HTMLElement,
): element is HTMLInputElement | HTMLTextAreaElement {
	if (element.tagName !== 'INPUT' && element.tagName !== 'TEXTAREA') {
		return false
	}

	const inputElement = element as HTMLInputElement | HTMLTextAreaElement

	const invalidTypes = [
		'password', 'hidden', 'submit', 'button',
		'checkbox', 'radio',
	]

	return !invalidTypes.includes(inputElement.type)
		&& !inputElement.disabled
		&& !inputElement.readOnly
}

export function getElementPosition(element: HTMLElement) {
	const rect = element.getBoundingClientRect()
	const scrollTop = window.pageYOffset || document.documentElement.scrollTop
	const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft

	return {
		top: rect.bottom + scrollTop,
		left: rect.left + scrollLeft,
		width: rect.width,
	}
}

export function getColorFromClass(colorClass?: string): string {
	if (!colorClass) return '#e5e7eb'

	const colorMap: Record<string, string> = {
		'bg-blue-500': '#3b82f6',
		'bg-green-500': '#10b981',
		'bg-red-500': '#ef4444',
		'bg-yellow-500': '#eab308',
		'bg-purple-500': '#a855f7',
		'bg-pink-500': '#ec4899',
		'bg-indigo-500': '#6366f1',
		'bg-gray-500': '#6b7280',
	}

	return colorMap[colorClass] || '#e5e7eb'
}

export function fillInputWithTag(
	input: HTMLInputElement | HTMLTextAreaElement,
	content: string,
): void {
	input.value = content
	input.dispatchEvent(new Event('input', { bubbles: true }))
	input.dispatchEvent(new Event('change', { bubbles: true }))

	const reactProp = Object.keys(input).find(key =>
		key.startsWith('__reactProps'),
	)

	if (reactProp) {
		const reactProps = (input as any)[reactProp]
		if (reactProps?.onChange) {
			reactProps.onChange({
				target: input,
				currentTarget: input,
			})
		}
	}

	input.focus()
}
