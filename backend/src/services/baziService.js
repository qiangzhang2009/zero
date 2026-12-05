/**
 * 八字排盘 —— 从公历生日 + 时辰推算四柱（年月日时的干支）。
 *
 * 为什么放在后端：排盘需要农历/节气换算这类确定性算法，前后端各写一份
 * 极易不一致。统一由后端计算，前端只提交原始生日与时辰。
 *
 * 精度说明：年柱以立春为界，月柱以节气为界，日柱以北京时间 23:00 为界
 * （子时换日）。节气采用近似算法（平气法），与精确节气可能相差 1 天，
 * 临界日期请以权威排盘为准。
 */

// ── 天干 / 地支 ────────────────────────────────────────────────────────────
const TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 五行（天干）
const GAN_WUXING = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
// 五行（地支）
const ZHI_WUXING = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];
// 地支藏干（本气、中气、余气），用于五行力量参考
const ZHI_HIDDEN = [
  ['癸'], ['癸', '辛', '癸'], ['甲', '丙', '戊'], ['乙'], ['戊', '乙', '癸'],
  ['丙', '庚', '戊'], ['丁', '己'], ['己', '丁', '乙'], ['庚', '壬', '戊'],
  ['辛'], ['戊', '辛', '丁'], ['壬', '甲']
];
// 地支对应的生肖
const ZODIAC = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

// 时辰 → 地支序号（子时为 0）
const HOUR_TO_ZHI = {
  '子时': 0, '丑时': 1, '寅时': 2, '卯时': 3, '辰时': 4, '巳时': 5,
  '午时': 6, '未时': 7, '申时': 8, '酉时': 9, '戌时': 10, '亥时': 11
};
// 时辰 → 十二时辰英文，供多语言档案使用
const HOUR_EN = {
  '子时': 'Zi (23:00-01:00)', '丑时': 'Chou (01:00-03:00)', '寅时': 'Yin (03:00-05:00)',
  '卯时': 'Mao (05:00-07:00)', '辰时': 'Chen (07:00-09:00)', '巳时': 'Si (09:00-11:00)',
  '午时': 'Wu (11:00-13:00)', '未时': 'Wei (13:00-15:00)', '申时': 'Shen (15:00-17:00)',
  '酉时': 'You (17:00-19:00)', '戌时': 'Xu (19:00-21:00)', '亥时': 'Hai (21:00-23:00)'
};

/**
 * 公历日期 → 儒略日序数（JDN）。
 *
 * 使用标准的整数算法（Fliegel–Van Flandern）。不能改用形如
 * `floor(365.25 * (y + 4716))` 的浮点写法：`floor` 会先截断再叠加
 * 世纪修正项，导致结果整体少 1 天——这会让 1995-06-15 算成丙子日
 * （实为丁丑日）这类偏差。
 */
function toJulianDay(year, month, day) {
  const a = Math.floor((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3
  return day
    + Math.floor((153 * m + 2) / 5)
    + 365 * y
    + Math.floor(y / 4)
    - Math.floor(y / 100)
    + Math.floor(y / 400)
    - 32045
}

/**
 * 日干支推算：以 JDN 序号取六十甲子。
 * 偏移常量 49 经验证与万年历一致（如 1995-06-15 → 丁丑日）。
 */
export function dayPillar(year, month, day) {
  const jdn = toJulianDay(year, month, day)
  const index = ((jdn + 49) % 60 + 60) % 60
  return {
    gan: TIANGAN[index % 10],
    zhi: DIZHI[index % 12],
    index
  }
}

/**
 * 年干支：以立春为界换年（立春时刻按天文算法实算）。
 *
 * @param {number} year 公历年
 * @param {number} month 公历月
 * @param {number} day 公历日
 * @param {number} [hour] 公历时（含小数，北京时间）。缺省按当天正午处理。
 */
export function yearPillar(year, month, day, hour = 12) {
  // 立春（termIndex = 1）之前仍属上一干支年
  const beforeLichun = !hasPassedTerm(year, month, day, hour, 1)
  const gzYear = beforeLichun ? year - 1 : year
  // 公元 4 年为甲子年
  const index = ((gzYear - 4) % 60 + 60) % 60
  return {
    gan: TIANGAN[index % 10],
    zhi: DIZHI[index % 12],
    index,
    animal: ZODIAC[index % 12]
  }
}

/**
 * 二十四节气的「节」（用于判定八字月柱与年柱分界）。
 *
 * 八字的月柱以「节」换月而非「气」：
 *   立春→寅月, 惊蛰→卯月, 清明→辰月, 立夏→巳月,
 *   芒种→午月, 小暑→未月, 立秋→申月, 白露→酉月,
 *   寒露→戌月, 立冬→亥月, 大雪→子月, 小寒→丑月
 *
 * 交节时刻用天文算法（VSOP87 简化式 / Jean Meeus「节气表」）按年份实算，
 * 精确到分钟，避免平气法在临界日产生 ±1 天的误差。
 */

/**
 * 儒略日（UT）→ 公历 { year, month, day, hour }。
 */
function jdToUTCDate(jd) {
  const z = Math.floor(jd + 0.5)
  const f = jd + 0.5 - z
  let a = z
  if (z >= 2299161) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25)
    a = z + 1 + alpha - Math.floor(alpha / 4)
  }
  const b = a + 1524
  const c = Math.floor((b - 122.1) / 365.25)
  const d = Math.floor(365.25 * c)
  const e = Math.floor((b - d) / 30.6001)
  const day = b - d - Math.floor(30.6001 * e) + f
  const month = e < 14 ? e - 1 : e - 13
  const year = month > 2 ? c - 4716 : c - 4715
  const dayInt = Math.floor(day)
  return { year, month, day: dayInt, hour: (day - dayInt) * 24 }
}

/**
 * 公历（UT）→ 儒略日。
 */
function jdFromUTC(year, month, day, hour = 0) {
  const a = Math.floor((14 - month) / 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3
  return day
    + Math.floor((153 * m + 2) / 5)
    + 365 * y
    + Math.floor(y / 4)
    - Math.floor(y / 100)
    + Math.floor(y / 400)
    - 32045
    - 0.5
    + hour / 24
}

/**
 * 太阳视黄经（度）。jde 为儒略日（TT）。
 * 采用 Jean Meeus《Astronomical Algorithms》第 25 章的太阳位置公式。
 */
function apparentSolarLongitude(jde) {
  const T = (jde - 2451545.0) / 36525
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T
  const C =
    (1.914602 - 0.004817 * T) * Math.sin((M * Math.PI) / 180) +
    (0.019993 - 0.000101 * T) * Math.sin((2 * M * Math.PI) / 180) +
    0.000289 * Math.sin((3 * M * Math.PI) / 180)
  const trueLong = L0 + C
  const omega = 125.04 - 1934.136 * T
  const lambda = trueLong - 0.00569 - 0.00478 * Math.sin((omega * Math.PI) / 180)
  return ((lambda % 360) + 360) % 360
}

/**
 * 求指定黄经对应的时刻（儒略日 TT），迭代求解。
 *
 * @param {number} year 公历年
 * @param {number} longitude 目标视黄经（度）
 * @param {number} guessMonth 初值月份
 * @param {number} guessDay 初值日期
 */
function solveSolarTerm(year, longitude, guessMonth, guessDay) {
  let jde = jdFromUTC(year, guessMonth, guessDay, 12)
  for (let i = 0; i < 6; i++) {
    const lambda = apparentSolarLongitude(jde)
    let delta = longitude - lambda
    while (delta > 180) delta -= 360
    while (delta < -180) delta += 360
    jde += delta * (365.2422 / 360)
  }
  return jde
}

// 十二「节」：黄经、近似日期、对应月支索引
// 小寒→丑(1), 立春→寅(2), 惊蛰→卯(3), 清明→辰(4), 立夏→巳(5), 芒种→午(6),
// 小暑→未(7), 立秋→申(8), 白露→酉(9), 寒露→戌(10), 立冬→亥(11), 大雪→子(0)
const SOLAR_TERMS = [
  { lon: 285, m: 1, d: 6, zhi: 1 },  // 小寒
  { lon: 315, m: 2, d: 4, zhi: 2 },  // 立春
  { lon: 345, m: 3, d: 6, zhi: 3 },  // 惊蛰
  { lon: 15, m: 4, d: 5, zhi: 4 },   // 清明
  { lon: 45, m: 5, d: 6, zhi: 5 },   // 立夏
  { lon: 75, m: 6, d: 6, zhi: 6 },   // 芒种
  { lon: 105, m: 7, d: 7, zhi: 7 },  // 小暑
  { lon: 135, m: 8, d: 8, zhi: 8 },  // 立秋
  { lon: 165, m: 9, d: 8, zhi: 9 },  // 白露
  { lon: 195, m: 10, d: 8, zhi: 10 }, // 寒露
  { lon: 225, m: 11, d: 7, zhi: 11 }, // 立冬
  { lon: 255, m: 12, d: 7, zhi: 0 }  // 大雪
]

/**
 * 某年十二个「节」的公历日期与时刻（北京时间 UTC+8）。
 */
function getSolarTerms(year) {
  return SOLAR_TERMS.map((t) => {
    const jde = solveSolarTerm(year, t.lon, t.m, t.d)
    return jdToUTCDate(jde + 8 / 24)
  })
}

// 缓存每年的节气表，避免重复计算
const termCache = new Map()
function solarTermsFor(year) {
  if (!termCache.has(year)) {
    termCache.set(year, getSolarTerms(year))
  }
  return termCache.get(year)
}

/**
 * 判断公历日期时间是否已过某个「节」。
 *
 * @param {number} year 公历年
 * @param {number} month 公历月
 * @param {number} day 公历日
 * @param {number} hour 公历时（含小数，北京时间）
 * @param {number} termIndex 节序号（0 = 小寒 … 11 = 大雪）
 */
function hasPassedTerm(year, month, day, hour, termIndex) {
  const current = year * 10000 + month * 100 + day + hour / 24
  const term = solarTermsFor(year)[termIndex]
  const termKey = term.year * 10000 + term.month * 100 + term.day + term.hour / 24
  if (current >= termKey) return true
  // 交节可能落在上一年年末的极少数情形（如大雪提前到 12/30 前后），
  // 此时回退检查上一年同名的节。上一年同名节的公历月必然与当年不同，
  // 只有当它确实晚于当前时刻才算已过。
  const prev = solarTermsFor(year - 1)[termIndex]
  const prevKey = prev.year * 10000 + prev.month * 100 + prev.day + prev.hour / 24
  // 只有当上年该节的公历日期在当前日期之后（即日期回绕）才成立
  if (prevKey > current && prev.month > month) return true
  return false
}

/**
 * 月干支：以节气换月，月支固定（寅月起），月干由「五虎遁」从年干推出。
 *
 * @param {number} year 公历年
 * @param {number} month 公历月
 * @param {number} day 公历日
 * @param {number} yearGanIndex 年干索引（0-9，天干）
 * @param {number} [hour] 公历时（含小数，北京时间）
 */
export function monthPillar(year, month, day, yearGanIndex, hour = 12) {
  // 依次检查十二个「节」，取最近一个已过节的月支。
  let monthZhiIndex = 0 // 默认子月（大雪后、小寒前）
  for (let i = 0; i < 12; i++) {
    if (hasPassedTerm(year, month, day, hour, i)) {
      monthZhiIndex = SOLAR_TERMS[i].zhi
    }
  }

  // 五虎遁：甲己之年丙作首（寅月天干）。
  // 年干按 `gan % 5` 分组：甲/己→丙、乙/庚→戊、丙/辛→庚、丁/壬→壬、戊/癸→甲。
  const yearGan = TIANGAN[yearGanIndex % 10]
  const firstMonthGan = ['丙', '戊', '庚', '壬', '甲'][TIANGAN.indexOf(yearGan) % 5]
  // 从寅月(地支索引 2)起算月干
  const monthsFromYin = (monthZhiIndex - 2 + 12) % 12
  const monthGanIndex = (TIANGAN.indexOf(firstMonthGan) + monthsFromYin) % 10
  return {
    gan: TIANGAN[monthGanIndex % 10],
    zhi: DIZHI[monthZhiIndex % 12],
    index: monthZhiIndex
  }
}

/**
 * 时干支：由日干天干与时辰推出（「五鼠遁」）。
 *
 * 规则：甲己日起甲子、乙庚日起丙子、丙辛日起戊子、丁壬日起庚子、戊癸日起壬子。
 * 天干按 `gan % 5` 分组（甲/己同余 0、乙/庚同余 1……），不能按奇偶分组。
 */
export function hourPillar(dayGanIndex, hourZhiIndex) {
  const dayGan = TIANGAN[dayGanIndex % 10]
  // 甲己→甲、乙庚→丙、丙辛→戊、丁壬→庚、戊癸→壬
  const firstHourGan = ['甲', '丙', '戊', '庚', '壬'][TIANGAN.indexOf(dayGan) % 5]
  const ganIndex = (TIANGAN.indexOf(firstHourGan) + hourZhiIndex) % 10
  return {
    gan: TIANGAN[ganIndex % 10],
    zhi: DIZHI[hourZhiIndex % 12],
    index: hourZhiIndex
  }
}

/**
 * 解析时辰字符串 → 地支序号。支持「子时」「午时」与「7:30」「19:30」等写法。
 */
export function resolveHourZhi(hour) {
  if (!hour) return null
  const raw = String(hour).trim()
  if (!raw) return null

  if (HOUR_TO_ZHI[raw] !== undefined) return HOUR_TO_ZHI[raw]

  // 英文/数字写法：「Zi」「zi」「子」
  const zhMap = { zi: 0, chou: 1, yin: 2, mao: 3, chen: 4, si: 5, wu: 6, wei: 7, shen: 8, you: 9, xu: 10, hai: 11 }
  const lower = raw.toLowerCase()
  for (const [k, v] of Object.entries(zhMap)) {
    if (lower.startsWith(k)) return v
  }

  // 数字时间「7:30」「19:30」「0730」
  const hm = raw.match(/^(\d{1,2})\s*[:：]?\s*(\d{2})?$/)
  if (hm) {
    const h = parseInt(hm[1], 10)
    if (Number.isFinite(h) && h >= 0 && h <= 23) {
      // 子时 23:00-00:59 归子
      return Math.floor(((h + 1) % 24) / 2)
    }
  }
  return null
}

/**
 * 解析时辰字符串 → 当日钟点小时（可含小数）。
 *
 * 用于区分「早子时」（00:00-00:59，日柱当日）与
 * 「晚子时」（23:00-23:59，日柱进位到次日）。
 *
 * 对仅有时辰名（如「子时」）而无具体钟点的情况，返回该时辰的中点：
 * 子时跨午夜（23:00-01:00），中点取 00:00，此时无法判断早/晚子时，
 * 因此不进行日柱进位（isAmbiguous = true）。
 *
 * @param {string} hour 时辰或钟点字符串
 * @returns {number|null} 0-24 之间的小数；无法解析返回 null
 */
export function parseClockHour(hour) {
  if (!hour) return null
  const raw = String(hour).trim()
  if (!raw) return null

  // 数字钟点：「7:30」「19:30」「0730」「7」
  const hm = raw.match(/^(\d{1,2})\s*[:：]\s*(\d{1,2})$/)
  if (hm) {
    const h = parseInt(hm[1], 10)
    const m = parseInt(hm[2], 10)
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return h + m / 60
  }
  const hm2 = raw.match(/^(\d{1,2})\s*[:：]?\s*(\d{2})$/)
  if (hm2) {
    const h = parseInt(hm2[1], 10)
    const m = parseInt(hm2[2], 10)
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return h + m / 60
  }
  const hOnly = raw.match(/^(\d{1,2})$/)
  if (hOnly) {
    const h = parseInt(hOnly[1], 10)
    if (h >= 0 && h <= 23) return h
  }

  // 「子时」等中文/英文时辰：取该时辰中点。
  // 取中点而非起点，避免节气恰好落在时辰区间内时误判月柱
  // （例如 1995 年芒种 11:42 落在午时 11:00-13:00 区间内）。
  const zhi = resolveHourZhi(raw)
  if (zhi === null) return null
  return zhi === 0 ? 0 : zhi * 2
}

/**
 * 判断时辰字符串是否为「仅有时辰名、无法确定早/晚子时」的情况。
 *
 * @param {string} hour 时辰或钟点字符串
 * @returns {boolean} true 表示只有「子时」这类跨日时辰，无具体钟点
 */
export function isAmbiguousZiHour(hour) {
  if (!hour) return false
  const raw = String(hour).trim()
  if (!raw) return false
  // 有具体数字钟点则不模糊
  if (/^\d{1,2}\s*[:：]?\s*\d{0,2}$/.test(raw)) return false
  return resolveHourZhi(raw) === 0
}

export function parseBirthday(birthday) {
  if (!birthday) return null
  const m = String(birthday).match(/(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/)
  if (!m) return null
  const year = parseInt(m[1], 10)
  const month = parseInt(m[2], 10)
  const day = parseInt(m[3], 10)
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return { year, month, day }
}

/**
 * 五行力量统计（含地支藏干加权），用于「五行分布」参考。
 */
function countWuxing(pillars) {
  const counts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 }
  for (const p of pillars) {
    if (!p) continue
    counts[GAN_WUXING[TIANGAN.indexOf(p.gan)]] += 1
    counts[ZHI_WUXING[DIZHI.indexOf(p.zhi)]] += 1
    // 藏干：本气权重 1，中气 0.5，余气 0.3
    const hidden = ZHI_HIDDEN[DIZHI.indexOf(p.zhi)] || []
    hidden.forEach((g, i) => {
      const w = i === 0 ? 1 : i === 1 ? 0.5 : 0.3
      counts[GAN_WUXING[TIANGAN.indexOf(g)]] += w
    })
  }
  return counts
}

/**
 * 主排盘入口。
 *
 * @param {Object} profile 档案对象：{ birthday, hour, gender, name }
 * @returns {Object|null} 排盘结果；生日缺失或非法时返回 null
 */
export function calculateBazi(profile) {
  if (!profile) return null
  const bd = parseBirthday(profile.birthday)
  if (!bd) return null

  const { year, month, day } = bd
  const hourZhi = resolveHourZhi(profile.hour)
  const clockHour = parseClockHour(profile.hour)

  // 出生时刻（小时数）：
  //   1) 用于立春 / 交节时刻的年柱、月柱分界
  //   2) 用于子时换日（晚子时 23:00 后出生者日柱进位到次日）
  // 未知时辰时按正午 12 时处理（不落在任何边界上）
  let birthHour = 12
  if (clockHour !== null) {
    birthHour = clockHour
  } else if (hourZhi !== null) {
    // 只有时辰名（如「午时」）而无具体钟点：取该时辰中点。
    // 取中点而非起点，避免节气恰好落在时辰边界时误判月柱
    // （例如芒种 11:42 落在午时 11:00-13:00 区间内，取起点会错判为交节前）。
    birthHour = hourZhi === 0 ? 0 : hourZhi * 2
  }

  // 子时换日：晚子时（23:00-23:59）出生，日柱按次日算。
  // 仅当用户给出明确钟点（>=23 时）才进位；只写「子时」无法区分早晚，
  // 此时保守地按当日处理，不擅自推断。
  let pillarYear = year
  let pillarMonth = month
  let dayForPillar = day
  let hourForPillar = birthHour

  if (clockHour !== null && clockHour >= 23) {
    const next = new Date(Date.UTC(year, month - 1, day + 1))
    pillarYear = next.getUTCFullYear()
    pillarMonth = next.getUTCMonth() + 1
    dayForPillar = next.getUTCDate()
    hourForPillar = 0.5 // 次日 00:30
  }

  const yp = yearPillar(pillarYear, pillarMonth, dayForPillar, hourForPillar)
  const dp = dayPillar(pillarYear, pillarMonth, dayForPillar)
  const mp = monthPillar(pillarYear, pillarMonth, dayForPillar, yp.index % 10, hourForPillar)
  // 无时辰时：时柱留空（不猜测），但仍给出整体分析所需的三柱
  const hp = hourZhi !== null ? hourPillar(dp.index % 10, hourZhi) : null

  return buildResult(profile, bd, yp, mp, dp, hp, birthHour)
}

/**
 * 组装排盘结果。
 */
function buildResult(profile, bd, yp, mp, dp, hp, birthHour) {
  const { year, month, day } = bd
  const pillars = [yp, mp, dp, hp]
  const wuxing = countWuxing(pillars)

  // 日主与日支
  const dayMaster = dp.gan
  const dayMasterWuxing = GAN_WUXING[TIANGAN.indexOf(dp.gan)]

  // 缺失五行
  const missing = Object.keys(wuxing).filter(k => wuxing[k] === 0)

  const format = (p) => (p ? `${p.gan}${p.zhi}` : '—')
  const hourText = profile.hour ? ` ${profile.hour}` : '（时辰未知）'

  return {
    // 四柱，结构与前端 profile.bazi 兼容
    year: format(yp),
    month: format(mp),
    day: format(dp),
    hour: format(hp),

    // 明细
    pillars: {
      year: { gan: yp.gan, zhi: yp.zhi, ganzhi: format(yp), animal: yp.animal },
      month: { gan: mp.gan, zhi: mp.zhi, ganzhi: format(mp) },
      day: { gan: dp.gan, zhi: dp.zhi, ganzhi: format(dp) },
      hour: hp ? { gan: hp.gan, zhi: hp.zhi, ganzhi: format(hp) } : null
    },

    // 日主
    dayMaster,
    dayMasterWuxing,
    zodiac: yp.animal,
    wuxing,
    missingWuxing: missing,

    // 子时跨日：仅写「子时」无法区分早晚，日柱存在两种可能
    ambiguousZiHour: isAmbiguousZiHour(profile.hour),

    // 农历/公历对照，便于 AI 交叉验证
    solarDate: `${year}年${month}月${day}日`,
    hourLabel: profile.hour || '',
    hourEn: HOUR_EN[profile.hour] || '',

    // 完整可读串，直接喂给 prompt
    text: `年柱${format(yp)} 月柱${format(mp)} 日柱${format(dp)} 时柱${format(hp)}` +
          `（${year}年${month}月${day}日${hourText}）`
  }
}

export default calculateBazi
