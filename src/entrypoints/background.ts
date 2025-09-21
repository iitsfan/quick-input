export default defineBackground(() => {
  console.log('Quick Input background script loaded')

  // 基础的扩展功能
  chrome.runtime.onInstalled.addListener(() => {
    console.log('Quick Input extension installed')
  })
})