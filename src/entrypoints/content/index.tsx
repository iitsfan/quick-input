import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import '@/assets/styles/global.css'

export default defineContentScript({
	matches: ['<all_urls>'],
	cssInjectionMode: 'ui',

	async main(ctx) {
		const ui = await createShadowRootUi(ctx, {
			name: 'tag-select',
			position: 'inline',
			onMount: (container) => {
				const root = ReactDOM.createRoot(container)
				root.render(<App />)
				return root
			},
			onRemove: (root) => {
				root?.unmount()
			},
		})

		ui.mount()
	},
})
