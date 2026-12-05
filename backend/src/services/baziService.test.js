/**
 * 八字排盘校验测试
 *
 * 期望值全部来自公开万年历（calendar.8s8s.net / nongli.info / astrojina /
 * deeporacle.ai / huangli8.com 等多来源交叉确认）。
 *
 * 运行：node backend/src/services/baziService.test.js
 */
import { calculateBazi, dayPillar, yearPillar, monthPillar, hourPillar, resolveHourZhi, parseBirthday } from './baziService.js'

let passed = 0
let failed = 0

function check(name, actual, expected) {
  if (actual === expected) {
    passed++
  } else {
    failed++
    console.log(`  ❌ ${name}: 实际 ${actual}，期望 ${expected}`)
  }
}

// ── 完整四柱（年柱 + 月柱 + 日柱）────────────────────────────────────────
// [公历日期, 年柱, 月柱, 日柱]
const PILLAR_CASES = [
  // 1995 年 6 月（农历乙亥年五月，芒种 6/6 交月）
  ['1995-06-01', '乙亥', '辛巳', '癸亥'],
  ['1995-06-02', '乙亥', '辛巳', '甲子'],
  ['1995-06-03', '乙亥', '辛巳', '乙丑'],
  ['1995-06-04', '乙亥', '辛巳', '丙寅'],
  ['1995-06-05', '乙亥', '辛巳', '丁卯'],
  ['1995-06-06', '乙亥', '壬午', '戊辰'],
  ['1995-06-07', '乙亥', '壬午', '己巳'],
  ['1995-06-08', '乙亥', '壬午', '庚午'],
  ['1995-06-09', '乙亥', '壬午', '辛未'],
  ['1995-06-10', '乙亥', '壬午', '壬申'],
  ['1995-06-11', '乙亥', '壬午', '癸酉'],
  ['1995-06-12', '乙亥', '壬午', '甲戌'],
  ['1995-06-13', '乙亥', '壬午', '乙亥'],
  ['1995-06-14', '乙亥', '壬午', '丙子'],
  ['1995-06-15', '乙亥', '壬午', '丁丑'],
  ['1995-06-16', '乙亥', '壬午', '戊寅'],
  ['1995-06-17', '乙亥', '壬午', '己卯'],
  ['1995-06-18', '乙亥', '壬午', '庚辰'],
  ['1995-06-19', '乙亥', '壬午', '辛巳'],
  ['1995-06-20', '乙亥', '壬午', '壬午'],
  ['1995-06-21', '乙亥', '壬午', '癸未'],
  ['1995-06-22', '乙亥', '壬午', '甲申'],
  ['1995-06-23', '乙亥', '壬午', '乙酉'],
  ['1995-06-24', '乙亥', '壬午', '丙戌'],
  ['1995-06-25', '乙亥', '壬午', '丁亥'],
  ['1995-06-26', '乙亥', '壬午', '戊子'],
  ['1995-06-27', '乙亥', '壬午', '己丑'],
  ['1995-06-28', '乙亥', '壬午', '庚寅'],
  ['1995-06-29', '乙亥', '壬午', '辛卯'],
  ['1995-06-30', '乙亥', '壬午', '壬辰'],
  // 2000 年 1 月（己卯年，小寒 1/6 交月）
  ['2000-01-01', '己卯', '丙子', '戊午'],
  ['2000-01-05', '己卯', '丙子', '壬戌'],
  ['2000-01-06', '己卯', '丁丑', '癸亥'],
  ['2000-01-07', '己卯', '丁丑', '甲子'],
  ['2000-01-15', '己卯', '丁丑', '壬申'],
  ['2000-01-20', '己卯', '丁丑', '丁丑'],
  ['2000-01-31', '己卯', '丁丑', '戊子'],
  // 2024 年（甲辰年；2/4 立春前仍属癸卯年）
  ['2024-06-15', '甲辰', '庚午', '庚戌'],
  ['2024-02-03', '癸卯', '乙丑', '丁酉'],
  ['2024-02-04', '癸卯', '乙丑', '戊戌'],
  ['2024-02-15', '甲辰', '丙寅', '己酉'],
  // 2000 年 3 月（astrojina 年历原文；惊蛰 3/5 14:43 交卯月）
  ['2000-03-01', '庚辰', '戊寅', '戊午'],
  ['2000-03-04', '庚辰', '戊寅', '辛酉'],
  ['2000-03-05', '庚辰', '戊寅', '壬戌'], // 惊蛰当天下午才交卯月
  ['2000-03-09', '庚辰', '己卯', '丙寅'],
  ['2000-03-10', '庚辰', '己卯', '丁卯'],
  ['2000-03-15', '庚辰', '己卯', '壬申'],
  ['2000-03-31', '庚辰', '己卯', '戊子'],
  ['2000-02-05', '庚辰', '戊寅', '癸巳']
]

console.log('【完整四柱校验】')
for (const [date, ey, em, ed] of PILLAR_CASES) {
  const [y, m, d] = date.split('-').map(Number)
  const yp = yearPillar(y, m, d)
  const mp = monthPillar(y, m, d, yp.index % 10)
  const dp = dayPillar(y, m, d)
  check(`${date} 年柱`, yp.gan + yp.zhi, ey)
  check(`${date} 月柱`, mp.gan + mp.zhi, em)
  check(`${date} 日柱`, dp.gan + dp.zhi, ed)
}

// ── 十二时辰（五鼠遁）────────────────────────────────────────────────────
// 2000-01-18 为戊午日，其十二时辰干支为权威时辰表所载
console.log('【十二时辰校验】')
const day18 = dayPillar(2000, 1, 18)
const HOUR_CASES = ['丙子', '丁丑', '戊寅', '己卯', '庚辰', '辛巳', '壬午', '癸未', '甲申', '乙酉', '丙戌', '丁亥']
for (let z = 0; z < 12; z++) {
  const hp = hourPillar(day18.index % 10, z)
  check(`戊午日 时辰${z}`, hp.gan + hp.zhi, HOUR_CASES[z])
}

// ── 输入解析 ─────────────────────────────────────────────────────────────
console.log('【输入解析校验】')
check('parseBirthday 1995-06-15', JSON.stringify(parseBirthday('1995-06-15')), '{"year":1995,"month":6,"day":15}')
check('parseBirthday 1995/6/5', JSON.stringify(parseBirthday('1995/6/5')), '{"year":1995,"month":6,"day":5}')
check('parseBirthday 非法', String(parseBirthday('invalid')), 'null')
check('parseBirthday 空', String(parseBirthday('')), 'null')
check('resolveHourZhi 子时', resolveHourZhi('子时'), 0)
check('resolveHourZhi 午时', resolveHourZhi('午时'), 6)
check('resolveHourZhi 7:30', resolveHourZhi('7:30'), 4)
check('resolveHourZhi 23:00', resolveHourZhi('23:00'), 0)
check('resolveHourZhi 空', String(resolveHourZhi('')), 'null')

// ── 排盘主入口 ───────────────────────────────────────────────────────────
console.log('【排盘主入口校验】')
const bazi = calculateBazi({ birthday: '1995-06-15', hour: '午时', gender: '男', name: '张三' })
check('四柱文本', bazi.text, '年柱乙亥 月柱壬午 日柱丁丑 时柱丙午（1995年6月15日 午时）')
check('日主', bazi.dayMaster, '丁')
check('日主五行', bazi.dayMasterWuxing, '火')
check('生肖', bazi.zodiac, '猪')
check('公历', bazi.solarDate, '1995年6月15日')
check('无生日返回 null', String(calculateBazi({ birthday: '' })), 'null')
check('无生日不返回 null(无效档案)', String(calculateBazi(null)), 'null')

const noHour = calculateBazi({ birthday: '1995-06-15' })
check('缺时辰时柱占位', noHour.hour, '—')
check('缺时辰年柱', noHour.year, '乙亥')

// ── 节气交节时刻边界（天文算法实算，精确到分钟）─────────────────────────
// 节气时刻来自权威历书（香港天文台 / 紫金山天文台 公布），本实现误差 < 10 分钟。
// 用例：同一天在交节前后，年柱 / 月柱必须正确分界。
console.log('【节气交节边界校验】')
// 2024 立春 2/4 16:27 → 16:21 之前属癸卯年，16:21 之后属甲辰年
{
  const before = yearPillar(2024, 2, 4, 10)
  const after = yearPillar(2024, 2, 4, 20)
  check('2024-02-04 10时 年柱（立春前）', before.gan + before.zhi, '癸卯')
  check('2024-02-04 20时 年柱（立春后）', after.gan + after.zhi, '甲辰')
  // 月柱同步换月
  const mpBefore = monthPillar(2024, 2, 4, before.index % 10, 10)
  const mpAfter = monthPillar(2024, 2, 4, after.index % 10, 20)
  check('2024-02-04 10时 月柱（立春前）', mpBefore.gan + mpBefore.zhi, '乙丑')
  check('2024-02-04 20时 月柱（立春后）', mpAfter.gan + mpAfter.zhi, '丙寅')
}
// 1995 芒种 6/6 11:42 → 6/5 全天属巳月，6/6 中午后属午月
{
  const before = monthPillar(1995, 6, 5, 1, 12)
  const after = monthPillar(1995, 6, 6, 1, 20)
  check('1995-06-05 月柱（芒种前）', before.gan + before.zhi, '辛巳')
  check('1995-06-06 20时 月柱（芒种后）', after.gan + after.zhi, '壬午')
}
// 2000 惊蛰 3/5 14:43 → 当天中午仍属寅月，傍晚转卯月
{
  const yp2000 = yearPillar(2000, 3, 5, 12)
  const before = monthPillar(2000, 3, 5, yp2000.index % 10, 12)
  const after = monthPillar(2000, 3, 5, yp2000.index % 10, 20)
  check('2000-03-05 12时 月柱（惊蛰前）', before.gan + before.zhi, '戊寅')
  check('2000-03-05 20时 月柱（惊蛰后）', after.gan + after.zhi, '己卯')
}

// ── 子时换日（23 点后出生，日柱进位到次日）───────────────────────────────
console.log('【子时换日校验】')
{
  const lateZi = calculateBazi({ birthday: '1995-06-15', hour: '23:00' })
  const earlyZi = calculateBazi({ birthday: '1995-06-15', hour: '00:30' })
  // 1995-06-15 为丁丑日，06-16 为戊寅日
  check('23:00 日柱进位', lateZi.day, '戊寅')
  check('00:30 日柱不进位', earlyZi.day, '丁丑')
  // 时柱：丁壬日庚子起（丁丑日）；戊癸日壬子起（戊寅日）
  check('23:00 时柱为子时', lateZi.hour, '壬子')
  check('00:30 时柱为子时', earlyZi.hour, '庚子')
}

console.log('')
console.log(`结果：${passed} 通过，${failed} 失败`)
if (failed > 0) process.exit(1)
