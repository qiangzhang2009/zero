/**
 * 用户 ID 工具 —— 全站唯一来源
 *
 * 历史问题：Account.vue / Pricing.vue 使用 `u_` 前缀，
 * chat.js / profile.js 使用 `user_` 前缀。
 * 由于两者都写入同一个 localStorage key，谁先加载谁决定 ID 格式，
 * 导致先访问 /account 的用户其支付订单在聊天流程中「查不到」（不同 userId）。
 *
 * 现在统一由本模块生成与读取，并保留对旧 ID 的兼容（见 normalizeUserId）。
 */

const USER_ID_KEY = 'zhiJi_user_id'

/**
 * 读取用户 ID，不存在则创建。
 * @param {string} [prefix] 可选前缀，默认 'user_'
 */
export function getUserId(prefix = 'user_') {
  let id = localStorage.getItem(USER_ID_KEY)

  if (id) {
    // 兼容历史遗留前缀：统一升级为 user_，保证全站一致
    // - u_xxx      : Account.vue / Pricing.vue 早期版本
    // - visitor_xxx: main.js 追踪模块早期版本
    if (id.startsWith('u_') && !id.startsWith('user_')) {
      id = 'user_' + id.slice(2)
      localStorage.setItem(USER_ID_KEY, id)
    } else if (id.startsWith('visitor_')) {
      id = 'user_' + id.slice('visitor_'.length)
      localStorage.setItem(USER_ID_KEY, id)
    }
    return id
  }

  id = prefix + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
  localStorage.setItem(USER_ID_KEY, id)
  return id
}

/**
 * 仅读取，不创建。用于「已确认存在用户」的场景。
 */
export function peekUserId() {
  return localStorage.getItem(USER_ID_KEY)
}

export { USER_ID_KEY }
