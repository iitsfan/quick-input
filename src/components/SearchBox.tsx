import { Search, X } from 'lucide-react'
import React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface SearchBoxProps {
	value: string
	onChange: (value: string) => void
	placeholder?: string
}

const SearchBox: React.FC<SearchBoxProps> = ({
	value,
	onChange,
	placeholder = '搜索标签...',
}) => {
	const handleClear = () => {
		onChange('')
	}

	return (
		<div className="relative">
			<Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2 transform" />
			<Input
				type="text"
				value={value}
				onChange={e => onChange(e.target.value)}
				placeholder={placeholder}
				className="px-10"
			/>
			{value && (
				<Button
					variant="ghost"
					size="sm"
					onClick={handleClear}
					className="hover:bg-muted absolute top-1/2 right-1 size-8 -translate-y-1/2 transform p-0"
					title="清除搜索"
				>
					<X className="size-4" />
				</Button>
			)}
		</div>
	)
}

export default SearchBox
