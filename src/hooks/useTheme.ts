import type { ThemeMode } from '@/types/tag.types'
import { useEffect, useMemo, useState } from 'react'

interface UseThemeOptions {
	/** 是否同步 documentElement 的 class/color-scheme */
	applyToDocument?: boolean
}

const prefersDarkQuery = '(prefers-color-scheme: dark)'

const getPrefersDark = () => {
	if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
		return false
	}
	return window.matchMedia(prefersDarkQuery).matches
}

export const useTheme = (themeMode: ThemeMode = 'system', options?: UseThemeOptions) => {
	const [prefersDark, setPrefersDark] = useState(getPrefersDark)

	useEffect(() => {
		if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return

		const mediaQuery = window.matchMedia(prefersDarkQuery)
		const handleChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches)

		if (typeof mediaQuery.addEventListener === 'function') {
			mediaQuery.addEventListener('change', handleChange)
		}
		else if (typeof mediaQuery.addListener === 'function') {
			// 兼容旧浏览器
			mediaQuery.addListener(handleChange)
		}

		return () => {
			if (typeof mediaQuery.removeEventListener === 'function') {
				mediaQuery.removeEventListener('change', handleChange)
			}
			else if (typeof mediaQuery.removeListener === 'function') {
				mediaQuery.removeListener(handleChange)
			}
		}
	}, [])

	const resolvedTheme = useMemo(() => {
		if (themeMode === 'system') {
			return prefersDark ? 'dark' : 'light'
		}
		return themeMode
	}, [prefersDark, themeMode])

	const isDark = resolvedTheme === 'dark'

	useEffect(() => {
		if (!options?.applyToDocument || typeof document === 'undefined') return
		const root = document.documentElement

		root.classList.toggle('dark', isDark)
		root.style.colorScheme = resolvedTheme

		return () => {
			root.style.colorScheme = ''
		}
	}, [isDark, resolvedTheme, options?.applyToDocument])

	return { resolvedTheme, isDark }
}
