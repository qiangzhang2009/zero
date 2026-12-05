import axios from 'axios'
import { getApiUrl } from '../config'

/**
 * 调用后端权威排盘接口，获取八字四柱。
 *
 * 四柱一律由后端 calculateBazi 按节气与时辰实算，前端不做任何推算，
 * 避免前后端算法不一致导致 AI 解读与展示对不上。
 *
 * @param {Object} profile 档案 { birthday, hour, gender, name }
 * @returns {Promise<Object|null>} 排盘结果；失败返回 null
 */
export async function fetchBazi(profile) {
  if (!profile || !profile.birthday) return null
  try {
    const res = await axios.post(`${getApiUrl()}/bazi/calculate`, {
      birthday: profile.birthday,
      hour: profile.hour || '',
      gender: profile.gender || '',
      name: profile.name || ''
    })
    if (res.data?.success && res.data.data) {
      return res.data.data
    }
    return null
  } catch (error) {
    console.warn('[bazi] 排盘请求失败:', error?.message)
    return null
  }
}

/**
 * 把排盘结果压平成前端档案中存储的 bazi 结构。
 *
 * @param {Object} bazi calculateBazi 的返回值
 * @returns {Object} { year, month, day, hour } 四柱干支 + 附加信息
 */
export function toProfileBazi(bazi) {
  if (!bazi) return { year: '', month: '', day: '', hour: '' }
  const p = bazi.pillars
  return {
    year: p.year.ganzhi,
    month: p.month.ganzhi,
    day: p.day.ganzhi,
    hour: p.hour ? p.hour.ganzhi : '',
    zodiac: p.year.animal,
    dayMaster: bazi.dayMaster,
    dayMasterWuxing: bazi.dayMasterWuxing,
    wuxing: bazi.wuxing,
    missingWuxing: bazi.missingWuxing,
    solarDate: bazi.solarDate,
    text: bazi.text
  }
}
