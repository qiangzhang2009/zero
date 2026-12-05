/**
 * 对话导出服务
 *
 * 背景：微信内置浏览器（尤其 Android X5 内核）会屏蔽 <a download> 的下载行为，
 * 导致用户在浏览器里点「下载」毫无反应。因此采用「服务端暂存 + 直链下载」方案：
 *   1. POST 上传 dataUrl / 文本内容 → 服务端暂存并返回 { id, filename }
 *   2. GET  ?id=xxx → 直接下载（Content-Disposition: attachment）
 *      GET  ?id=xxx&preview=1 → 预览页（微信可长按保存 / 一键复制）
 *
 * 与「棱镜」项目（/Users/john/蒸馏2）的导出实现同源，适配 Express + Vue。
 */

import crypto from 'crypto'

/** 图片暂存：5 分钟过期 */
const IMAGE_TTL = 5 * 60 * 1000
/** 文本暂存：10 分钟过期 */
const TEXT_TTL = 10 * 60 * 1000

/** @type {Map<string, {data: Buffer, filename: string, contentType: string, createdAt: number}>} */
const imageStore = new Map()
/** @type {Map<string, {content: string, filename: string, createdAt: number}>} */
const textStore = new Map()

// 定期清理过期条目
const cleanupTimer = setInterval(() => {
  const now = Date.now()
  for (const [id, entry] of imageStore) {
    if (now - entry.createdAt > IMAGE_TTL) imageStore.delete(id)
  }
  for (const [id, entry] of textStore) {
    if (now - entry.createdAt > TEXT_TTL) textStore.delete(id)
  }
}, 60 * 1000)
// 进程退出时清理定时器，避免阻塞退出
if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref()

/** 单条导出内容大小上限（约 8MB base64），防止内存被撑爆 */
const MAX_PAYLOAD_BYTES = 8 * 1024 * 1024

/** 文件名安全化：只保留中英文、数字、下划线、连字符、点 */
export function sanitizeFilename(filename) {
  const base = String(filename || 'export')
    .replace(/[^\w一-龥.-]/g, '_')
    .slice(0, 120)
  return base || 'export'
}

/**
 * 安全解码文件名：某些客户端不会对查询参数做 URL 编码，
 * 直接 decodeURIComponent 会抛 URIError。这里做容错处理。
 */
export function decodeFilenameSafe(filename) {
  if (!filename) return ''
  const raw = String(filename)
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

function makeId() {
  return `${Date.now()}_${crypto.randomBytes(4).toString('hex')}`
}

/**
 * 存入图片 dataURL
 * @param {string} dataUrl data:image/png;base64,...
 * @param {string} filename
 */
export function storeImage(dataUrl, filename) {
  const match = /^data:image\/(\w+);base64,(.+)$/s.exec(dataUrl || '')
  if (!match) {
    const err = new Error('Invalid image data')
    err.statusCode = 400
    throw err
  }

  const ext = match[1].toLowerCase()
  const contentType = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : `image/${ext}`
  const buffer = Buffer.from(match[2], 'base64')

  if (buffer.length > MAX_PAYLOAD_BYTES) {
    const err = new Error('Image too large (max 8MB)')
    err.statusCode = 413
    throw err
  }

  const safe = sanitizeFilename(filename)
  const id = makeId()
  imageStore.set(id, { data: buffer, filename: safe, contentType, createdAt: Date.now() })

  return { id, filename: safe, contentType, size: buffer.length }
}

/**
 * 存入文本内容
 */
export function storeText(content, filename) {
  const text = String(content || '')
  if (!text) {
    const err = new Error('Missing content')
    err.statusCode = 400
    throw err
  }
  if (Buffer.byteLength(text, 'utf8') > MAX_PAYLOAD_BYTES) {
    const err = new Error('Text too large (max 8MB)')
    err.statusCode = 413
    throw err
  }

  const safe = sanitizeFilename(filename)
  const id = makeId()
  textStore.set(id, { content: text, filename: safe, createdAt: Date.now() })

  return { id, filename: safe, size: Buffer.byteLength(text, 'utf8') }
}

export function getImage(id) {
  return imageStore.get(id)
}

export function getText(id) {
  return textStore.get(id)
}

/** HTML 转义，防止导出的文本内容在预览页里造成 XSS */
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export default {
  storeImage,
  storeText,
  getImage,
  getText,
  sanitizeFilename,
  decodeFilenameSafe,
  escapeHtml
}
