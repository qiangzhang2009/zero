/**
 * 追踪核心 —— 全站唯一实现
 *
 * 背景：
 *  - 原先 index.html 内联了一份完整追踪 SDK（自建 zt_visitor_id / sessionId），
 *    main.js 又实现了一份并覆盖 window.zxqTrack，导致：
 *      1. 两套 visitor/session ID，page_view 与 chat 事件无法关联；
 *      2. index.html 的版本带设备/流量来源等增强字段，但被 main.js 覆盖后丢失；
 *      3. 追踪端点已下线，内联版本仍会发起无效请求。
 *  - 现统一到本模块：ID 复用 utils/user + utils/tracking-id，
 *    保留设备与流量来源等增强字段，并统一走静默发送。
 */

import { getTrackingApiUrl, getTenantSlug } from '../config'
import { sendTrackingEvent } from './tracking'
import { getVisitorId, getTrackingSessionId } from './tracking-id'

const TENANT_SLUG = getTenantSlug()
const TRACKING_URL = getTrackingApiUrl()

/** 获取设备信息 */
function getDeviceInfo() {
  const ua = navigator.userAgent || ''
  let deviceType = 'desktop'
  if (/tablet|ipad|playbook|silk/i.test(ua)) deviceType = 'tablet'
  else if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) deviceType = 'mobile'

  let browser = 'unknown'
  if (ua.includes('Firefox')) browser = 'Firefox'
  else if (ua.includes('Chrome')) browser = 'Chrome'
  else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari'
  else if (ua.includes('Edge')) browser = 'Edge'

  let os = 'unknown'
  if (ua.includes('Windows')) os = 'Windows'
  else if (ua.includes('Mac')) os = 'macOS'
  else if (ua.includes('Linux')) os = 'Linux'
  else if (ua.includes('Android')) os = 'Android'
  else if (ua.includes('iOS') || ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS'

  return {
    device_type: deviceType,
    browser,
    os,
    screen_resolution: `${window.screen.width}x${window.screen.height}`,
    language: navigator.language || 'unknown'
  }
}

/** 获取访问来源 */
function getTrafficSource() {
  const referrer = document.referrer || ''
  if (!referrer) return 'direct'

  try {
    const hostname = new URL(referrer).hostname
    const searchEngines = ['google', 'bing', 'yahoo', 'baidu', 'yandex', 'duckduckgo', 'sogou']
    if (searchEngines.some((se) => hostname.includes(se))) return 'search'

    const socialMedia = ['facebook', 'twitter', 'linkedin', 'instagram', 'youtube', 'tiktok', 'weibo', 'zhihu']
    if (socialMedia.some((sm) => hostname.includes(sm))) return 'social'

    return 'referral'
  } catch {
    return 'direct'
  }
}

/** 发送追踪事件 */
export function track(eventType, eventData = {}) {
  if (!TRACKING_URL) return

  const device = getDeviceInfo()

  sendTrackingEvent(TRACKING_URL, {
    event_type: eventType,
    tenant_slug: TENANT_SLUG,
    session_id: getTrackingSessionId(),
    visitor_id: getVisitorId(),
    timestamp: new Date().toISOString(),
    website_url: window.location.origin,
    page_url: window.location.href,
    page_title: document.title,
    referrer: document.referrer,
    user_agent: navigator.userAgent,
    ...device,
    traffic_source: getTrafficSource(),
    event_data: eventData
  })
}

/**
 * 安装全局追踪对象 window.zxqTrack
 * 保留 index.html 内联版本的完整 API，避免既有调用点失效。
 */
export function installTracking() {
  let currentModule = null
  let conversationTurns = 0

  window.zxqTrack = {
    pageView: (pageData = {}) => track('page_view', pageData),

    tool: (toolName, action, params = {}) =>
      track('tool_interaction', { tool_name: toolName, action, ...params }),

    toolStart: (toolName, params = {}) => {
      currentModule = toolName
      conversationTurns = 0
      track('tool_start', { module_id: toolName, module_name: toolName, ...params })
    },

    toolInput: (toolName, inputParams = {}) =>
      track('tool_input', { module_id: toolName, input_params: inputParams }),

    toolOutput: (toolName, outputResult, duration) =>
      track('tool_output', { module_id: toolName, output_result: outputResult, duration_ms: duration }),

    toolComplete: (toolName, result, duration, steps) => {
      track('tool_complete', {
        module_id: toolName,
        output_result: result,
        duration_ms: duration,
        completed_steps: steps
      })
      currentModule = null
    },

    toolAbandon: (toolName, completedSteps, totalSteps) => {
      track('tool_abandon', {
        module_id: toolName,
        completed_steps: completedSteps,
        total_steps: totalSteps
      })
      currentModule = null
    },

    form: (formName, fields, result) =>
      track('form_submit', { form_name: formName, fields, submit_result: result }),

    chat: (module, userMsg, aiMsg, action) => {
      if (action === 'start') {
        currentModule = module
        conversationTurns = 1
        track('chat_start', { module, user_message: userMsg })
      } else if (action === 'response') {
        conversationTurns++
        track('chat_message', {
          module,
          user_message: userMsg,
          ai_message: aiMsg,
          action,
          conversation_turns: conversationTurns
        })
      }
    },

    chatEnd: (module, duration, messageCount) => {
      track('chat_end', {
        module,
        duration_seconds: duration,
        message_count: messageCount
      })
      currentModule = null
    },

    profile: (profileData = {}, action = 'create') =>
      track('profile_' + action, {
        profile_id: profileData.profile_id || 'default',
        profile_type: profileData.profile_type || 'default',
        name: profileData.name,
        avatar: profileData.avatar,
        birthday: profileData.birthday,
        birth_time: profileData.birth_time,
        gender: profileData.gender,
        profile_data: profileData.profile_data || {},
        completeness: profileData.completeness || 0
      }),

    moduleSelect: (moduleId, moduleName) =>
      track('module_select', { module_id: moduleId, module_name: moduleName }),

    moduleSwitch: (fromModule, toModule) =>
      track('module_switch', { from_module: fromModule, to_module: toModule }),

    preference: (key, value) =>
      track('preference_update', { preference_key: key, preference_value: value }),

    lifecycle: (stage) => track('lifecycle_update', { lifecycle_stage: stage }),

    custom: (eventName, data = {}) => track('custom', { event_name: eventName, ...data })
  }

  // 表单提交自动追踪
  document.addEventListener('submit', (e) => {
    const form = e.target
    if (form.tagName !== 'FORM') return
    const formName = form.name || form.id || 'anonymous'
    const formData = new FormData(form)
    const fields = {}
    formData.forEach((value, key) => { fields[key] = value })
    setTimeout(() => window.zxqTrack.form(formName, fields, 'success'), 500)
  })
}
