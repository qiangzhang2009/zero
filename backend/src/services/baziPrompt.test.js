/**
 * Prompt 注入验证测试
 *
 * 验证核心 bug 修复：八字四柱是否被正确注入到 AI 的 system prompt。
 *
 * 背景：此前前端 profile.bazi 长期是空字符串，后端把 profile.bazi.year/month/day
 * 当成干支拼成「八字: 1995年6月15日」这样的公历日期塞进 prompt，
 * AI 拿不到任何命盘信息。现在改为由后端 calculateBazi 权威排盘后注入。
 *
 * 运行：node backend/src/services/baziPrompt.test.js
 */
import { buildProfilePrompt } from './prompt-builder.js'

let passed = 0
let failed = 0

function check(name, actual, expected) {
  if (actual === expected) {
    passed++
  } else {
    failed++
    console.log(`  ❌ ${name}: 实际 ${JSON.stringify(actual)}，期望 ${JSON.stringify(expected)}`)
  }
}

function checkContains(name, haystack, needle) {
  if (typeof haystack === 'string' && haystack.includes(needle)) {
    passed++
  } else {
    failed++
    console.log(`  ❌ ${name}: 未包含 ${JSON.stringify(needle)}`)
    console.log(`     实际内容: ${JSON.stringify(String(haystack).slice(0, 600))}`)
  }
}

function checkNotContains(name, haystack, needle) {
  if (typeof haystack === 'string' && !haystack.includes(needle)) {
    passed++
  } else {
    failed++
    console.log(`  ❌ ${name}: 不应包含 ${JSON.stringify(needle)}，但包含了`)
  }
}

console.log('【档案 Prompt 注入校验】')

// 1. 有完整档案 → 应包含四柱干支、日主、五行分布
{
  const prompt = buildProfilePrompt({
    name: '张三',
    birthday: '1995-06-15',
    gender: '男',
    hour: '午时'
  })
  checkContains('包含年柱乙亥', prompt, '乙亥')
  checkContains('包含月柱壬午', prompt, '壬午')
  checkContains('包含日柱丁丑', prompt, '丁丑')
  checkContains('包含时柱丙午', prompt, '丙午')
  checkContains('包含日主丁', prompt, '日主: 丁')
  checkContains('包含日主五行火', prompt, '（火）')
  checkContains('包含生肖猪', prompt, '猪')
  checkContains('包含五行分布', prompt, '五行分布:')
  checkContains('包含出生日期', prompt, '1995-06-15')
  checkContains('包含出生时辰', prompt, '午时')
  // 关键：不应再出现把公历日期当作八字的错误格式
  checkNotContains('不含错误格式「1995年6月15日」', prompt, '1995年6月15日')
  checkContains('声明以系统排盘为准', prompt, '请以此为准')
}

// 2. 缺时辰 → 时柱应留空且明确说明不推算
{
  const prompt = buildProfilePrompt({
    name: '李四',
    birthday: '1995-06-15',
    gender: '女',
    hour: ''
  })
  checkContains('时柱标注未知', prompt, '（时辰未知，不推算）')
  checkContains('提示未提供时辰', prompt, '用户未提供出生时辰')
  checkNotContains('不出现时柱干支', prompt, '时柱: 丙午')
}

// 3. 无档案 → 应给出引导创建档案的话术
{
  const prompt = buildProfilePrompt(null)
  checkContains('提示档案状态', prompt, '尚未建立个人档案')
  checkContains('引导提供出生信息', prompt, '出生年月日时')
  checkContains('提到档案功能', prompt, '档案')
  checkNotContains('不注入八字', prompt, '八字命盘')
}

// 4. 只有姓名无生日 → 不应崩溃，也不应编造命盘
{
  const prompt = buildProfilePrompt({ name: '王五' })
  checkContains('保留姓名', prompt, '姓名: 王五')
  checkNotContains('不编造八字', prompt, '八字命盘')
}

// 5. 生日格式非法 → 应提示无法解析
{
  const prompt = buildProfilePrompt({
    name: '赵六',
    birthday: '不是日期'
  })
  checkContains('提示格式无法解析', prompt, '格式无法解析')
}

// 6. 节气边界：1995-06-05 仍属巳月，06-06 属午月（芒种 11:42 交节）
{
  const before = buildProfilePrompt({
    name: '边界', birthday: '1995-06-05', hour: '午时'
  })
  const after = buildProfilePrompt({
    name: '边界', birthday: '1995-06-06', hour: '午时'
  })
  checkContains('06-05 月柱辛巳', before, '辛巳')
  checkContains('06-06 月柱壬午', after, '壬午')
  checkNotContains('06-05 不含壬午', before, '月柱: 壬午')
}

// 7. 只写「子时」→ 应提示早/晚子时不确定性，且不做日柱进位
{
  const prompt = buildProfilePrompt({
    name: '子时', birthday: '1995-06-15', hour: '子时'
  })
  checkContains('提示子时跨日不确定性', prompt, '无法区分早子时')
  checkContains('给出时柱（丁丑日→庚子）', prompt, '时柱: 庚子')
  checkContains('子时不进位，日柱为丁丑', prompt, '日柱: 丁丑')
}

// 8. 明确 23:30 → 晚子时，日柱进位，无不确定性提示
{
  const prompt = buildProfilePrompt({
    name: '晚子', birthday: '1995-06-15', hour: '23:30'
  })
  checkContains('晚子时进位日柱', prompt, '戊寅')
  checkNotContains('晚子时无不确定性提示', prompt, '无法区分早子时')
}

console.log('')
console.log(`结果：${passed} 通过，${failed} 失败`)
if (failed > 0) process.exit(1)
