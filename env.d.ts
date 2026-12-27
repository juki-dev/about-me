/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL of the juki-chat web component bundle. Unset = no chat. */
  readonly VITE_CHAT_WIDGET_URL?: string
  /** Base URL of the juki-chat API. Unset = no chat. */
  readonly VITE_CHAT_API_URL?: string
}
