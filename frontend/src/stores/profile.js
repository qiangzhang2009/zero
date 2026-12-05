import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getTrackingApiUrl, getTenantSlug } from '../config'
import { sendTrackingEvent } from '../utils/tracking'
import { getUserId } from '../utils/user'
import { getTrackingSessionId } from '../utils/tracking-id'
import { fetchBazi, toProfileBazi } from '../utils/bazi'

// 后台管理系统 API 地址（统一从 config.js 读取，支持环境变量覆盖）
const TRACKING_API_URL = getTrackingApiUrl()
const TENANT_SLUG = getTenantSlug()

// 用户ID 统一由 utils/user 提供

// 计算档案完整度
function calculateProfileCompleteness(profile) {
  if (!profile) return 0
  let completeness = 0
  if (profile.name) completeness += 20
  if (profile.birthday) completeness += 30
  if (profile.hour) completeness += 20
  if (profile.gender) completeness += 10
  if (profile.bazi && Object.keys(profile.bazi).length > 0) completeness += 20
  return completeness
}

// 追踪档案创建/更新
function trackProfile(profileData, action = 'create') {
  try {
    const visitorId = getUserId()
    sendTrackingEvent(TRACKING_API_URL, {
      event_type: 'profile_' + action,
      tenant_slug: TENANT_SLUG,
      visitor_id: visitorId,
      // 与 main.js / chat.js 保持同一 session 命名空间，便于后台按会话串联
      session_id: getTrackingSessionId(),
      event_data: {
        profile_id: profileData.id || profileData.profile_id || 'default',
        profile_type: 'bazi',
        name: profileData.name,
        birthday: profileData.birthday,
        birth_time: profileData.hour,
        gender: profileData.gender,
        profile_data: profileData.bazi || {},
        completeness: calculateProfileCompleteness(profileData),
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    // 静默失败，追踪不影响用户操作
  }
}

export const useProfileStore = defineStore('profile', () => {
  // 档案列表
  const profiles = ref([])
  // 当前选中的档案
  const currentProfile = ref(null)
  // 档案存储键名
  const STORAGE_KEY = 'zhiJi_profiles'

  // 从本地存储加载档案
  function loadProfiles() {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      profiles.value = JSON.parse(stored)
    } else {
      // 默认创建示例档案
      profiles.value = [
        {
          id: 'default',
          name: '我的档案',
          avatar: '👤',
          birthday: '',
          gender: '',
          createdAt: new Date().toISOString(),
          description: '默认档案'
        }
      ]
      saveProfiles()
    }
  }

  // 保存档案到本地存储
  function saveProfiles() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles.value))
  }

  // 创建新档案
  async function createProfile(profileData) {
    const newProfile = {
      id: 'profile_' + Date.now(),
      name: profileData.name || '新档案',
      avatar: profileData.avatar || '👤',
      birthday: profileData.birthday || '',
      gender: profileData.gender || '',
      hour: profileData.hour || '', // 时辰
      createdAt: new Date().toISOString(),
      description: profileData.description || '',
      // 八字信息（由后端权威算法排盘后回填）
      bazi: { year: '', month: '', day: '', hour: '' }
    }
    // 后端排盘四柱（失败不阻塞创建）
    const bazi = await fetchBazi(newProfile)
    if (bazi) {
      newProfile.bazi = toProfileBazi(bazi)
    }
    profiles.value.push(newProfile)
    saveProfiles()
    // 追踪档案创建
    trackProfile(newProfile, 'create')
    return newProfile
  }

  // 更新档案
  async function updateProfile(profileId, data) {
    const index = profiles.value.findIndex(p => p.id === profileId)
    if (index !== -1) {
      const merged = { ...profiles.value[index], ...data }
      // 出生信息变化时重新排盘四柱
      const baziAffected =
        merged.birthday !== profiles.value[index].birthday ||
        merged.hour !== profiles.value[index].hour
      if (baziAffected && merged.birthday) {
        const bazi = await fetchBazi(merged)
        merged.bazi = bazi ? toProfileBazi(bazi) : { year: '', month: '', day: '', hour: '' }
      }
      profiles.value[index] = merged
      saveProfiles()

      // 追踪档案更新
      trackProfile(profiles.value[index], 'update')

      // 如果更新的是当前档案，也更新currentProfile
      if (currentProfile.value?.id === profileId) {
        currentProfile.value = profiles.value[index]
      }
    }
  }

  // 删除档案
  function deleteProfile(profileId) {
    profiles.value = profiles.value.filter(p => p.id !== profileId)
    saveProfiles()
    
    // 如果删除的是当前档案，重置为null
    if (currentProfile.value?.id === profileId) {
      currentProfile.value = null
    }
  }

  // 选择档案
  function selectProfile(profileId) {
    const profile = profiles.value.find(p => p.id === profileId)
    if (profile) {
      currentProfile.value = profile
      localStorage.setItem('currentProfileId', profileId)
    }
  }

  // 加载上次选择的档案
  function loadLastProfile() {
    const lastId = localStorage.getItem('currentProfileId')
    if (lastId) {
      selectProfile(lastId)
    } else if (profiles.value.length > 0) {
      selectProfile(profiles.value[0].id)
    }
  }

  // 初始化
  function init() {
    loadProfiles()
    loadLastProfile()
  }

  return {
    profiles,
    currentProfile,
    init,
    createProfile,
    updateProfile,
    deleteProfile,
    selectProfile,
    loadProfiles
  }
})
