<script setup>
/**
 * 对话导出面板
 *
 * 功能：
 *  - 消息多选（单击切换 / Shift 连选 / 全选 / 反选 / 按角色快速选）
 *  - 按关键词搜索、按角色筛选、按时间排序
 *  - 两种导出格式：长图（PNG）/ 纯文本（TXT）
 *  - 微信内置浏览器自动降级为「预览页 + 长按保存」
 */
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useLanguageStore } from '../i18n'
import { exportChatAsImage, generateChatText, downloadImage, downloadText, formatDateForFile } from '../utils/export-chat'

const props = defineProps({
  visible: Boolean,
  messages: { type: Array, default: () => [] },
  moduleName: { type: String, default: '知几' },
  speakerName: { type: String, default: '知几' }
})

const emit = defineEmits(['close'])

const languageStore = useLanguageStore()
const t = (key, params = null) => languageStore.t(key, params)
const lang = computed(() => languageStore.currentLanguage)

const selected = ref(new Set())
const searchQuery = ref('')
const roleFilter = ref('all')      // all | user | assistant
const sortOrder = ref('asc')        // asc | desc
const format = ref('image')         // image | text
const includeMeta = ref(true)
const isExporting = ref(false)
const exportError = ref('')
const showAdvanced = ref(false)
const lastClickedIndex = ref(-1)
const listRef = ref(null)
const searchInputRef = ref(null)

// ─── 过滤与排序 ──────────────────────────────────────────────────────────────

const filteredMessages = computed(() => {
  let result = props.messages
    .map((m, index) => ({ ...m, id: m.id ?? `msg-${index}`, _index: index }))
    .filter((m) => m.content && String(m.content).trim())

  if (roleFilter.value !== 'all') {
    result = result.filter((m) => m.role === roleFilter.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter((m) => String(m.content).toLowerCase().includes(q))
  }

  const sorted = [...result].sort((a, b) => {
    const ta = a.timestamp || 0
    const tb = b.timestamp || 0
    return sortOrder.value === 'asc' ? ta - tb : tb - ta
  })
  return sorted
})

const userCount = computed(() => filteredMessages.value.filter((m) => m.role === 'user').length)
const assistantCount = computed(() => filteredMessages.value.filter((m) => m.role !== 'user').length)
const allSelected = computed(() =>
  filteredMessages.value.length > 0 &&
  filteredMessages.value.every((m) => selected.value.has(m.id))
)
const selectedCount = computed(() => selected.value.size)

// ─── 选择操作 ────────────────────────────────────────────────────────────────

function toggleAll() {
  const next = new Set(selected.value)
  if (allSelected.value) {
    filteredMessages.value.forEach((m) => next.delete(m.id))
  } else {
    filteredMessages.value.forEach((m) => next.add(m.id))
  }
  selected.value = next
}

function toggleOne(index) {
  const msg = filteredMessages.value[index]
  if (!msg) return
  const next = new Set(selected.value)

  if (lastClickedIndex.value !== -1 && index !== lastClickedIndex.value) {
    // 范围选择：两次点击之间全部选中
    const [start, end] = index < lastClickedIndex.value
      ? [index, lastClickedIndex.value]
      : [lastClickedIndex.value, index]
    for (let i = start; i <= end; i++) {
      const m = filteredMessages.value[i]
      if (m) next.add(m.id)
    }
  } else if (next.has(msg.id)) {
    next.delete(msg.id)
  } else {
    next.add(msg.id)
  }

  selected.value = next
  lastClickedIndex.value = index
}

function invertSelection() {
  const next = new Set(selected.value)
  filteredMessages.value.forEach((m) => {
    if (next.has(m.id)) next.delete(m.id)
    else next.add(m.id)
  })
  selected.value = next
}

function selectByRole(role) {
  const next = new Set(selected.value)
  filteredMessages.value.forEach((m) => {
    if (role === 'all' || m.role === role) next.add(m.id)
  })
  selected.value = next
}

function clearSelection() {
  selected.value = new Set()
  lastClickedIndex.value = -1
}

// ─── 导出 ────────────────────────────────────────────────────────────────────

async function handleExport() {
  if (selectedCount.value === 0 || isExporting.value) return

  isExporting.value = true
  exportError.value = ''

  try {
    const msgs = filteredMessages.value.filter((m) => selected.value.has(m.id))
    if (msgs.length === 0) throw new Error(t('export.noSelection'))

    const options = {
      moduleName: props.moduleName,
      speakerName: props.speakerName,
      brandName: '知几',
      includeMeta: includeMeta.value
    }

    const datePart = formatDateForFile()
    if (format.value === 'image') {
      const dataUrl = await Promise.race([
        Promise.resolve().then(() => exportChatAsImage(msgs, options)),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error(t('export.timeout'))), 30000)
        )
      ])
      await downloadImage(dataUrl, `知几对话_${datePart}.png`)
    } else {
      const content = generateChatText(msgs, options)
      await downloadText(content, `知几对话_${datePart}.txt`)
    }

    setTimeout(() => emit('close'), 600)
  } catch (err) {
    exportError.value = err?.message || String(err)
  } finally {
    isExporting.value = false
  }
}

// ─── 键盘快捷键 ──────────────────────────────────────────────────────────────

function onKeydown(e) {
  if (!props.visible) return
  const mod = e.ctrlKey || e.metaKey

  if (e.key === 'Escape') {
    e.preventDefault()
    emit('close')
  } else if (mod && e.key === 'a') {
    e.preventDefault()
    toggleAll()
  } else if (mod && e.key === 'f') {
    e.preventDefault()
    searchInputRef.value?.focus()
  }
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))

watch(() => props.visible, async (v) => {
  if (v) {
    selected.value = new Set()
    searchQuery.value = ''
    roleFilter.value = 'all'
    sortOrder.value = 'asc'
    exportError.value = ''
    showAdvanced.value = false
    lastClickedIndex.value = -1
    await nextTick()
  }
})

// ─── 展示辅助 ────────────────────────────────────────────────────────────────

function formatTime(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  return d.toLocaleTimeString(lang.value === 'zh-CN' ? 'zh-CN' : 'en-US', {
    hour: '2-digit', minute: '2-digit'
  })
}

function previewOf(content, len = 90) {
  const s = String(content).replace(/\s+/g, ' ').trim()
  return s.length > len ? s.slice(0, len) + '…' : s
}
</script>

<template>
  <Teleport to="body">
    <Transition name="export-fade">
      <div v-if="visible" class="export-overlay" @click.self="emit('close')">
        <Transition name="export-pop" appear>
          <div class="export-panel" role="dialog" aria-modal="true" :aria-label="t('export.title')">

            <!-- 头部 -->
            <header class="panel-header">
              <div class="header-text">
                <h2 class="panel-title">📤 {{ t('export.title') }}</h2>
                <p class="panel-sub">
                  {{ t('export.selectedCount', { count: selectedCount, total: filteredMessages.length }) }}
                </p>
              </div>
              <button class="icon-btn" @click="emit('close')" :aria-label="t('export.close')">×</button>
            </header>

            <!-- 搜索 -->
            <div class="search-row">
              <span class="search-icon">🔍</span>
              <input
                ref="searchInputRef"
                v-model="searchQuery"
                type="text"
                class="search-input"
                :placeholder="t('export.searchPlaceholder')"
              />
              <button v-if="searchQuery" class="clear-search" @click="searchQuery = ''" :aria-label="t('export.clearSearch')">×</button>
            </div>

            <!-- 筛选 -->
            <div class="filter-row">
              <div class="seg">
                <button
                  v-for="r in [
                    { id: 'all', label: t('export.roleAll') },
                    { id: 'user', label: t('export.roleUser') },
                    { id: 'assistant', label: t('export.roleAi') }
                  ]"
                  :key="r.id"
                  class="seg-btn"
                  :class="{ active: roleFilter === r.id }"
                  @click="roleFilter = r.id"
                >
                  {{ r.label }}
                  <span class="seg-count">
                    {{ r.id === 'all' ? filteredMessages.length : r.id === 'user' ? userCount : assistantCount }}
                  </span>
                </button>
              </div>

              <button
                class="seg-btn standalone"
                :class="{ active: sortOrder === 'desc' }"
                @click="sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'"
                :title="sortOrder === 'asc' ? t('export.sortAsc') : t('export.sortDesc')"
              >
                ⇅ {{ sortOrder === 'asc' ? t('export.sortAsc') : t('export.sortDesc') }}
              </button>

              <button
                class="seg-btn standalone"
                :class="{ active: showAdvanced }"
                @click="showAdvanced = !showAdvanced"
              >
                ⚡ {{ t('export.batch') }}
              </button>
            </div>

            <!-- 批量操作 -->
            <Transition name="export-slide">
              <div v-if="showAdvanced" class="advanced-row">
                <button class="chip" @click="toggleAll">{{ allSelected ? t('export.deselectAll') : t('export.selectAll') }}</button>
                <button class="chip" @click="invertSelection">↕ {{ t('export.invert') }}</button>
                <button class="chip" @click="selectByRole('user')">👤 {{ t('export.roleUser') }} ({{ userCount }})</button>
                <button class="chip" @click="selectByRole('assistant')">🤖 {{ t('export.roleAi') }} ({{ assistantCount }})</button>
                <button v-if="selectedCount" class="chip danger" @click="clearSelection">✕ {{ t('export.clearSelection') }} ({{ selectedCount }})</button>
              </div>
            </Transition>

            <!-- 消息列表 -->
            <div ref="listRef" class="message-list">
              <div v-if="filteredMessages.length === 0" class="empty-state">
                <div class="empty-icon">{{ searchQuery ? '🔍' : '📭' }}</div>
                <p class="empty-text">{{ searchQuery ? t('export.noMatch') : t('export.noMessages') }}</p>
                <button v-if="searchQuery" class="empty-action" @click="searchQuery = ''">{{ t('export.clearSearch') }}</button>
              </div>

              <div v-else class="list-inner">
                <div
                  v-for="(msg, idx) in filteredMessages"
                  :key="msg.id"
                  class="msg-row"
                  :class="{ checked: selected.has(msg.id) }"
                  role="button"
                  tabindex="0"
                  :aria-pressed="selected.has(msg.id)"
                  @click="toggleOne(idx)"
                  @keydown.enter.prevent="toggleOne(idx)"
                  @keydown.space.prevent="toggleOne(idx)"
                >
                  <span class="check-box" :class="{ checked: selected.has(msg.id) }" aria-hidden="true">
                    <span v-if="selected.has(msg.id)">✓</span>
                  </span>

                  <div class="msg-main">
                    <div class="msg-meta">
                      <span class="msg-role" :class="msg.role">
                        {{ msg.role === 'user' ? '👤 ' + t('export.roleUser') : '🤖 ' + (msg.role === 'assistant' ? t('export.roleAi') : msg.role) }}
                      </span>
                      <span v-if="formatTime(msg.timestamp)" class="msg-time">{{ formatTime(msg.timestamp) }}</span>
                    </div>
                    <p class="msg-preview">{{ previewOf(msg.content) }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- 底部：格式与导出 -->
            <footer class="panel-footer">
              <div class="format-row">
                <span class="format-label">{{ t('export.format') }}</span>
                <div class="seg">
                  <button class="seg-btn" :class="{ active: format === 'image' }" @click="format = 'image'">
                    🖼️ {{ t('export.formatImage') }}
                  </button>
                  <button class="seg-btn" :class="{ active: format === 'text' }" @click="format = 'text'">
                    📄 {{ t('export.formatText') }}
                  </button>
                </div>

                <button
                  class="meta-toggle"
                  :class="{ on: includeMeta }"
                  @click="includeMeta = !includeMeta"
                >
                  {{ includeMeta ? '☑' : '☐' }} {{ t('export.includeMeta') }}
                </button>
              </div>

              <p v-if="exportError" class="export-error">⚠️ {{ exportError }}</p>

              <button class="export-btn" :disabled="selectedCount === 0 || isExporting" @click="handleExport">
                <span v-if="isExporting" class="spinner"></span>
                <span v-else>⬇️</span>
                <span v-if="isExporting">{{ t('export.exporting') }}</span>
                <span v-else-if="selectedCount > 0">{{ t('export.exportButton', { count: selectedCount }) }}</span>
                <span v-else>{{ t('export.selectFirst') }}</span>
              </button>

              <p class="kbd-hint">{{ t('export.kbdHint') }}</p>
            </footer>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.export-overlay {
  position: fixed;
  inset: 0;
  z-index: 400;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(5, 5, 15, 0.72);
  backdrop-filter: blur(8px);
}

.export-panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 560px;
  max-height: 88vh;
  overflow: hidden;
  background: linear-gradient(160deg, #1a1a2e 0%, #16213e 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
}

/* ── 头部 ── */
.panel-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.panel-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #fff;
}
.panel-sub {
  margin: 4px 0 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}
.icon-btn {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  font-size: 22px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}
.icon-btn:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
}

/* ── 搜索 ── */
.search-row {
  position: relative;
  display: flex;
  align-items: center;
  padding: 12px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
.search-icon {
  position: absolute;
  left: 30px;
  font-size: 13px;
  opacity: 0.4;
  pointer-events: none;
}
.search-input {
  width: 100%;
  padding: 9px 32px 9px 34px;
  font-size: 13px;
  color: #fff;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  outline: none;
  transition: border-color 0.2s;
}
.search-input::placeholder { color: rgba(255, 255, 255, 0.3); }
.search-input:focus { border-color: rgba(251, 191, 36, 0.5); }
.clear-search {
  position: absolute;
  right: 28px;
  font-size: 17px;
  color: rgba(255, 255, 255, 0.4);
  background: none;
  border: none;
  cursor: pointer;
  line-height: 1;
}

/* ── 筛选行 ── */
.filter-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  overflow-x: auto;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  scrollbar-width: none;
}
.filter-row::-webkit-scrollbar { display: none; }

.seg {
  display: flex;
  gap: 2px;
  padding: 3px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  flex-shrink: 0;
}
.seg-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.55);
  white-space: nowrap;
  background: transparent;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  transition: all 0.18s;
}
.seg-btn:hover { color: rgba(255, 255, 255, 0.9); }
.seg-btn.active {
  color: #1a1a2e;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  font-weight: 600;
}
.seg-btn.standalone {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.seg-btn.standalone.active {
  color: #1a1a2e;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  border-color: transparent;
}
.seg-count {
  font-size: 10px;
  opacity: 0.6;
}

/* ── 批量操作 ── */
.advanced-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 10px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.02);
}
.chip {
  padding: 5px 10px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.7);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.18s;
}
.chip:hover {
  color: #fbbf24;
  border-color: rgba(251, 191, 36, 0.4);
  background: rgba(251, 191, 36, 0.08);
}
.chip.danger:hover {
  color: #f87171;
  border-color: rgba(248, 113, 113, 0.4);
  background: rgba(248, 113, 113, 0.08);
}

/* ── 列表 ── */
.message-list {
  flex: 1;
  min-height: 120px;
  overflow-y: auto;
}
.list-inner { padding: 6px 12px 10px; }

.msg-row {
  display: flex;
  gap: 11px;
  padding: 9px 10px;
  border: 1px solid transparent;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
.msg-row:hover { background: rgba(255, 255, 255, 0.04); }
.msg-row.checked {
  background: rgba(251, 191, 36, 0.08);
  border-color: rgba(251, 191, 36, 0.3);
}
.msg-row:focus-visible {
  outline: 2px solid rgba(251, 191, 36, 0.6);
  outline-offset: 1px;
}

.check-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin-top: 2px;
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 700;
  color: #1a1a2e;
  border: 2px solid rgba(255, 255, 255, 0.18);
  border-radius: 5px;
  transition: all 0.15s;
}
.check-box.checked {
  background: #fbbf24;
  border-color: #fbbf24;
}

.msg-main { flex: 1; min-width: 0; }
.msg-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 2px;
}
.msg-role {
  font-size: 11.5px;
  font-weight: 600;
}
.msg-role.user { color: #fbbf24; }
.msg-role.assistant { color: #60a5fa; }
.msg-time { font-size: 10.5px; color: rgba(255, 255, 255, 0.3); }
.msg-preview {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.62);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ── 空状态 ── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 20px;
}
.empty-icon { font-size: 36px; opacity: 0.3; margin-bottom: 10px; }
.empty-text { margin: 0; font-size: 13px; color: rgba(255, 255, 255, 0.4); }
.empty-action {
  margin-top: 8px;
  font-size: 12px;
  color: #fbbf24;
  background: none;
  border: none;
  cursor: pointer;
  text-decoration: underline;
}

/* ── 底部 ── */
.panel-footer {
  padding: 14px 20px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(0, 0, 0, 0.2);
}
.format-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.format-label { font-size: 12px; color: rgba(255, 255, 255, 0.45); }
.meta-toggle {
  margin-left: auto;
  padding: 5px 10px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.55);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.18s;
}
.meta-toggle.on {
  color: #fbbf24;
  border-color: rgba(251, 191, 36, 0.4);
  background: rgba(251, 191, 36, 0.08);
}

.export-error {
  margin: 0 0 10px;
  font-size: 12px;
  line-height: 1.5;
  color: #fca5a5;
}

.export-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 13px;
  font-size: 14px;
  font-weight: 600;
  color: #1a1a2e;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  border: none;
  border-radius: 13px;
  cursor: pointer;
  transition: transform 0.15s, opacity 0.2s, box-shadow 0.2s;
  box-shadow: 0 6px 20px rgba(251, 191, 36, 0.22);
}
.export-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 10px 26px rgba(251, 191, 36, 0.32); }
.export-btn:active:not(:disabled) { transform: translateY(0) scale(0.99); }
.export-btn:disabled {
  color: rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.07);
  box-shadow: none;
  cursor: not-allowed;
}

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(26, 26, 46, 0.25);
  border-top-color: #1a1a2e;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.kbd-hint {
  margin: 10px 0 0;
  font-size: 11px;
  text-align: center;
  color: rgba(255, 255, 255, 0.22);
}

/* ── 过渡 ── */
.export-fade-enter-active, .export-fade-leave-active { transition: opacity 0.22s; }
.export-fade-enter-from, .export-fade-leave-to { opacity: 0; }

.export-pop-enter-active, .export-pop-leave-active { transition: transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.2), opacity 0.22s; }
.export-pop-enter-from, .export-pop-leave-to { transform: scale(0.94) translateY(12px); opacity: 0; }

.export-slide-enter-active, .export-slide-leave-active { transition: all 0.22s; }
.export-slide-enter-from, .export-slide-leave-to { max-height: 0; padding-top: 0; padding-bottom: 0; opacity: 0; overflow: hidden; }
.export-slide-enter-to, .export-slide-leave-from { max-height: 200px; }

@media (max-width: 600px) {
  .export-overlay { padding: 0; align-items: flex-end; }
  .export-panel {
    max-width: 100%;
    max-height: 92vh;
    border-radius: 20px 20px 0 0;
    border-bottom: none;
  }
  .export-pop-enter-from, .export-pop-leave-to { transform: translateY(100%); }
  .kbd-hint { display: none; }
  .format-row { gap: 8px; }
  .meta-toggle { margin-left: 0; }
}
</style>
