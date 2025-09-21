import type { Category } from '@/types/tag.types'
import { Plus } from 'lucide-react'
import React from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface CategoryTabsProps {
	categories: Category[]
	activeCategory: string
	onCategoryChange: (categoryId: string) => void
	onAddCategory: () => void
}

const CategoryTabs: React.FC<CategoryTabsProps> = ({
	categories,
	activeCategory,
	onCategoryChange,
	onAddCategory,
}) => {
	return (
		<div className="bg-background px-2">
			<div className="relative flex">
				<div className="relative flex-1 overflow-hidden">
					<div className="scrollbar-thin flex overflow-x-auto scroll-smooth">
						{categories.map(category => (
							<Button
								key={category.id}
								variant="ghost"
								onClick={() => onCategoryChange(category.id)}
								className={cn(
									'flex shrink-0 items-center px-4 py-2 text-sm font-medium whitespace-nowrap',
									'h-auto rounded-none border-b-2 transition-colors duration-200',
									activeCategory === category.id
										? 'border-primary text-primary bg-primary/5'
										: 'text-muted-foreground border-transparent hover:text-foreground hover:border-muted',
								)}
							>
								{category.color && (
									<div className={`size-2 rounded-full ${category.color} mr-2`} />
								)}
								<span>{category.name}</span>
							</Button>
						))}
					</div>

					<div className="from-background pointer-events-none absolute top-0 right-0 h-full w-8 bg-gradient-to-l to-transparent" />
				</div>

				<div className="ml-2 shrink-0">
					<Button
						variant="ghost"
						size="sm"
						onClick={onAddCategory}
						className="hover:bg-primary/5 hover:text-primary h-auto rounded-none border-b-2 border-transparent px-3 py-2 text-sm"
						title="管理分类"
					>
						<Plus className="size-4" />
					</Button>
				</div>
			</div>
		</div>
	)
}

export default CategoryTabs
