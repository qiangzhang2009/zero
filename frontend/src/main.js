import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import './style.css'
import { useUsageStore } from './stores/usage'
import { installTracking, track } from './utils/tracking-core'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

// 初始化用量追踪 store（延迟确保 Pinia 已就绪）
setTimeout(() => {
  const usageStore = useUsageStore()
  usageStore.loadUsage()
}, 0)

// 安装全局追踪对象（window.zxqTrack）
// 追踪实现集中在 utils/tracking-core.js，ID 复用业务 userId 与统一 sessionId，
// 开发环境不向第三方追踪服务上报（目标服务未放行 localhost，会产生 CORS 噪音）。
installTracking()

// 追踪页面浏览
track('page_view', { page_path: window.location.pathname, page_title: document.title })

app.mount('#app')
