/**
 * Markdown 渲染与 HTML 消毒
 *
 * AI 返回的内容会被直接通过 v-html 渲染，因此必须在渲染前消毒，
 * 否则 AI 回复中的 <script> / onerror 等内容会造成 XSS。
 *
 * 不引入额外依赖，使用 DOMParser 在浏览器端解析并清洗。
 */

import { marked } from 'marked'

// 允许的标签白名单
const ALLOWED_TAGS = new Set([
  'p', 'br', 'hr', 'strong', 'em', 'b', 'i', 'u', 's', 'del', 'ins', 'mark', 'small', 'sub', 'sup',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
  'a', 'img',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
  'span', 'div', 'section', 'figure', 'figcaption'
])

// 允许的 HTML 属性（按标签）
const ALLOWED_ATTRS = {
  a: ['href', 'title', 'target', 'rel'],
  img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
  '*': ['class']
}

// 安全的 URL 协议
const SAFE_URL_PATTERN = /^(https?:|mailto:|tel:|#|\/|\.\/|\.\.\/)/i

function isSafeUrl(value) {
  if (!value) return false
  const trimmed = value.trim()
  if (SAFE_URL_PATTERN.test(trimmed)) return true
  // data: 仅允许内联图片（base64），阻止 data:text/html 等可执行内容
  return /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(trimmed)
}

/**
 * 消毒 HTML 字符串，移除脚本、事件处理器和危险协议
 * @param {string} html 待清洗的 HTML
 * @returns {string} 清洗后的 HTML
 */
export function sanitizeHtml(html) {
  if (!html) return ''

  // 服务端/非浏览器环境降级：直接转义为纯文本
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return html.replace(/[<>]/g, '')
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(`<div id="__root__">${html}</div>`, 'text/html')
  const root = doc.getElementById('__root__')
  if (!root) return ''

  const walk = (node) => {
    // 遍历子节点时用快照，避免删除节点导致遍历错乱
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) return // 文本节点

      if (child.nodeType !== 1) {
        node.removeChild(child)
        return
      }

      const tag = child.tagName.toLowerCase()

      // 不在白名单内的标签：保留其子内容（unwrap），丢弃标签本身
      if (!ALLOWED_TAGS.has(tag)) {
        const children = Array.from(child.childNodes)
        children.forEach((c) => node.insertBefore(c, child))
        node.removeChild(child)
        return
      }

      // 清理属性
      Array.from(child.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase()
        const value = attr.value

        // 事件处理器等一律移除
        if (name.startsWith('on')) {
          child.removeAttribute(attr.name)
          return
        }

        // 移除 style 中的 expression/javascript 等危险写法
        if (name === 'style' && /(expression|javascript:|url\s*\()/i.test(value)) {
          child.removeAttribute(attr.name)
          return
        }

        const allowed = ALLOWED_ATTRS[tag] || []
        const allowedGlobal = ALLOWED_ATTRS['*'] || []
        if (!allowed.includes(name) && !allowedGlobal.includes(name)) {
          child.removeAttribute(attr.name)
          return
        }

        // URL 属性需要安全协议校验
        if ((name === 'href' || name === 'src') && !isSafeUrl(value)) {
          child.removeAttribute(attr.name)
        }
      })

      // 外链强制新窗口打开并切断 opener
      if (tag === 'a' && child.getAttribute('href')) {
        child.setAttribute('target', '_blank')
        child.setAttribute('rel', 'noopener noreferrer nofollow')
      }

      // 图片懒加载
      if (tag === 'img') {
        child.setAttribute('loading', 'lazy')
      }

      walk(child)
    })
  }

  walk(root)
  return root.innerHTML
}

/**
 * 将 Markdown 渲染为消毒后的 HTML
 * @param {string} text Markdown 原文
 * @returns {string} 安全的 HTML
 */
export function renderSafeMarkdown(text) {
  if (!text) return ''

  let html
  try {
    // marked 在多行文本上按需解析
    html = marked.parse(text, { breaks: true, gfm: true, async: false })
  } catch (e) {
    // 解析失败时退化为转义纯文本
    return escapeHtml(text)
  }

  return sanitizeHtml(html)
}

/**
 * HTML 转义
 */
export function escapeHtml(text) {
  if (!text) return ''
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
