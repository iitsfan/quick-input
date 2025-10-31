export default defineBackground(() => {
	console.warn('Quick Input background script loaded')

	chrome.runtime.onInstalled.addListener(() => {
		console.warn('Quick Input extension installed')
	})
})
