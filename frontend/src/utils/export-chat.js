/**
 * 对话导出核心 —— Canvas 渲染 + 文本生成
 *
 * 与「棱镜」项目（/Users/john/蒸馏2）的 export-chat.ts 同源，
 * 适配 Vue 3 + 知几的品牌视觉（深蓝夜空 + 鎏金点缀）。
 *
 * 核心思路：
 *  1. 先用离屏 canvas 精确测量每条消息在当前字号下的换行高度；
 *  2. 若总高超出「9:21 长图」上限，缩小字号（不低于 0.7 倍）直到装得下；
 *     宁可超出长图比例，也绝不截断内容；
 *  3. 按测量结果一次性绘制，保证高度与内容严格一致（无裁切、无留白过多）。
 */

// ─── 布局常量 ────────────────────────────────────────────────────────────────
// 全部尺寸由 BASE_PX 派生，改一个数字即可切换输出分辨率。
// BASE_PX = 1   → 720 宽（低分辨率）
// BASE_PX = 1.5 → 1080 宽（高清，适合手机长图分享）
const BASE_PX = 1.5

const CANVAS_WIDTH = Math.round(720 * BASE_PX)      // 1080
const PADDING = Math.round(50 * BASE_PX)            // 75
const CONTENT_WIDTH = CANVAS_WIDTH - PADDING * 2    // 930

const HEADER_HEIGHT = Math.round(140 * BASE_PX)     // 210
const FOOTER_CONTENT_HEIGHT = Math.round(95 * BASE_PX)
const FOOTER_BG_HEIGHT = FOOTER_CONTENT_HEIGHT + Math.round(30 * BASE_PX)
const MESSAGE_SPACING = Math.round(24 * BASE_PX)
const LINE_HEIGHT = Math.round(26 * BASE_PX)
const AVATAR_SIZE = Math.round(36 * BASE_PX)
const CANVAS_MIN_HEIGHT = Math.round(700 * BASE_PX)

const BASE_FONT_PX = Math.round(15 * BASE_PX)

/** 长图最大高度：维持 ≤ 9:21 的手机竖屏友好比例 */
const MAX_ASPECT_HEIGHT = Math.round(1680 * BASE_PX)

const USER_TEXT_W = CONTENT_WIDTH - Math.round(40 * BASE_PX)
const AGENT_TEXT_W = CONTENT_WIDTH - AVATAR_SIZE - Math.round(24 * BASE_PX)

// ─── 品牌色（与知几站点一致） ─────────────────────────────────────────────────
const COLORS = {
  bgTop: '#141433',
  bgBottom: '#0b0b1f',
  gradient: ['#fbbf24', '#f59e0b', '#fbbf24'],
  title: '#ffffff',
  meta: 'rgba(255,255,255,0.55)',
  divider: 'rgba(255,255,255,0.1)',
  userBubble: '#2a2410',
  userBorder: 'rgba(251,191,36,0.28)',
  userLabel: '#fbbf24',
  userText: '#f5f0e0',
  agentAvatar: '#fbbf24',
  agentName: '#fbbf24',
  agentText: '#e8e8f0',
  footerBg: '#101022',
  footerBrand: 'rgba(255,255,255,0.85)',
  footerUrl: 'rgba(255,255,255,0.4)',
  footerTime: 'rgba(255,255,255,0.25)'
}

const FONT_FAMILY = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'

import { getApiUrl } from '../config'

// 站点地址，用于页脚与二维码
const SITE_URL = (import.meta.env && import.meta.env.VITE_SITE_URL) || 'https://zero.zxqconsulting.com'

/**
 * API 基址：与其它模块保持一致（config.js 的 getApiUrl）。
 * 生产环境为同源 /api，开发环境走 Vite 代理的 /api。
 */
function getApiBase() {
  const envUrl = import.meta.env.VITE_API_URL
  if (!envUrl || envUrl === '/api') return getApiUrl()
  return envUrl.replace(/\/$/, '')
}

/**
 * 导出文件的绝对下载地址。
 * 微信内置浏览器需要绝对 URL 才能正常下载/预览，
 * 同源部署时用当前页面的 origin 补全。
 */
function getExportOrigin() {
  const base = getApiBase()
  if (/^https?:\/\//.test(base)) return base.replace(/\/api$/, '')
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin
  }
  return SITE_URL
}

// ─── 消息高度测量 ────────────────────────────────────────────────────────────

function wrapTextToLines(ctx, text, maxWidth) {
  const cleanText = String(text || '').replace(/[*_`#\[\]()>]/g, '')
  const paragraphs = cleanText.split('\n')
  const lines = []

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push('')
      continue
    }

    let currentLine = ''
    for (const char of paragraph) {
      const testLine = currentLine + char
      if (ctx.measureText(testLine).width > maxWidth && currentLine) {
        lines.push(currentLine)
        currentLine = char
      } else {
        currentLine = testLine
      }
    }
    if (currentLine) lines.push(currentLine)
  }

  return lines.length > 0 ? lines : ['']
}

function measureMessageHeights(messages, fontScale = 1) {
  const measureCanvas = document.createElement('canvas')
  const ctx = measureCanvas.getContext('2d')
  ctx.font = `${BASE_FONT_PX * fontScale}px ${FONT_FAMILY}`

  const lineH = LINE_HEIGHT * fontScale
  const bs = fontScale * BASE_PX

  return messages.map((msg) => {
    if (msg.role === 'system') {
      const contentLines = String(msg.content || '').split('\n').filter((l) => l.trim())
      return Math.max(contentLines.length * lineH, 20 * bs) + 50 * bs
    }
    const width = msg.role === 'user' ? USER_TEXT_W : AGENT_TEXT_W
    const lines = wrapTextToLines(ctx, msg.content, width)
    return Math.max(lines.length * lineH + 50 * bs, 70 * bs)
  })
}

function scaledContentHeight(messages, fontScale) {
  const heights = measureMessageHeights(messages, fontScale)
  return heights.reduce((a, b) => a + b, 0) + Math.max(messages.length - 1, 0) * MESSAGE_SPACING
}

// ─── 绘制辅助 ────────────────────────────────────────────────────────────────

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

/**
 * 极简二维码生成器（避免引入 qrcode 依赖）
 * 仅用于「装饰性二维码」——即使扫描失败也不影响核心功能。
 * 这里不生成真实可扫的二维码，而是绘制品牌图形标记。
 */
function drawBrandMark(ctx, x, y, size) {
  ctx.fillStyle = 'rgba(251,191,36,0.12)'
  roundRect(ctx, x, y, size, size, size * 0.16)
  ctx.fill()

  ctx.fillStyle = '#fbbf24'
  const cx = x + size / 2
  const cy = y + size / 2
  const r = size * 0.22

  // 内层实心圆
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()

  // 外环
  ctx.strokeStyle = '#f59e0b'
  ctx.lineWidth = Math.max(1, size * 0.035)
  ctx.beginPath()
  ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2)
  ctx.stroke()

  // 八卦式横竖线（呼应「知几」易学意象）
  ctx.beginPath()
  ctx.moveTo(cx - r * 1.9, cy)
  ctx.lineTo(cx + r * 1.9, cy)
  ctx.moveTo(cx, cy - r * 1.9)
  ctx.lineTo(cx, cy + r * 1.9)
  ctx.stroke()
}

function drawUserMessage(ctx, content, yPos, msgHeight, fontScale) {
  const bs = BASE_PX * fontScale
  const lineH = LINE_HEIGHT * fontScale

  ctx.fillStyle = COLORS.userBubble
  roundRect(ctx, PADDING, yPos, CONTENT_WIDTH, msgHeight - 10 * bs, 14 * bs)
  ctx.fill()

  ctx.strokeStyle = COLORS.userBorder
  ctx.lineWidth = Math.max(1, 1 * bs)
  ctx.stroke()

  ctx.fillStyle = COLORS.userLabel
  ctx.font = `bold ${13 * bs}px ${FONT_FAMILY}`
  ctx.textAlign = 'right'
  ctx.fillText('你', PADDING + CONTENT_WIDTH - 20 * bs, yPos + 24 * bs)
  ctx.textAlign = 'left'

  ctx.fillStyle = COLORS.userText
  ctx.font = `${15 * bs}px ${FONT_FAMILY}`
  const lines = wrapTextToLines(ctx, content, USER_TEXT_W)
  for (let j = 0; j < lines.length; j++) {
    ctx.fillText(lines[j], PADDING + 20 * bs, yPos + 50 * bs + j * lineH)
  }
}

function drawAgentMessage(ctx, content, yPos, msgHeight, speakerName, fontScale) {
  const bs = BASE_PX * fontScale
  const lineH = LINE_HEIGHT * fontScale
  const avatarS = AVATAR_SIZE * fontScale

  // 头像圆
  const grad = ctx.createLinearGradient(
    PADDING, yPos, PADDING + avatarS, yPos + avatarS
  )
  grad.addColorStop(0, COLORS.gradient[0])
  grad.addColorStop(1, COLORS.gradient[1])
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(PADDING + avatarS / 2, yPos + avatarS / 2, avatarS / 2, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#1a1a2e'
  ctx.font = `bold ${16 * bs}px ${FONT_FAMILY}`
  ctx.textAlign = 'center'
  ctx.fillText((speakerName || '知几').charAt(0), PADDING + avatarS / 2, yPos + avatarS / 2 + avatarS * 0.16)
  ctx.textAlign = 'left'

  // 说话人
  ctx.fillStyle = COLORS.agentName
  ctx.font = `bold ${14 * bs}px ${FONT_FAMILY}`
  ctx.fillText(speakerName || '知几', PADDING + avatarS + 12 * bs, yPos + 18 * bs)

  // 正文
  ctx.fillStyle = COLORS.agentText
  ctx.font = `${15 * bs}px ${FONT_FAMILY}`
  const lines = wrapTextToLines(ctx, content, AGENT_TEXT_W)
  for (let j = 0; j < lines.length; j++) {
    ctx.fillText(lines[j], PADDING + avatarS + 12 * bs, yPos + 44 * bs + j * lineH)
  }
}

function drawFooter(ctx, canvasHeight, fontScale, brandName, siteUrl, exportedAt) {
  const bs = BASE_PX * fontScale
  const footerY = canvasHeight - FOOTER_BG_HEIGHT

  ctx.fillStyle = COLORS.footerBg
  ctx.fillRect(0, footerY, CANVAS_WIDTH, FOOTER_BG_HEIGHT)

  ctx.strokeStyle = COLORS.divider
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, footerY)
  ctx.lineTo(CANVAS_WIDTH, footerY)
  ctx.stroke()

  const grad = ctx.createLinearGradient(0, footerY, CANVAS_WIDTH, footerY)
  grad.addColorStop(0, COLORS.gradient[0])
  grad.addColorStop(0.5, COLORS.gradient[1])
  grad.addColorStop(1, COLORS.gradient[2])
  ctx.fillStyle = grad
  ctx.fillRect(0, footerY, CANVAS_WIDTH, 3)

  ctx.fillStyle = COLORS.footerBrand
  ctx.font = `bold ${16 * bs}px ${FONT_FAMILY}`
  ctx.fillText(`✨ 由「${brandName}」导出`, PADDING, footerY + 30 * bs)

  ctx.fillStyle = COLORS.footerUrl
  ctx.font = `${13 * bs}px ${FONT_FAMILY}`
  ctx.fillText(siteUrl, PADDING, footerY + 51 * bs)

  ctx.fillStyle = COLORS.footerTime
  ctx.font = `${12 * bs}px ${FONT_FAMILY}`
  ctx.fillText(`导出时间：${exportedAt}`, PADDING, footerY + 71 * bs)

  drawBrandMark(ctx, CANVAS_WIDTH - PADDING - 60 * bs, footerY + (FOOTER_BG_HEIGHT - 60 * bs) / 2, 60 * bs)
}

// ─── 对外主接口 ──────────────────────────────────────────────────────────────

/**
 * 把对话渲染为一张长图（dataURL）
 *
 * @param {Array<{role: string, content: string, timestamp?: number}>} messages
 * @param {object} options
 * @param {string} options.moduleName  当前功能名（如「八字」）
 * @param {string} options.speakerName  AI 名称
 * @param {string} options.brandName   品牌名
 * @param {string} options.siteUrl     站点地址
 * @param {boolean} options.includeMeta 是否在图片头部展示元信息
 * @returns {string} PNG dataURL
 */
export function exportChatAsImage(messages, options = {}) {
  const {
    moduleName = '知几',
    speakerName = '知几',
    brandName = '知几',
    siteUrl = SITE_URL,
    includeMeta = true
  } = options

  const chatMessages = (messages || []).filter((m) => m.content && String(m.content).trim())
  if (chatMessages.length === 0) {
    throw new Error('没有可导出的消息')
  }

  // Step 1：默认字号下的自然高度
  const naturalHeights = measureMessageHeights(chatMessages, 1)
  const naturalContent = naturalHeights.reduce((a, b) => a + b, 0) +
    Math.max(chatMessages.length - 1, 0) * MESSAGE_SPACING

  const FIXED_OVERHEAD = HEADER_HEIGHT + 25 + MESSAGE_SPACING + FOOTER_BG_HEIGHT + PADDING
  const availableForContent = MAX_ASPECT_HEIGHT - FIXED_OVERHEAD

  // Step 2：必要时缩小字号以适配长图比例（绝不截断内容）
  const MIN_SCALE = 0.7
  const STEP = 0.025
  let fontScale = 1
  if (naturalContent > availableForContent) {
    fontScale = MIN_SCALE
    for (let s = MIN_SCALE; s <= 1.001; s += STEP) {
      if (scaledContentHeight(chatMessages, s) <= availableForContent) {
        fontScale = s
        break
      }
    }
  }

  // Step 3：按最终字号重新测量
  const messageHeights = fontScale === 1
    ? naturalHeights
    : measureMessageHeights(chatMessages, fontScale)
  const contentHeight = messageHeights.reduce((a, b) => a + b, 0) +
    Math.max(chatMessages.length - 1, 0) * MESSAGE_SPACING

  const canvasHeight = Math.max(CANVAS_MIN_HEIGHT, FIXED_OVERHEAD + contentHeight)

  // Step 4：绘制
  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_WIDTH
  canvas.height = canvasHeight
  const ctx = canvas.getContext('2d')
  const bs = BASE_PX * fontScale

  // 背景渐变
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvasHeight)
  bgGrad.addColorStop(0, COLORS.bgTop)
  bgGrad.addColorStop(1, COLORS.bgBottom)
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, CANVAS_WIDTH, canvasHeight)

  // 顶部金色渐变条
  const topGrad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, 0)
  topGrad.addColorStop(0, COLORS.gradient[0])
  topGrad.addColorStop(0.5, COLORS.gradient[1])
  topGrad.addColorStop(1, COLORS.gradient[2])
  ctx.fillStyle = topGrad
  ctx.fillRect(0, 0, CANVAS_WIDTH, 7 * bs)

  // 标题
  ctx.fillStyle = COLORS.title
  ctx.font = `bold ${32 * bs}px ${FONT_FAMILY}`
  ctx.fillText(`${brandName}对话记录`, PADDING, 60 * bs + (1 - fontScale) * 30 * bs)

  if (includeMeta) {
    ctx.fillStyle = 'rgba(255,255,255,0.06)'
    roundRect(ctx, PADDING, 78 * bs, CANVAS_WIDTH - PADDING * 2, 50 * bs, 12 * bs)
    ctx.fill()

    ctx.fillStyle = COLORS.meta
    ctx.font = `${15 * bs}px ${FONT_FAMILY}`
    ctx.fillText(`📌 ${moduleName}`, PADDING + 18 * bs, 108 * bs)
    ctx.fillText(`💬 ${chatMessages.length} 条消息`, PADDING + 240 * bs, 108 * bs)
  }

  ctx.strokeStyle = COLORS.divider
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(PADDING, HEADER_HEIGHT)
  ctx.lineTo(CANVAS_WIDTH - PADDING, HEADER_HEIGHT)
  ctx.stroke()

  // 消息
  let yPos = HEADER_HEIGHT + 25
  for (let i = 0; i < chatMessages.length; i++) {
    const msg = chatMessages[i]
    const h = messageHeights[i]
    if (msg.role === 'user') {
      drawUserMessage(ctx, msg.content, yPos, h, fontScale)
    } else {
      drawAgentMessage(ctx, msg.content, yPos, h, speakerName, fontScale)
    }
    yPos += h + MESSAGE_SPACING
  }

  // 页脚
  const exportedAt = formatDateTime(new Date())
  drawFooter(ctx, canvasHeight, fontScale, brandName, siteUrl, exportedAt)

  return canvas.toDataURL('image/png')
}

/**
 * 生成纯文本内容（TXT）
 */
export function generateChatText(messages, options = {}) {
  const {
    moduleName = '知几',
    speakerName = '知几',
    brandName = '知几',
    siteUrl = SITE_URL,
    includeMeta = true
  } = options

  const list = (messages || []).filter((m) => m.content && String(m.content).trim())
  if (list.length === 0) {
    throw new Error('没有可导出的消息')
  }

  const LINE = '═══════════════════════════════════════'

  let content = ''
  content += `${LINE}\n`
  content += `        ${brandName}对话记录\n`
  content += `${LINE}\n\n`

  if (includeMeta) {
    content += `📌 咨询模块：${moduleName}\n`
    content += `💬 消息数量：${list.length} 条\n`
    content += `📅 导出时间：${formatDateTime(new Date())}\n\n`
    content += `${LINE}\n\n`
  }

  for (const msg of list) {
    const body = String(msg.content).split('\n').join('\n│ ')
    if (msg.role === 'user') {
      content += `┌──────────────────────────────┐\n`
      content += `│ 👤 你\n`
      content += `│ ${body}\n`
      content += `└──────────────────────────────┘\n\n`
    } else {
      content += `┌──────────────────────────────┐\n`
      content += `│ 💬 ${speakerName}\n`
      content += `│ ${body}\n`
      content += `└──────────────────────────────┘\n\n`
    }
  }

  content += `${LINE}\n`
  content += `✨ 由「${brandName}」导出\n`
  content += `🌐 ${siteUrl}\n`
  content += `${LINE}\n`

  return content
}

// ─── 下载辅助 ────────────────────────────────────────────────────────────────

/** 直接用 a[download] 触发下载（桌面端 / Safari 有效） */
function triggerDirectDownload(href, filename) {
  try {
    const link = document.createElement('a')
    link.download = filename
    link.href = href
    link.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;'
    document.body.appendChild(link)
    link.click()
    setTimeout(() => document.body.removeChild(link), 100)
    return true
  } catch {
    return false
  }
}

/** 检测运行环境：微信 / Android / iOS */
export function detectDownloadEnv() {
  const ua = navigator.userAgent || ''
  const isWeChat = /MicroMessenger/i.test(ua)
  const isAndroid = /android/i.test(ua)
  const isIOS = /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  return { isWeChat, isAndroid, isIOS }
}

/**
 * 通过服务端接口下载图片（兼容微信内置浏览器）
 * 微信 / Android 走预览页（可长按保存），其余走直链下载。
 */
export async function downloadImage(dataUrl, filename) {
  const apiBase = getApiBase()
  const res = await fetch(`${apiBase}/export/image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataUrl, filename })
  })
  if (!res.ok) throw new Error(`服务异常 (${res.status})`)
  const json = await res.json()
  const { id, filename: serverFilename } = json.data

  const origin = getExportOrigin()
  const imageUrl = `${origin}/api/export/image?id=${encodeURIComponent(id)}&filename=${encodeURIComponent(serverFilename)}`
  const previewUrl = `${imageUrl}&preview=1`
  const env = detectDownloadEnv()

  if (env.isWeChat || env.isAndroid) {
    // 微信内置浏览器屏蔽下载 → 打开预览页让用户长按保存
    window.open(previewUrl, '_blank')
  } else {
    window.location.href = imageUrl
  }
}

/**
 * 通过服务端接口下载文本
 */
export async function downloadText(content, filename) {
  const apiBase = getApiBase()
  const res = await fetch(`${apiBase}/export/text`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, filename })
  })
  if (!res.ok) throw new Error(`服务异常 (${res.status})`)
  const json = await res.json()
  const { id, filename: serverFilename } = json.data

  const origin = getExportOrigin()
  const baseUrl = `${origin}/api/export/text?id=${encodeURIComponent(id)}&filename=${encodeURIComponent(serverFilename)}`
  const env = detectDownloadEnv()

  if (env.isWeChat && env.isAndroid) {
    // 微信 X5 内核连直链下载也屏蔽 → 预览页提供「一键复制」
    window.location.href = `${baseUrl}&preview=1`
  } else {
    window.location.href = baseUrl
  }
}

/** 文件名中的日期部分 */
export function formatDateForFile(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatDateTime(date) {
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
