/**
 * Loads the juki-chat assistant (https://github.com/juki-dev/juki-chat).
 *
 * Opt-in: nothing happens unless both URLs are configured at build time, so
 * environments without a deployed chat (local dev, a fork) are untouched.
 *
 *   VITE_CHAT_WIDGET_URL  where juki-chat.js is served, e.g. https://<cdn>/v1/juki-chat.js
 *   VITE_CHAT_API_URL     base URL of the chat API
 *
 * The element is appended to <body>, outside the Vue root, so Vue never
 * re-renders it and the conversation survives route changes.
 */
export function loadChatWidget(): void {
  const widgetUrl = import.meta.env.VITE_CHAT_WIDGET_URL
  const apiUrl = import.meta.env.VITE_CHAT_API_URL
  if (!widgetUrl || !apiUrl) return

  const chat = document.createElement('juki-chat')
  chat.setAttribute('api-url', apiUrl)
  chat.setAttribute('locale', document.documentElement.lang || 'es')
  document.body.append(chat)

  const script = document.createElement('script')
  script.type = 'module'
  script.src = widgetUrl
  script.async = true
  document.body.append(script)
}
