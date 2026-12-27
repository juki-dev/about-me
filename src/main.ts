import { createApp } from 'vue'

import App from './App.vue'
import { loadChatWidget } from './chat-widget'
import router from './router'
import './styles/main.css'

const app = createApp(App)

app.use(router)

app.mount('#app')

loadChatWidget()
