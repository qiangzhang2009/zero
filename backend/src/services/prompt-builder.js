/**
 * 用户档案 Prompt 构建
 *
 * 核心职责：把用户档案转换为注入 AI system prompt 的文本块，
 * 并由后端权威算法（calculateBazi）重排八字四柱。
 *
 * 背景 bug：前端 profile.bazi 长期是空字符串，后端把 profile.bazi.year/month/day
 * 当成干支拼成「八字: 1995年6月15日」这样的公历日期塞进 prompt，
 * AI 拿不到任何命盘信息。现改为后端按节气与时辰实算后注入。
 */
import { calculateBazi } from './baziService.js'

/**
 * 构建【用户档案】提示块（含权威八字命盘）。
 *
 * @param {Object|null} profile 用户档案 { name, birthday, gender, hour }
 * @returns {string} 注入到 system prompt 的档案文本；无档案时返回引导创建的话术
 */
export function buildProfilePrompt(profile) {
  if (!profile || (!profile.name && !profile.birthday)) {
    return '【档案状态】\n用户尚未建立个人档案，也没有提供出生信息。若用户的问题需要依据其个人命盘（八字、紫微斗数、婚姻配对、起名等）才能回答，请先礼貌地请用户提供出生年月日时（以及性别；若能提供出生时辰与出生地点则更佳），并提示用户可以在「档案」中创建档案以获得持续、个性化的解读。若用户的问题与个人命盘无关，则直接回答，不要强行要求提供信息。'
  }

  const profileInfo = []
  if (profile.name) profileInfo.push(`姓名: ${profile.name}`)
  if (profile.birthday) profileInfo.push(`出生日期: ${profile.birthday}`)
  if (profile.gender) profileInfo.push(`性别: ${profile.gender}`)
  if (profile.hour) profileInfo.push(`出生时辰: ${profile.hour}`)

  let bazi = null
  if (profile.birthday) {
    try {
      bazi = calculateBazi({
        birthday: profile.birthday,
        hour: profile.hour,
        gender: profile.gender,
        name: profile.name
      })
    } catch (err) {
      console.warn('[Prompt] 八字排盘失败:', err.message)
    }
  }

  if (bazi) {
    const p = bazi.pillars
    const hasHour = !!p.hour
    profileInfo.push(
      '【八字命盘（系统已按节气与时辰精确排盘，请以此为准，勿自行推算）】',
      `年柱: ${p.year.ganzhi}（${p.year.animal}）`,
      `月柱: ${p.month.ganzhi}`,
      `日柱: ${p.day.ganzhi}`,
      `时柱: ${hasHour ? p.hour.ganzhi : '（时辰未知，不推算）'}`,
      `日主: ${bazi.dayMaster}（${bazi.dayMasterWuxing}）`,
      `五行分布: ${Object.entries(bazi.wuxing).map(([k, v]) => `${k}${v}`).join(' ')}`
    )
    if (bazi.missingWuxing.length) {
      profileInfo.push(`五行缺失: ${bazi.missingWuxing.join('、')}`)
    }
    if (!hasHour) {
      profileInfo.push('提示: 用户未提供出生时辰，时柱不做推断；分析时说明该情况即可。')
    }
    if (bazi.ambiguousZiHour) {
      profileInfo.push('提示: 用户只提供了「子时」，无法区分早子时（00:00）与晚子时（23:00），日柱存在两种可能；若分析涉及日柱细节，请说明该不确定性并给出两种可能，或建议用户补充具体出生时间。')
    }
  } else if (profile.birthday) {
    profileInfo.push('提示: 出生日期格式无法解析为有效日期，无法排盘，请向用户确认出生年月日时。')
  }

  const header = profileInfo.length > 1 ? '【用户档案信息】' : '【用户档案】'
  const tail = profileInfo.length > 1
    ? '\n\n请在回答中结合用户的档案信息进行分析。如果用户问到八字相关问题，请以上面的八字命盘为准进行解读，不要自行重新排盘。'
    : ''

  return `${header}\n${profileInfo.join('\n')}${tail}`
}
