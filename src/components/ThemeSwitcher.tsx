import type { ThemeMode } from '@/types/tag.types'
import { Moon, Sun } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ThemeSwitcherProps {
	value: ThemeMode
	onChange: (mode: ThemeMode) => void
	isDark: boolean
	className?: string
}

const THEME_OPTIONS: { value: ThemeMode, label: string }[] = [
	{ value: 'system', label: '跟随系统' },
	{ value: 'light', label: '浅色模式' },
	{ value: 'dark', label: '深色模式' },
]

const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ value, onChange, isDark, className }) => {
	const [isOpen, setIsOpen] = useState(false)
	const triggerRef = useRef<HTMLDivElement | null>(null)

	useEffect(() => {
		if (!isOpen) return

		const handleClickOutside = (event: MouseEvent) => {
			if (triggerRef.current?.contains(event.target as Node)) return
			setIsOpen(false)
		}

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setIsOpen(false)
			}
		}

		document.addEventListener('mousedown', handleClickOutside)
		document.addEventListener('keydown', handleKeyDown)

		return () => {
			document.removeEventListener('mousedown', handleClickOutside)
			document.removeEventListener('keydown', handleKeyDown)
		}
	}, [isOpen])

	return (
		<div className={cn('relative', className)} ref={triggerRef}>
			<Button
				variant="ghost"
				size="sm"
				onClick={() => setIsOpen(prev => !prev)}
				className="size-10 p-0"
				title="主题切换"
				aria-haspopup="menu"
				aria-expanded={isOpen}
			>
				{isDark ? <Moon className="size-5" /> : <Sun className="size-5" />}
			</Button>
			{isOpen && (
				<div className="bg-popover text-popover-foreground absolute right-0 z-50 mt-2 w-28 rounded-lg border shadow-lg">
					<div className="flex flex-col gap-1 p-1">
						{THEME_OPTIONS.map(option => (
							<button
								type="button"
								key={option.value}
								onClick={() => {
									onChange(option.value)
									setIsOpen(false)
								}}
								className={cn(
									'rounded-md px-3 py-2 text-left text-sm transition-colors',
									value === option.value
										? 'bg-accent text-accent-foreground'
										: 'hover:bg-accent hover:text-accent-foreground',
								)}
							>
								{option.label}
							</button>
						))}
					</div>
				</div>
			)}
		</div>
	)
}

export default ThemeSwitcher
