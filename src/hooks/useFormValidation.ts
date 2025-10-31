import { useCallback, useMemo, useState } from 'react'

interface UseFormValidationProps {
	maxLength: number
	initialValue?: string
	existingItems?: Array<{ id: string, name: string }>
	editingItemId?: string
}

interface UseFormValidationReturn {
	value: string
	setValue: (value: string) => void
	charCount: number
	isOverLimit: boolean
	isDuplicate: boolean
	isValid: boolean
	reset: () => void
	errors: {
		overLimit: boolean
		duplicate: boolean
	}
}

export const useFormValidation = ({
	maxLength,
	initialValue = '',
	existingItems = [],
	editingItemId,
}: UseFormValidationProps): UseFormValidationReturn => {
	const [value, setValue] = useState(initialValue)

	const charCount = value.length
	const isOverLimit = charCount > maxLength

	const isDuplicate = useMemo(() => {
		if (!value.trim()) return false

		const trimmedValue = value.trim()
		return existingItems.some(item =>
			item.name === trimmedValue && item.id !== editingItemId,
		)
	}, [value, existingItems, editingItemId])

	const isValid = value.trim().length > 0 && !isOverLimit && !isDuplicate

	const reset = useCallback(() => setValue(''), [])

	return useMemo(() => ({
		value,
		setValue,
		charCount,
		isOverLimit,
		isDuplicate,
		isValid,
		reset,
		errors: {
			overLimit: isOverLimit,
			duplicate: isDuplicate,
		},
	}), [value, setValue, charCount, isOverLimit, isDuplicate, isValid, reset])
}
