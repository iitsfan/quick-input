import type { WxtViteConfig } from 'wxt'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'wxt'

// See https://wxt.dev/api/config.html
export default defineConfig({
	modules: ['@wxt-dev/module-react'],
	srcDir: 'src',
	manifest: {
		name: 'Quick Input',
		description: '保存常输内容到标签，重复表单项一键快速填充。',
		permissions: ['activeTab', 'tabs', 'storage'],
	},
	zip: {
		artifactTemplate: '{{name}}-v{{version}}.zip',
	},
	vite: () =>
		({
			plugins: [tailwindcss()],
			resolve: {
				alias: {
					'@': path.resolve(__dirname, './src'),
				},
			},
		} as WxtViteConfig),
})
