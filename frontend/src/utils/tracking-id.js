/**
 * 追踪标识工具 —— 全站唯一来源
 *
 * 历史问题：
 *  - main.js  使用 zt_visitor_id / zt_session_id
 *  - chat.js  使用 zhiJi_user_id / zhiJi_session_id
 * 两套命名空间导致同一次访问在 page_view 与 chat_message 事件中
 * 无法关联到同一个 visitor/session，后台分析时数据对不上。
 *
 * 现在统一走本模块：visitor_id 与业务 userId 完全一致（同一个 key、同一个值），
 * session_id 统一为 zhiJi_session_id，同时保留对旧 key 的迁移读取。
 */

import { getUserId } from './user'

const VISITOR_ID_KEY = 'zhiJi_user_id'
const SESSION_ID_KEY = 'zhiJi_session_id'

// 旧 key，仅用于一次性迁移
const LEGACY_SESSION_KEY = 'zt_session_id'

/**
 * 获取访客 ID（与业务 userId 一致）
 *
 * 直接复用 utils/user 的 getUserId()，保证：
 *  - 与订单 / 会员 / 聊天记录使用的是同一个 ID
 *  - 前缀统一为 user_，不会因调用顺序出现两套 ID
 */
export function getVisitorId() {
  return getUserId()
}

/**
 * 获取会话 ID（同一浏览器标签页内保持一致）
 */
export function getTrackingSessionId() {
  let id = sessionStorage.getItem(SESSION_ID_KEY)

  if (!id) {
    const legacy = sessionStorage.getItem(LEGACY_SESSION_KEY)
    id = legacy || ('session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9))
    sessionStorage.setItem(SESSION_ID_KEY, id)
  }

  return id
}

export { VISITOR_ID_KEY, SESSION_ID_KEY }
