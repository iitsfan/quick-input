import { ChevronDownIcon } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface SelectOption {
	value: string
	label: string
}

interface SelectProps {
	value: string
	onValueChange: (value: string) => void
	options: SelectOption[]
	placeholder?: string
	className?: string
}

export const Select: React.FC<SelectProps> = ({
	value,
	onValueChange,
	options,
	placeholder = '请选择',
	className,
}) => {
	const [isOpen, setIsOpen] = useState(false)
	const containerRef = useRef<HTMLDivElement>(null)

	const selectedOption = options.find(option => option.value === value)

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				containerRef.current
				&& !containerRef.current.contains(event.target as Node)
			) {
				setIsOpen(false)
			}
		}

		if (isOpen) {
			document.addEventListener('mousedown', handleClickOutside)
		}

		return () => {
			document.removeEventListener('mousedown', handleClickOutside)
		}
	}, [isOpen])

	const handleToggle = () => {
		setIsOpen(!isOpen)
	}

	const handleSelect = (optionValue: string) => {
		onValueChange(optionValue)
		setIsOpen(false)
	}

	return (
		<div ref={containerRef} className={cn('relative', className)}>
			{/* Trigger */}
			<button
				type="button"
				onClick={handleToggle}
				className="border-input ring-offset-background flex h-9 w-full items-center justify-between rounded-md border bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus:ring-ring focus:ring-2 focus:ring-offset-2 focus:outline-none"
			>
				<span
					className={cn(
						selectedOption ? 'text-foreground' : 'text-muted-foreground',
					)}
				>
					{selectedOption ? selectedOption.label : placeholder}
				</span>
				<ChevronDownIcon
					className={cn(
						'size-4 opacity-50 transition-transform duration-200',
						isOpen && 'rotate-180',
					)}
				/>
			</button>

			{/* Options */}
			{isOpen && (
				<div className="bg-popover text-popover-foreground absolute top-full left-0 z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border shadow-md">
					<div className="p-1">
						{options.map(option => (
							<button
								key={option.value}
								type="button"
								onClick={() => handleSelect(option.value)}
								className={cn(
									'hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground relative flex w-full cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm transition-colors outline-none',
									value === option.value && 'bg-accent text-accent-foreground',
								)}
							>
								{option.label}
								{value === option.value && (
									<span className="absolute right-2 flex size-3.5 items-center justify-center">
										✓
									</span>
								)}
							</button>
						))}
					</div>
				</div>
			)}
		</div>
	)
}
