/**
 * 应用配置 - 统一管理所有 API 地址和常量
 * 所有配置必须通过环境变量读取，不允许硬编码
 */

// 动态读取环境变量（每次调用都读取最新值）
function getApiUrl() {
  const envUrl = import.meta.env.VITE_API_URL
  // 开发环境：走 Vite 代理（相对路径），由 vite.config.js 的 target 决定后端端口。
  // 直接写绝对地址会绕过代理，导致后端端口变更时出现 ERR_CONNECTION_REFUSED。
  if (import.meta.env.DEV) {
    return '/api'
  }
  // 生产环境：走同源 /api。前端静态资源与 API 由同一个 Express 进程（经 Cloudflare
  // 隧道）提供，同源请求免 CORS、无跨域预检，且后端改动无需重新构建前端即可生效。
  // 仍可用 VITE_API_URL 覆盖（例如把前端部署到 CDN 而 API 在别处）。
  return envUrl || '/api'
}

function getTrackingApiUrl() {
  // 开发环境不向第三方追踪服务上报：目标服务只允许生产域名，
  // 本地请求会被 CORS 拦截并污染控制台。
  if (import.meta.env.DEV) {
    return ''
  }
  return import.meta.env.VITE_TRACKING_API_URL || 'https://websites-admin.zxqconsulting.com/api/tracking'
}

function getTenantSlug() {
  return import.meta.env.VITE_TENANT_SLUG || 'zero'
}

// 应用信息（静态配置）
export const APP_CONFIG = {
  // 版本信息
  VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',

  // 微信客服 ID（联系升级用）
  WECHAT_ID: import.meta.env.VITE_WECHAT_ID || '',

  // 微信二维码图片（base64 或 URL）
  WECHAT_QR: import.meta.env.VITE_WECHAT_QR || '',

  // 客服邮箱
  SUPPORT_EMAIL: import.meta.env.VITE_SUPPORT_EMAIL || '',

  // 管理员密码环境变量名
  ADMIN_PASSWORD_ENV: 'ADMIN_PASSWORD',
}

// 导出获取函数
export {
  getApiUrl,
  getTrackingApiUrl,
  getTenantSlug,
}

export function getWechatId() {
  return APP_CONFIG.WECHAT_ID
}

export function getWechatQR() {
  return APP_CONFIG.WECHAT_QR
}

export default APP_CONFIG
