const TEXT_INPUT_TYPES = new Set<Lowercase<string>>([
	'text',
	'email',
	'tel',
	'url',
	'search',
	'password',
	'number',
])

const BLOCKED_INPUT_TYPES = new Set<Lowercase<string>>([
	'hidden',
	'submit',
	'button',
	'checkbox',
	'radio',
	'file',
	'date',
	'time',
	'datetime-local',
	'month',
	'week',
	'color',
])

export const isQuickInputTarget = (
	element: HTMLElement,
): element is HTMLInputElement | HTMLTextAreaElement => {
	if (element.matches('input, textarea')) {
		const inputElement = element as HTMLInputElement | HTMLTextAreaElement

		if (inputElement.disabled || inputElement.readOnly) {
			return false
		}

		if (inputElement instanceof HTMLTextAreaElement) {
			return true
		}

		const type = inputElement.type.toLowerCase() as Lowercase<string>

		if (BLOCKED_INPUT_TYPES.has(type)) {
			return false
		}

		return TEXT_INPUT_TYPES.has(type)
	}

	return element instanceof HTMLElement && element.isContentEditable
}
