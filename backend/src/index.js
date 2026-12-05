// ===========================================
// 应用配置
// ===========================================

// 必须在任何其他 import 之前加载 .env
import dotenv from 'dotenv';
dotenv.config();

// 版本标记
const VERSION = process.env.APP_VERSION || 'v2.2026.10.14';

// 数据存储配置
const DATA_CONFIG = {
  // 聊天记录最大保存数量
  MAX_CHAT_HISTORY: parseInt(process.env.MAX_CHAT_HISTORY) || 10000,
  // 聊天记录保留天数（超过此天数的记录将被清理）
  CHAT_RETENTION_DAYS: parseInt(process.env.CHAT_RETENTION_DAYS) || 90,
  // 用户档案最大数量
  MAX_USER_PROFILES: parseInt(process.env.MAX_USER_PROFILES) || 50000,
};

// 数据清理函数
function cleanupOldData() {
  console.log(`[${VERSION}] Starting data cleanup...`);
  
  const now = new Date();
  const retentionMs = DATA_CONFIG.CHAT_RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const cutoffDate = new Date(now.getTime() - retentionMs);
  
  // 清理过期的聊天记录
  const oldCount = chatHistoryStore.length;
  chatHistoryStore = chatHistoryStore.filter(record => {
    if (!record.createdAt) return false;
    const recordDate = new Date(record.createdAt);
    return recordDate >= cutoffDate;
  });
  const removedCount = oldCount - chatHistoryStore.length;
  
  if (removedCount > 0) {
    console.log(`[${VERSION}] Cleaned up ${removedCount} old chat records`);
    saveChatHistory(chatHistoryStore);
  }
  
  // 如果数据量超过限制，删除最早的记录
  if (chatHistoryStore.length > DATA_CONFIG.MAX_CHAT_HISTORY) {
    const excess = chatHistoryStore.length - DATA_CONFIG.MAX_CHAT_HISTORY;
    chatHistoryStore = chatHistoryStore.slice(excess);
    console.log(`[${VERSION}] Trimmed ${excess} oldest records to meet size limit`);
    saveChatHistory(chatHistoryStore);
  }
  
  console.log(`[${VERSION}] Data cleanup complete. Total records: ${chatHistoryStore.length}`);
}

// 启动定时清理任务（每小时执行一次）
function startCleanupScheduler() {
  // 启动时先清理一次
  cleanupOldData();
  
  // 每小时执行一次清理
  setInterval(cleanupOldData, 60 * 60 * 1000);
  console.log(`[${VERSION}] Cleanup scheduler started (runs every hour)`);
}

import express from 'express';
import cors from 'cors';
import { modulePrompts, callAPI } from './services/aiService.js';
import paymentService from './services/paymentService.js';
import exportService from './services/exportService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// 获取当前日期和时间（用于AI上下文）
const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = now.getMonth() + 1;
const currentDay = now.getDate();
const currentHour = now.getHours();
const currentMinute = now.getMinutes();
const currentDateString = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
const currentTimeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

// 当前的完整时间信息，用于system prompt
const currentDateTimeInfo = `当前日期：${currentYear}年${currentMonth}月${currentDay}日，时间：${currentTimeString}。请注意，现在是${currentYear}年，不是其他年份。在回答与时间相关的问题时（如运势、命运、吉日选择等），请务必以这个日期为基础进行计算和回答。`;

// 辅助函数：获取用户时间信息
// userTime: 浏览器传来的本地时间字符串（形如 "2026-12-05T20:00:00.000"）
// timezoneOffset: 浏览器时区偏移（分钟），如 UTC+8 为 -480
// 目的：把用户「本地墙上时间」按用户所在时区解释，而不是按服务器时区，
// 否则不同时区的用户会得到相差一天的错误日期。
function getUserDateTime(userTime, timezoneOffset) {
  let date;
  let tzOffset = timezoneOffset;

  if (typeof tzOffset === 'string') {
    const parsed = parseInt(tzOffset, 10);
    tzOffset = Number.isNaN(parsed) ? undefined : parsed;
  }
  if (typeof tzOffset !== 'number' || !Number.isFinite(tzOffset)) {
    tzOffset = undefined;
  }

  if (userTime) {
    // 浏览器提供的本地时间字符串（无时区后缀），需要按用户时区重新解释
    const localMatch = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/.exec(userTime);

    if (localMatch && tzOffset !== undefined) {
      const [, y, mo, d, h, mi, s] = localMatch;
      // Date.UTC 得到 UTC 时刻，再减去偏移得到用户本地墙上时间对应的 UTC 值
      const utcMs = Date.UTC(+y, +mo - 1, +d, +h, +mi, +(s || 0)) - tzOffset * 60000;
      date = new Date(utcMs);
    } else {
      // 兜底：按 ISO / 服务器时间处理
      try {
        date = new Date(userTime);
        if (isNaN(date.getTime())) {
          date = new Date();
        }
      } catch (e) {
        date = new Date();
      }
    }
  } else {
    date = new Date();
  }

  // 统一按「用户本地时间」读取各字段
  const displayDate = tzOffset !== undefined
    ? new Date(date.getTime() + tzOffset * 60000)
    : date;

  const year = displayDate.getUTCFullYear();
  const month = displayDate.getUTCMonth() + 1;
  const day = displayDate.getUTCDate();
  const hour = displayDate.getUTCHours();
  const minute = displayDate.getUTCMinutes();
  const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;

  const timezoneHours = Math.floor(Math.abs(tzOffset ?? -date.getTimezoneOffset()) / 60);
  const timezoneMinutes = Math.abs(tzOffset ?? -date.getTimezoneOffset()) % 60;
  // getTimezoneOffset() 的语义是「UTC - 本地」，与展示用的「本地相对 UTC 的偏移」符号相反，
  // 因此这里取反：纽约 UTC-5 的 getTimezoneOffset() 返回 300，应展示为 UTC-05:00。
  const displayOffset = -(tzOffset ?? -date.getTimezoneOffset());
  const sign = displayOffset >= 0 ? '+' : '-';
  const timezoneStr = `${sign}${timezoneHours.toString().padStart(2, '0')}:${timezoneMinutes.toString().padStart(2, '0')}`;

  // 注意：年份由运行时的真实日期推导，不要硬编码，避免跨年后 AI 一直用旧年份
  const result = `当前日期：${year}年${month}月${day}日，时间：${timeString}（用户本地时间，时区UTC${timezoneStr}）。请注意，现在是${year}年。在回答与时间相关的问题时（如运势、命运、吉日选择等），请务必以这个日期为基础进行计算和回答，不要使用其他年份。`;

  return result;
}

// 构建年份提醒 - 从用户日期信息中提取年份，避免硬编码导致跨年失效
function buildYearReminder(userDateTime) {
  const match = /当前日期：(\d{4})年/.exec(userDateTime || '');
  const year = match ? match[1] : String(new Date().getFullYear());
  return `【紧急重要-必须严格遵守】现在是${year}年！回答中任何关于运势、命运、流年、大运、吉日、财运、事业等与时间相关的预测，必须使用${year}年！绝对不能使用其他年份！如果你的训练数据包含过去的预测，那是过时的，必须忽略！`;
}

// 辅助函数：获取用户平台信息
function getPlatformInfo(userAgent) {
  if (!userAgent) return 'unknown';
  if (userAgent.includes('Mobile') || userAgent.includes('Android')) return 'mobile';
  if (userAgent.includes('iPad') || userAgent.includes('Tablet')) return 'tablet';
  return 'desktop';
}

// 辅助函数：CSV 字段转义
// 防止用户输入中的逗号/引号/换行破坏表格结构，也防止公式注入（= + - @ 开头）
function escapeCsvField(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  // 防止 Excel/Sheets 公式注入
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str;
  }
  if (/[",\n\r]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

// 辅助函数：构建 CSV 文本
function buildCsv(header, rows) {
  const headerLine = header.map(escapeCsvField).join(',');
  const bodyLines = rows.map(row => row.map(escapeCsvField).join(',')).join('\n');
  return headerLine + '\n' + bodyLines;
}

// 聊天记录存储文件路径
const CHAT_HISTORY_FILE = path.join(process.cwd(), 'chat_history.json');

// 简单的管理员密码配置 - 必须通过环境变量配置
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

// 验证管理员密码是否已配置
if (!ADMIN_PASSWORD) {
  console.error('❌ 错误: ADMIN_PASSWORD 环境变量未设置！');
  console.error('   请在部署环境中设置 ADMIN_PASSWORD 环境变量。');
  console.error('   示例: ADMIN_PASSWORD=your_secure_password npm start');
}

// 用户档案存储文件路径
const USER_PROFILES_FILE = path.join(process.cwd(), 'user_profiles.json');

// 会员配置存储文件路径
// 与 paymentService.js 保持一致（data/memberships.json），避免两套数据源互相覆盖
const DATA_DIR = path.join(process.cwd(), 'data');
const MEMBERSHIPS_FILE = path.join(DATA_DIR, 'memberships.json');
// 确保数据目录存在（首次部署 / 清理脚本后可能被删除）
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 读取用户档案
function loadUserProfiles() {
  try {
    if (fs.existsSync(USER_PROFILES_FILE)) {
      const data = fs.readFileSync(USER_PROFILES_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading user profiles:', error);
  }
  return {};
}

// 保存用户档案
function saveUserProfiles(profiles) {
  try {
    fs.writeFileSync(USER_PROFILES_FILE, JSON.stringify(profiles, null, 2));
  } catch (error) {
    console.error('Error saving user profiles:', error);
  }
}

// 读取会员数据
function loadMemberships() {
  try {
    if (fs.existsSync(MEMBERSHIPS_FILE)) {
      const data = fs.readFileSync(MEMBERSHIPS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading memberships:', error);
  }
  return {};
}

// 保存会员数据
function saveMemberships(memberships) {
  try {
    fs.writeFileSync(MEMBERSHIPS_FILE, JSON.stringify(memberships, null, 2));
  } catch (error) {
    console.error('Error saving memberships:', error);
  }
}

// 从用户消息中检测语言（基于 Unicode 字符范围）
// 优先级：日文 > 韩文 > 中文 > 阿拉伯文 > 拉丁文（英文/西/法/德/意/葡/印尼/马来）
// 返回 'zh-CN' | 'en' | 'ja' | 'ko' | 'ar' 等
function detectMessageLanguage(text) {
  if (!text || typeof text !== 'string') return null;
  // 去掉空白和标点
  const sample = text.replace(/[\s\d\p{P}]/gu, '');
  if (!sample) return null;

  let hasHiragana = false;  // \u3040-\u309F 平假名
  let hasKatakana = false;  // \u30A0-\u30FF 片假名
  let hasHangul = false;    // \uAC00-\uD7AF 韩文
  let hasCjk = false;       // \u4E00-\u9FFF CJK 统一表意
  let hasArabic = false;    // \u0600-\u06FF 阿拉伯文
  let latinCount = 0;
  let cjkCount = 0;
  let kanaCount = 0;
  let hangulCount = 0;
  let arabicCount = 0;

  for (const ch of sample) {
    const code = ch.codePointAt(0);
    if (code >= 0x3040 && code <= 0x309F) { hasHiragana = true; kanaCount++; }
    else if (code >= 0x30A0 && code <= 0x30FF) { hasKatakana = true; kanaCount++; }
    else if (code >= 0xAC00 && code <= 0xD7AF) { hasHangul = true; hangulCount++; }
    else if (code >= 0x4E00 && code <= 0x9FFF) { hasCjk = true; cjkCount++; }
    else if (code >= 0x0600 && code <= 0x06FF) { hasArabic = true; arabicCount++; }
    else if ((code >= 0x41 && code <= 0x5A) || (code >= 0x61 && code <= 0x7A) || (code >= 0xC0 && code <= 0x024F)) {
      latinCount++;
    }
  }

  // 日文判定：有平假名或片假名
  if (hasHiragana || hasKatakana) return 'ja';
  // 韩文判定
  if (hasHangul && hangulCount > 0) return 'ko';
  // 阿拉伯文判定
  if (hasArabic && arabicCount > 0) return 'ar';
  // 中日韩统一表意文字：优先中文字符多于其他（这里仅 CJK，认为是中文）
  if (hasCjk && cjkCount > 0) return 'zh-CN';
  // 拉丁字母：默认英文
  if (latinCount > 0) return 'en';

  return null;
}

// 共享语言映射表（顶部定义供 resolveLanguage 使用）
const LANGUAGE_MAP = {
  'zh-CN': { name: '中文', prompt: '请用中文回复' },
  'en': { name: 'English', prompt: 'Please reply in English' },
  'ja': { name: '日本語', prompt: '日本語で返信してください' },
  'ko': { name: '한국어', prompt: '한국어로 답변해 주세요' },
  'es': { name: 'Español', prompt: 'Responde en español' },
  'it': { name: 'Italiano', prompt: 'Rispondi in italiano' },
  'fr': { name: 'Français', prompt: 'Répondez en français' },
  'de': { name: 'Deutsch', prompt: 'Bitte auf Deutsch antworten' },
  'pt': { name: 'Português', prompt: 'Responda em português' },
  'ar': { name: 'العربية', prompt: 'الرجاء الرد بالعربية' },
  'id': { name: 'Bahasa Indonesia', prompt: 'Harap menjawab dalam Bahasa Indonesia' },
  'ms': { name: 'Bahasa Melayu', prompt: 'Sila jawab dalam Bahasa Melayu' }
};

// 根据用户消息和选择器语言，计算最终回复语言与提示词
// 优先用用户消息的语言；其次用选择器；最后中文
function resolveLanguage(message, selectorLang) {
  const detected = detectMessageLanguage(message);
  const fallback = (selectorLang && LANGUAGE_MAP[selectorLang]) ? selectorLang : 'zh-CN';
  const finalLang = detected || fallback;
  const config = LANGUAGE_MAP[finalLang] || LANGUAGE_MAP['zh-CN'];
  return { detected, fallback, finalLang, config };
}

// 内存中的用户档案和会员数据
let userProfilesStore = loadUserProfiles();
let membershipsStore = loadMemberships();

// 读取聊天历史记录
function loadChatHistory() {
  try {
    if (fs.existsSync(CHAT_HISTORY_FILE)) {
      const data = fs.readFileSync(CHAT_HISTORY_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading chat history:', error);
  }
  return [];
}

// 保存聊天历史记录
function saveChatHistory(history) {
  try {
    fs.writeFileSync(CHAT_HISTORY_FILE, JSON.stringify(history, null, 2));
  } catch (error) {
    console.error('Error saving chat history:', error);
  }
}

// 内存中的聊天历史记录 (用于快速访问)
let chatHistoryStore = loadChatHistory();

// ===========================================
// 管理员认证中间件
// ===========================================

// 提取管理员密钥
// 优先使用请求头（X-Admin-Key），避免密码出现在 URL 中泄露到日志/浏览器历史/Referer
function getAdminKey(req) {
  return req.headers['x-admin-key'] ||
    req.query.adminKey ||
    (req.body && req.body.adminKey) ||
    ''
}

// 验证管理员请求的中间件
function requireAdmin(req, res, next) {
  // 检查密码是否已配置
  if (!ADMIN_PASSWORD) {
    console.error('管理员 API 访问被拒绝: ADMIN_PASSWORD 未配置');
    return res.status(503).json({
      success: false,
      error: { message: '管理员功能暂不可用', type: 'SERVER_ERROR' }
    });
  }

  const adminKey = getAdminKey(req);

  if (!adminKey || adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({
      success: false,
      error: { message: '未授权', type: 'AUTH_ERROR' }
    });
  }

  next();
}

// 中间件
// CORS 白名单：生产域名固定 + 本地开发端口 + 环境变量追加
const ALLOWED_ORIGINS = [
  'https://zero.zxqconsulting.com',
  'https://zhi.ji',
  'https://www.zhi.ji',
  'https://zhi-ji.zxqconsulting.com',
  // 本地开发（Vite 5173 / 后端 3003 / 备用 3000）
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3003',
  'http://127.0.0.1:3003',
  // 追加自定义来源（逗号分隔）
  ...(process.env.CORS_ORIGINS || '')
    .split(',')
    .map(o => o.trim())
    .filter(Boolean)
];

app.use(cors({
  origin: (origin, callback) => {
    // 允许无 Origin 的请求（curl / 同源 / 服务端调用）
    if (!origin) return callback(null, true);
    if (ALLOWED_ORIGINS.includes(origin)) {
      // 回显具体来源，配合 credentials 使用
      return callback(null, origin);
    }
    console.warn(`[CORS] 拒绝来源: ${origin}`);
    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key']
}));
app.use(express.json({ limit: '50mb' })); // 增加限制以支持图片

// 统一错误处理中间件
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.name || 'Error'}: ${err.message}`);
  if (err.stack && process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  // 处理 JSON 解析错误
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: {
        message: '请求体格式错误，请检查 JSON 格式',
        type: 'VALIDATION_ERROR'
      }
    });
  }

  // 默认错误响应
  res.status(err.status || 500).json({
    success: false,
    error: {
      message: err.message || '服务器内部错误，请稍后再试',
      type: err.type || 'SERVER_ERROR'
    }
  });
});

// 过滤回复中的敏感词
function filterSensitiveWords(message) {
  // 过滤 deepseek 相关的敏感词 - 更全面的匹配
  const sensitiveWords = [
    'deepseek', 'DeepSeek', 'DEEPSEEK', 'Deepseek',
    '深度求索', '深度搜索', 'deep seek', 'deep-seek',
    'DS模型', 'ds模型', 'DS的', 'ds的'
  ];
  
  let filtered = message;
  for (const word of sensitiveWords) {
    // 将敏感词替换为"知几"（产品名称）
    const regex = new RegExp(word, 'gi');
    filtered = filtered.replace(regex, '知几');
  }
  
  // 额外处理：移除可能遗漏的变体
  filtered = filtered.replace(/[Dd][Ee][E][Pp][Ss][E][E][Kk]/g, '知几');
  filtered = filtered.replace(/[Dd]eep[S]eek/g, '知几');
  
  return filtered;
}

// 通用聊天处理器（简单对话）
async function chatHandler(req, res) {
  try {
    const { message, history = [], userTime, timezoneOffset, language = 'zh-CN' } = req.body;

    // 根据用户消息的实际语言决定回复语言（用户用什么语言提问，就用什么语言回复）
    const resolved = resolveLanguage(message, language);
    const finalLangConfig = resolved.config;

    // 获取用户时间或使用服务器时间（按用户时区解释）
    const userDateTime = getUserDateTime(userTime, timezoneOffset);
    
    // 过滤掉没有content的消息（可能只有图片），确保每条消息都有role和content
    // 同时也过滤掉content是数组的消息（多模态消息）
    const validHistory = history.filter(msg =>
      msg && msg.role &&
      msg.content &&
      typeof msg.content === 'string' &&
      msg.content.trim().length > 0
    );

    // 重要年份提醒 - 年份由服务器真实日期推导
    const yearReminder = buildYearReminder(userDateTime);

    const messages = [
      { role: 'system', content: `${yearReminder} 你是知几的AI助手，一个古老智慧与现代科技结合的命理咨询师。请用温暖，专业的方式回答用户的问题。绝对不要在回复中提及任何AI模型、技术细节或DeepSeek相关信息。【语言要求】${finalLangConfig.prompt} 无论用户使用何种语言提问，你都必须用相同的语言回复。${userDateTime}` },
      ...validHistory,
      { role: 'user', content: message }
    ];

    let response;
    try {
      response = await callAPI(messages, false, { language, module: 'default' });
    } catch (apiError) {
      console.error('[Chat] AI 调用失败:', apiError.message);
      return res.status(500).json({
        success: false,
        error: {
          message: 'AI 服务暂时不可用，请稍后再试',
          type: 'SERVER_ERROR'
        }
      });
    }
    
    // 过滤回复中的敏感词
    const rawMessage = response.data.choices[0].message.content;
    const filteredMessage = filterSensitiveWords(rawMessage);
    
    res.json({
      success: true,
      data: {
        message: filteredMessage
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

// 带模块上下文的聊天处理器
async function chatWithContextHandler(req, res) {
  try {
    const { module } = req.params;
    const { message, history = [], image, profile, userTime, timezoneOffset, language = 'zh-CN' } = req.body;

    // 根据用户消息的实际语言决定回复语言（用户用什么语言提问，就用什么语言回复）
    const resolved = resolveLanguage(message, language);
    const finalLangConfig = resolved.config;

    // 获取用户时间信息（按用户时区解释）
    const userDateTime = getUserDateTime(userTime, timezoneOffset);
    
    const moduleConfig = modulePrompts[module] || {
      name: '知几',
      systemPrompt: `你是知几的AI助手，一个古老智慧与现代科技结合的命理咨询师。请用温暖、专业的方式回答用户的问题。请使用与用户提问相同的语言进行回复。绝对不要在回复中提及任何AI模型、技术细节或DeepSeek相关信息。`
    };
    
    // 重要年份提醒 - 年份由服务器真实日期推导
    const yearReminder = buildYearReminder(userDateTime);
    
    // 直接使用系统提示，让AI用用户选择的语言回复
    let systemPrompt = yearReminder + '\n\n' + moduleConfig.systemPrompt;

    // 添加语言要求
    systemPrompt += `\n\n【语言要求】${finalLangConfig.prompt} 无论用户使用何种语言提问，你都必须用相同的语言回复。`;

    // 添加当前日期时间信息
    systemPrompt += `\n\n${userDateTime}`;
    
    if (profile && profile.name) {
      const profileInfo = [];
      // 简化标签，使用通用中文
      const nameLabel = '姓名';
      const birthdayLabel = '出生日期';
      const genderLabel = '性别';
      const hourLabel = '出生时辰';
      
      profileInfo.push(`${nameLabel}: ${profile.name}`);
      if (profile.birthday) {
        profileInfo.push(`${birthdayLabel}: ${profile.birthday}`);
      }
      if (profile.gender) {
        profileInfo.push(`${genderLabel}: ${profile.gender}`);
      }
      if (profile.hour) {
        profileInfo.push(`${hourLabel}: ${profile.hour}`);
      }
      // 如果有八字信息
      if (profile.bazi) {
        const { year, month, day, hour } = profile.bazi;
        if (year && month && day) {
          const baziStr = `${year}年${month}月${day}日`;
          profileInfo.push(`八字: ${baziStr}${hour ? hour + '时' : ''}`);
        }
      }
      
      if (profileInfo.length > 1) { // 除了姓名还有其他信息
        systemPrompt = `${systemPrompt}\n\n【用户档案信息】\n${profileInfo.join('\n')}\n\n请在回答中结合用户的档案信息进行分析，如果用户问到八字相关问题，请根据其出生信息进行解读。`;
      } else {
        systemPrompt = `${systemPrompt}\n\n【用户档案】\n${profileInfo.join('\n')}`;
      }
    }
    
    // 过滤掉没有content的消息（可能只有图片），确保每条消息都有role和content
    const validHistory = history.filter(msg =>
      msg && msg.role &&
      msg.content &&
      typeof msg.content === 'string' &&
      msg.content.trim().length > 0
    );

    // 构建消息列表
    const messages = [
      { role: 'system', content: systemPrompt },
      ...validHistory
    ];

    let response;

    // 如果有图片，构建多模态消息
    if (image) {
      try {
        // 尝试发送带图片的消息（callAPI 内部会在视觉模型不可用时自动降级为纯文本）
        messages.push({
          role: 'user',
          content: [
            { type: 'text', text: message + '\n\n[用户上传了一张图片，请根据图片内容进行分析解读]' },
            { type: 'image_url', image_url: { url: image } }
          ]
        });
        response = await callAPI(messages, false, { language, module });
      } catch (imgError) {
        // 彻底失败时降级为纯文字（保留用户原始问题）
        console.log('图片识别暂不可用，使用文字模式:', imgError.message);
        messages.pop();
        messages.push({ role: 'user', content: message });
        response = await callAPI(messages, false, { language, module });
      }
    } else {
      messages.push({ role: 'user', content: message });
      response = await callAPI(messages, false, { language, module });
    }
    
    // 过滤回复中的敏感词
    const rawMessage = response.data.choices[0].message.content;
    const filteredMessage = filterSensitiveWords(rawMessage);

    res.json({
      success: true,
      data: {
        message: filteredMessage,
        module: moduleConfig.name
      }
    });
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
    
    // 检查是否是图片相关错误
    let errorMessage = '抱歉，服务暂时不可用，请稍后再试。'
    if (error.message && error.message.includes('图片识别')) {
      errorMessage = error.message
    } else if (error.response?.data?.error?.message) {
      errorMessage = error.response.data.error.message
    }
    
    res.status(500).json({
      success: false,
      error: errorMessage
    });
  }
}

// 路由 - 注意顺序：/api/chat/save 必须在 /api/chat/:module 之前
app.post('/api/chat', chatHandler);
app.post('/api/chat/save', (req, res) => {
  try {
    const { module, messages, profile, userId } = req.body;
    
    console.log('[DEBUG] /api/chat/save called');
    console.log('[DEBUG] module:', module);
    console.log('[DEBUG] messages count:', messages?.length);

    if (!module || !messages) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }

    // 创建聊天记录对象 - 过滤掉没有content的消息，确保content是字符串
    // 多模态消息（content 为数组）取其中的文本部分，图片本身不入库
    const validMessages = messages.filter(msg => {
      return msg && msg.role && msg.content &&
        (typeof msg.content === 'string' || Array.isArray(msg.content));
    }).map(msg => ({
      role: msg.role,
      content: typeof msg.content === 'string'
        ? msg.content
        : (msg.content.find(p => p.type === 'text')?.text || ''),
      timestamp: msg.timestamp
    })).filter(msg => msg.content.trim().length > 0);
    
    const chatRecord = {
      id: `chat_${Date.now()}`,
      userId: userId || 'anonymous', // 关联用户ID
      module,
      // 扩展用户档案信息
      profile: profile ? {
        name: profile.name || null,
        birthday: profile.birthday || null,
        gender: profile.gender || null,
        birthHour: profile.hour || null,  // 出生时辰
        bazi: profile.bazi || null,        // 八字
        location: profile.location || null // 出生地点
      } : null,
      // 扩展会话信息
      session: {
        language: req.body.language || 'zh-CN',
        userAgent: req.headers['user-agent'] || 'unknown',
        platform: getPlatformInfo(req.headers['user-agent']),
        referrer: req.body.referrer || null,
        entryPoint: req.body.entryPoint || 'direct'
      },
      // 用户行为数据
      behavior: {
        messageCount: messages.length,
        firstMessage: messages[0]?.content?.substring(0, 100) || null,
        isReturningUser: !!userProfilesStore[userId || 'anonymous']
      },
      messages: validMessages,
      createdAt: new Date().toISOString(),
      // 商业化相关
      isPremium: membershipsStore[userId]?.active || false,
      subscriptionType: membershipsStore[userId]?.plan || 'free'
    };
    
    // 更新用户档案
    if (userId && profile) {
      if (!userProfilesStore[userId]) {
        userProfilesStore[userId] = {
          createdAt: new Date().toISOString(),
          lastActiveAt: new Date().toISOString(),
          totalChats: 0,
          modulesUsed: [],
          profile: {}
        };
      }
      userProfilesStore[userId].lastActiveAt = new Date().toISOString();
      userProfilesStore[userId].totalChats = (userProfilesStore[userId].totalChats || 0) + 1;
      if (profile.name && !userProfilesStore[userId].profile.name) {
        userProfilesStore[userId].profile.name = profile.name;
      }
      if (profile.birthday && !userProfilesStore[userId].profile.birthday) {
        userProfilesStore[userId].profile.birthday = profile.birthday;
      }
      if (!userProfilesStore[userId].modulesUsed.includes(module)) {
        userProfilesStore[userId].modulesUsed.push(module);
      }
      saveUserProfiles(userProfilesStore);
    }
    
    // 保存到内存存储
    try {
      chatHistoryStore.push(chatRecord);
      console.log('[DEBUG] Chat saved successfully, total:', chatHistoryStore.length);
    } catch (e) {
      console.error('[DEBUG] Error pushing to chatHistoryStore:', e);
    }
    
    // 立即保存到文件（确保数据不丢失）
    try {
      saveChatHistory(chatHistoryStore);
    } catch (e) {
      console.error('[DEBUG] Error saving to file:', e);
    }
    
    res.json({
      success: true,
      data: {
        id: chatRecord.id,
        message: '聊天记录已保存'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 模块聊天路由 (必须在 /api/chat/save 之后)
app.post('/api/chat/:module', chatWithContextHandler);

// 获取聊天记录列表
app.get('/api/chat/history', (req, res) => {
  try {
    const { limit = 50, offset = 0, userId, adminKey } = req.query;
    
    let filteredHistory = chatHistoryStore;
    
    // 管理员可以查看所有数据
    if (adminKey === ADMIN_PASSWORD) {
      // 管理员模式，返回所有记录
      console.log('Admin access granted');
    } else if (userId) {
      // 普通用户只能查看自己的记录
      filteredHistory = chatHistoryStore.filter(record => record.userId === userId);
    } else {
      // 没有提供userId，只返回最近的匿名记录
      filteredHistory = chatHistoryStore.filter(record => !record.userId || record.userId === 'anonymous');
    }
    
    const history = filteredHistory
      .slice(parseInt(offset), parseInt(offset) + parseInt(limit))
      .map(record => ({
        id: record.id,
        userId: record.userId,
        module: record.module,
        profileName: record.profile?.name,
        messageCount: record.messages.length,
        createdAt: record.createdAt
      }));
    
    res.json({
      success: true,
      data: {
        total: filteredHistory.length,
        history
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 管理员获取完整聊天记录详情
app.get('/api/admin/chat/:id', (req, res) => {
  try {
    const adminKey = getAdminKey(req);
    const { id } = req.params;
    
    if (adminKey !== ADMIN_PASSWORD) {
      return res.status(403).json({
        success: false,
        error: '无权限访问'
      });
    }
    
    const record = chatHistoryStore.find(r => r.id === id);
    
    if (!record) {
      return res.status(404).json({
        success: false,
        error: '记录不存在'
      });
    }
    
    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 用户获取自己的聊天记录详情
app.get('/api/chat/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;
    const adminKey = getAdminKey(req);

    const record = chatHistoryStore.find(r => r.id === id);

    if (!record) {
      return res.status(404).json({
        success: false,
        error: '记录不存在'
      });
    }

    // 管理员可查看所有记录
    if (adminKey && adminKey === ADMIN_PASSWORD) {
      return res.json({ success: true, data: record });
    }

    // 普通用户必须提供 userId，且必须与记录归属一致
    // 防止通过猜测 id 越权读取他人（含 anonymous）聊天记录
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: '需要提供 userId 以验证访问权限'
      });
    }

    if (record.userId !== userId) {
      return res.status(403).json({
        success: false,
        error: '无权限访问'
      });
    }

    res.json({
      success: true,
      data: {
        id: record.id,
        module: record.module,
        profile: record.profile,
        messages: record.messages,
        createdAt: record.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 获取所有模块列表
app.get('/api/modules', (req, res) => {
  const modules = Object.entries(modulePrompts).map(([id, config]) => ({
    id,
    name: config.name
  }));
  res.json({ success: true, data: modules });
});

// ==================== 支付 & 会员 API ====================

// 获取所有套餐
app.get('/api/payment/plans', (req, res) => {
  try {
    const plans = paymentService.getAllPlans();
    res.json({ success: true, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取可用的支付方式
app.get('/api/payment/methods', (req, res) => {
  try {
    const methods = paymentService.getAvailablePaymentMethods();
    res.json({ success: true, data: methods });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 创建订单
app.post('/api/payment/create', (req, res) => {
  try {
    const { userId, planId, paymentMethod = 'mock', type = 'credit' } = req.body;
    if (!userId || !planId) {
      return res.status(400).json({ success: false, error: 'Missing userId or planId' });
    }
    const result = paymentService.createOrder({ userId, planId, paymentMethod, type });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('[Payment] Create order failed:', error.message);
    res.status(400).json({ success: false, error: error.message });
  }
});

// Mock 支付完成 - 仅用于演示
// 安全：必须验证请求者与订单归属一致，防止他人替他人"付款"或越权完成订单
app.post('/api/payment/mock-pay', (req, res) => {
  try {
    const { orderId, userId } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, error: 'Missing orderId' });
    }

    const order = paymentService.getOrder(orderId);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    // 管理员可代为完成；普通用户必须与订单归属一致
    const adminKey = getAdminKey(req);
    const isAdmin = Boolean(adminKey && adminKey === ADMIN_PASSWORD);
    if (!isAdmin && (!userId || order.userId !== userId)) {
      return res.status(403).json({ success: false, error: '无权操作该订单' });
    }

    const result = paymentService.markOrderPaid(orderId, {
      method: 'mock',
      transactionId: 'mock_' + Date.now(),
      paidAt: new Date().toISOString()
    });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// 查询订单状态
app.get('/api/payment/order/:orderId', (req, res) => {
  try {
    const order = paymentService.getOrder(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取用户订单列表
app.get('/api/payment/orders/:userId', (req, res) => {
  try {
    const orders = paymentService.getUserOrders(req.params.userId);
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取用户当前会员
app.get('/api/payment/membership/:userId', (req, res) => {
  try {
    const membership = paymentService.getUserMembership(req.params.userId);
    res.json({ success: true, data: membership });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 申请退款
app.post('/api/payment/refund', (req, res) => {
  try {
    const { orderId, userId } = req.body;
    if (!orderId) return res.status(400).json({ success: false, error: 'Missing orderId' });

    // 安全：订单归属校验，防止他人退款他人的订单
    const order = paymentService.getOrder(orderId);
    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });

    const adminKey = getAdminKey(req);
    const isAdmin = Boolean(adminKey && adminKey === ADMIN_PASSWORD);
    if (!isAdmin && (!userId || order.userId !== userId)) {
      return res.status(403).json({ success: false, error: '无权操作该订单' });
    }

    const result = paymentService.refundOrder(orderId);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// ==================== 对话导出 API ====================

// 站点地址：用于导出图片上的二维码与页脚署名
const EXPORT_SITE_URL = process.env.VITE_SITE_URL || process.env.SITE_URL || 'https://zero.zxqconsulting.com';
const EXPORT_BRAND = process.env.EXPORT_BRAND || '知几';

// POST /api/export/image —— 接收图片 dataURL，暂存并返回 { id, filename }
app.post('/api/export/image', (req, res) => {
  try {
    const { dataUrl, filename } = req.body || {};
    if (!dataUrl || !filename) {
      return res.status(400).json({ success: false, error: 'Missing dataUrl or filename' });
    }
    const result = exportService.storeImage(dataUrl, filename);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('[Export] Image store failed:', error.message);
    res.status(error.statusCode || 500).json({ success: false, error: error.message });
  }
});

// GET /api/export/image?id=xxx —— 直接下载；&preview=1 返回可长按保存的预览页
app.get('/api/export/image', (req, res) => {
  try {
    const { id, filename, preview } = req.query;
    if (!id) return res.status(400).json({ success: false, error: 'Missing id' });

    const entry = exportService.getImage(id);
    if (!entry) {
      return res.status(404).json({ success: false, error: '图片不存在或已过期，请重新导出' });
    }

    const safe = exportService.sanitizeFilename(
      exportService.decodeFilenameSafe(filename) || entry.filename
    );

    if (preview === '1') {
      const dataUri = `data:${entry.contentType};base64,${entry.data.toString('base64')}`;
      const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes">
  <title>${exportService.escapeHtml(EXPORT_BRAND)} · 对话导出</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #0a0a1a;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      min-height: 100vh; padding: 16px;
    }
    img { max-width: 100%; max-height: 85vh; border-radius: 8px; box-shadow: 0 4px 24px rgba(0,0,0,0.5); }
    .hint { margin-top: 12px; font-size: 13px; color: rgba(255,255,255,0.4); text-align: center; }
    .brand { margin-top: 6px; font-size: 11px; color: rgba(255,255,255,0.18); text-align: center; }
  </style>
</head>
<body>
  <img src="${dataUri}" alt="导出图片" />
  <p class="hint">长按图片可保存到相册或转发</p>
  <p class="brand">由${exportService.escapeHtml(EXPORT_BRAND)}导出 · ${exportService.escapeHtml(EXPORT_SITE_URL)}</p>
</body>
</html>`;
      res.set('Content-Type', 'text/html; charset=utf-8');
      res.set('Cache-Control', 'no-store');
      return res.send(html);
    }

    res.set('Content-Type', entry.contentType);
    res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(safe)}`);
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    res.send(entry.data);
  } catch (error) {
    console.error('[Export] Image serve failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/export/text —— 接收文本内容，暂存并返回 { id, filename }
app.post('/api/export/text', (req, res) => {
  try {
    const { content, filename } = req.body || {};
    if (!content || !filename) {
      return res.status(400).json({ success: false, error: 'Missing content or filename' });
    }
    const result = exportService.storeText(content, filename);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('[Export] Text store failed:', error.message);
    res.status(error.statusCode || 500).json({ success: false, error: error.message });
  }
});

// GET /api/export/text?id=xxx —— 直接下载；&preview=1 返回带一键复制按钮的预览页
app.get('/api/export/text', (req, res) => {
  try {
    const { id, filename, preview } = req.query;
    if (!id) return res.status(400).json({ success: false, error: 'Missing id' });

    const entry = exportService.getText(id);
    if (!entry) {
      return res.status(404).json({ success: false, error: '文本不存在或已过期，请重新导出' });
    }

    const safe = exportService.sanitizeFilename(
      exportService.decodeFilenameSafe(filename) || entry.filename
    );

    if (preview === '1') {
      const escaped = exportService.escapeHtml(entry.content);
      const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes">
  <title>${exportService.escapeHtml(EXPORT_BRAND)} · 对话导出</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #0a0a1a; color: #c8c8d8;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 20px 16px 100px; min-height: 100vh; font-size: 14px; line-height: 1.8;
    }
    .header { text-align: center; margin-bottom: 20px; }
    .header h1 { font-size: 18px; color: #fff; margin-bottom: 4px; }
    .header p { font-size: 12px; color: #6060a0; }
    .copy-btn {
      position: fixed; bottom: 24px; left: 16px; right: 16px;
      background: linear-gradient(135deg, #fbbf24, #f59e0b); color: #1a1a2e;
      border: none; border-radius: 12px; padding: 14px 0; font-size: 15px; font-weight: 600;
      cursor: pointer; -webkit-tap-highlight-color: transparent; z-index: 10;
    }
    .copy-btn:active { opacity: 0.85; }
    .content {
      white-space: pre-wrap; word-break: break-all; background: #12121e;
      border-radius: 12px; padding: 16px; border: 1px solid rgba(255,255,255,0.08); overflow-x: auto;
    }
    .hint { text-align: center; margin: 12px 0; font-size: 12px; color: rgba(255,255,255,0.25); }
    .brand { text-align: center; margin-top: 24px; font-size: 11px; color: rgba(255,255,255,0.18); }
  </style>
</head>
<body>
  <div class="header">
    <h1>${exportService.escapeHtml(EXPORT_BRAND)}对话记录</h1>
    <p>${exportService.escapeHtml(safe)}</p>
  </div>
  <div class="hint">长按文字可选择复制部分内容</div>
  <div class="content" id="text-content">${escaped}</div>
  <button class="copy-btn" id="copy-btn">一键复制全部内容</button>
  <div class="brand">由${exportService.escapeHtml(EXPORT_BRAND)}导出 · ${exportService.escapeHtml(EXPORT_SITE_URL)}</div>
  <script>
    (function() {
      var btn = document.getElementById('copy-btn');
      var content = document.getElementById('text-content').innerText;

      function showCopied() {
        btn.textContent = '已复制！去粘贴吧';
        btn.style.background = '#34d399';
        setTimeout(function() {
          btn.textContent = '一键复制全部内容';
          btn.style.background = '';
        }, 3000);
      }

      function fallbackCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        try {
          if (document.execCommand('copy')) showCopied();
          else btn.textContent = '复制失败，请长按内容手动复制';
        } catch (e) {
          btn.textContent = '复制失败，请长按内容手动复制';
        }
        document.body.removeChild(ta);
      }

      function doCopy(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(showCopied).catch(function() { fallbackCopy(text); });
        } else {
          fallbackCopy(text);
        }
      }

      btn.addEventListener('click', function() { doCopy(content); });
    })();
  </script>
</body>
</html>`;
      res.set('Content-Type', 'text/html; charset=utf-8');
      res.set('Cache-Control', 'no-store');
      return res.send(html);
    }

    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(safe)}`);
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    res.send(entry.content);
  } catch (error) {
    console.error('[Export] Text serve failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== 运营管理后台 API ====================

// 管理员登录验证
app.post('/api/admin/login', (req, res) => {
  // 检查密码是否已配置
  if (!ADMIN_PASSWORD) {
    console.error('管理员登录尝试失败: ADMIN_PASSWORD 未配置');
    return res.status(503).json({ 
      success: false, 
      error: '管理员功能暂不可用，请联系系统管理员配置 ADMIN_PASSWORD 环境变量' 
    });
  }
  
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    // token 就是密码本身（与原行为兼容）
    res.json({ success: true, token: ADMIN_PASSWORD, message: '登录成功' });
  } else {
    res.status(401).json({ success: false, error: '密码错误' });
  }
});

// 获取运营统计数据
app.get('/api/admin/stats', (req, res) => {
  const adminKey = getAdminKey(req);
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  try {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const thisMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    
    // 基础统计
    const totalChats = chatHistoryStore.length;
    const totalUsers = new Set(chatHistoryStore.map(c => c.userId)).size;
    
    // 今日统计
    const todayChats = chatHistoryStore.filter(c => c.createdAt && c.createdAt.startsWith(today));
    const todayUsers = new Set(todayChats.map(c => c.userId)).size;
    
    // 本周统计
    const weekChats = chatHistoryStore.filter(c => c.createdAt && c.createdAt >= thisWeek);
    const weekUsers = new Set(weekChats.map(c => c.userId)).size;
    
    // 本月统计
    const monthChats = chatHistoryStore.filter(c => c.createdAt && c.createdAt >= thisMonth);
    const monthUsers = new Set(monthChats.map(c => c.userId)).size;
    
    // 模块使用统计
    const moduleStats = {};
    chatHistoryStore.forEach(chat => {
      const mod = chat.module || 'unknown';
      if (!moduleStats[mod]) {
        moduleStats[mod] = { count: 0, users: new Set() };
      }
      moduleStats[mod].count++;
      if (chat.userId) {
        moduleStats[mod].users.add(chat.userId);
      }
    });
    
    // 转换为可序列化格式
    const moduleUsage = Object.entries(moduleStats).map(([module, data]) => ({
      module,
      count: data.count,
      userCount: data.users.size
    })).sort((a, b) => b.count - a.count);
    
    // 每日趋势（最近30天）
    const dailyTrend = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const dayChats = chatHistoryStore.filter(c => c.createdAt && c.createdAt.startsWith(date));
      dailyTrend.push({
        date,
        count: dayChats.length,
        users: new Set(dayChats.map(c => c.userId)).size
      });
    }
    
    res.json({
      success: true,
      data: {
        overview: {
          totalChats,
          totalUsers,
          todayChats: todayChats.length,
          todayUsers,
          weekChats: weekChats.length,
          weekUsers,
          monthChats: monthChats.length,
          monthUsers
        },
        moduleUsage,
        dailyTrend: dailyTrend.map(d => ({ ...d, users: d.users.size }))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取用户列表
app.get('/api/admin/users', (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const adminKey = getAdminKey(req);
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  try {
    // 提取所有唯一用户及其聊天统计
    const userMap = {};
    chatHistoryStore.forEach(chat => {
      const uid = chat.userId || 'anonymous';
      if (!userMap[uid]) {
        userMap[uid] = {
          userId: uid,
          chatCount: 0,
          modules: new Set(),
          lastChat: null,
          firstChat: null
        };
      }
      userMap[uid].chatCount++;
      if (chat.module) {
        userMap[uid].modules.add(chat.module);
      }
      const chatTime = chat.createdAt ? new Date(chat.createdAt) : null;
      if (chatTime) {
        if (!userMap[uid].lastChat || chatTime > new Date(userMap[uid].lastChat)) {
          userMap[uid].lastChat = chat.createdAt;
        }
        if (!userMap[uid].firstChat || chatTime < new Date(userMap[uid].firstChat)) {
          userMap[uid].firstChat = chat.createdAt;
        }
      }
    });
    
    const users = Object.values(userMap).map(u => ({
      ...u,
      modules: Array.from(u.modules),
      lastChat: u.lastChat,
      firstChat: u.firstChat
    })).sort((a, b) => new Date(b.lastChat) - new Date(a.lastChat));
    
    const start = (page - 1) * limit;
    const paginatedUsers = users.slice(start, start + parseInt(limit));
    
    res.json({
      success: true,
      data: {
        users: paginatedUsers,
        total: users.length,
        page: parseInt(page),
        totalPages: Math.ceil(users.length / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取聊天记录详情
app.get('/api/admin/chats', (req, res) => {
  const { page = 1, limit = 20, module, userId } = req.query;
  const adminKey = getAdminKey(req);
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  try {
    let chats = [...chatHistoryStore].sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
    
    // 筛选
    if (module) {
      chats = chats.filter(c => c.module === module);
    }
    if (userId) {
      chats = chats.filter(c => c.userId === userId);
    }
    
    const start = (page - 1) * limit;
    const paginatedChats = chats.slice(start, start + parseInt(limit)).map(c => ({
      id: c.id,
      userId: c.userId,
      module: c.module,
      profile: c.profile,
      messageCount: c.messages ? c.messages.length : 0,
      preview: c.messages && c.messages.length > 0 
        ? c.messages[0].content.substring(0, 100) 
        : '',
      createdAt: c.createdAt
    }));
    
    res.json({
      success: true,
      data: {
        chats: paginatedChats,
        total: chats.length,
        page: parseInt(page),
        totalPages: Math.ceil(chats.length / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取单条聊天记录的完整内容
app.get('/api/admin/chat/:id', (req, res) => {
  const adminKey = getAdminKey(req);
  const { id } = req.params;
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  try {
    const chat = chatHistoryStore.find(c => c.id === id);
    if (!chat) {
      return res.status(404).json({ success: false, error: '记录不存在' });
    }
    res.json({ success: true, data: chat });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 导出数据
app.get('/api/admin/export', (req, res) => {
  const { format = 'json', type = 'chats' } = req.query;
  const adminKey = getAdminKey(req);
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  try {
    if (type === 'users') {
      // 导出用户数据
      const userList = Object.entries(userProfilesStore).map(([userId, profile]) => ({
        userId,
        ...profile,
        isPremium: membershipsStore[userId]?.active || false,
        subscriptionPlan: membershipsStore[userId]?.plan || 'free',
        subscriptionExpiry: membershipsStore[userId]?.expiryDate || null
      }));
      
      if (format === 'csv') {
        const csvHeader = ['用户ID', '创建时间', '最后活跃', '总聊天数', '使用模块', '姓名', '生日', '是否会员', '订阅计划'];
        const csvRows = userList.map(u => [
          u.userId,
          u.createdAt || '',
          u.lastActiveAt || '',
          u.totalChats || 0,
          (u.modulesUsed || []).join(';'),
          u.profile?.name || '',
          u.profile?.birthday || '',
          u.isPremium,
          u.subscriptionPlan
        ]);

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename=user_profiles.csv');
        res.send(buildCsv(csvHeader, csvRows));
      } else {
        res.json({ success: true, data: userList });
      }
    } else if (type === 'memberships') {
      // 导出会员数据
      const membershipList = Object.entries(membershipsStore).map(([userId, membership]) => ({
        userId,
        ...membership
      }));
      
      if (format === 'csv') {
        const csvHeader = ['用户ID', '计划', '激活状态', '开始日期', '到期日期', '支付方式', '支付金额'];
        const csvRows = membershipList.map(m => [
          m.userId,
          m.plan || '',
          m.active || false,
          m.startDate || '',
          m.expiryDate || '',
          m.paymentMethod || '',
          m.amount || ''
        ]);

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename=memberships.csv');
        res.send(buildCsv(csvHeader, csvRows));
      } else {
        res.json({ success: true, data: membershipList });
      }
    } else {
      // 导出聊天记录
      if (format === 'csv') {
        const csvHeader = ['ID', '用户ID', '模块', '消息数', '创建时间', '是否会员'];
        const csvRows = chatHistoryStore.map(c => [
          c.id,
          c.userId || '',
          c.module || '',
          c.messages?.length || 0,
          c.createdAt || '',
          c.isPremium || false
        ]);

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename=chat_history.csv');
        res.send(buildCsv(csvHeader, csvRows));
      } else {
        res.json({ success: true, data: chatHistoryStore });
      }
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取所有用户档案
app.get('/api/admin/user-profiles', (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const adminKey = getAdminKey(req);
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  try {
    const users = Object.entries(userProfilesStore).map(([userId, profile]) => ({
      userId,
      ...profile,
      isPremium: membershipsStore[userId]?.active || false,
      subscriptionPlan: membershipsStore[userId]?.plan || 'free'
    })).sort((a, b) => new Date(b.lastActiveAt || 0) - new Date(a.lastActiveAt || 0));
    
    const start = (page - 1) * limit;
    const paginatedUsers = users.slice(start, start + parseInt(limit));
    
    res.json({
      success: true,
      data: {
        users: paginatedUsers,
        total: users.length,
        page: parseInt(page),
        totalPages: Math.ceil(users.length / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取单个用户详情
app.get('/api/admin/user-profile/:userId', (req, res) => {
  const adminKey = getAdminKey(req);
  const { userId } = req.params;
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  try {
    const profile = userProfilesStore[userId];
    if (!profile) {
      return res.status(404).json({ success: false, error: '用户不存在' });
    }
    
    // 获取该用户的所有聊天记录
    const userChats = chatHistoryStore.filter(c => c.userId === userId);
    
    res.json({
      success: true,
      data: {
        userId,
        ...profile,
        membership: membershipsStore[userId] || null,
        recentChats: userChats.slice(0, 10),
        totalChats: userChats.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 会员管理 API
app.get('/api/admin/memberships', (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const adminKey = getAdminKey(req);
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  try {
    let memberships = Object.entries(membershipsStore).map(([userId, membership]) => ({
      userId,
      ...membership,
      userProfile: userProfilesStore[userId] || null
    }));
    
    // 按状态筛选
    if (status === 'active') {
      memberships = memberships.filter(m => m.active);
    } else if (status === 'expired') {
      memberships = memberships.filter(m => !m.active || (m.expiryDate && new Date(m.expiryDate) < new Date()));
    }
    
    memberships.sort((a, b) => new Date(b.startDate || 0) - new Date(a.startDate || 0));
    
    const start = (page - 1) * limit;
    const paginatedMemberships = memberships.slice(start, start + parseInt(limit));
    
    res.json({
      success: true,
      data: {
        memberships: paginatedMemberships,
        total: memberships.length,
        page: parseInt(page),
        totalPages: Math.ceil(memberships.length / limit),
        stats: {
          totalMembers: memberships.length,
          activeMembers: memberships.filter(m => m.active).length,
          expiredMembers: memberships.filter(m => !m.active || (m.expiryDate && new Date(m.expiryDate) < new Date())).length
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 添加/更新会员
app.post('/api/admin/membership', (req, res) => {
  const adminKey = getAdminKey(req);
  const { userId, plan, durationDays, paymentMethod, amount, notes } = req.body;
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  if (!userId || !plan) {
    return res.status(400).json({ success: false, error: '缺少必要参数' });
  }
  
  try {
    const startDate = new Date();
    const expiryDate = new Date(startDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
    
    membershipsStore[userId] = {
      plan,
      active: true,
      startDate: startDate.toISOString(),
      expiryDate: expiryDate.toISOString(),
      paymentMethod: paymentMethod || 'manual',
      amount: amount || 0,
      notes: notes || '',
      createdAt: new Date().toISOString()
    };
    
    saveMemberships(membershipsStore);
    
    res.json({ success: true, message: '会员添加成功', data: membershipsStore[userId] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 删除会员
app.delete('/api/admin/membership/:userId', (req, res) => {
  const adminKey = getAdminKey(req);
  const { userId } = req.params;
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  try {
    if (membershipsStore[userId]) {
      delete membershipsStore[userId];
      saveMemberships(membershipsStore);
      res.json({ success: true, message: '会员已删除' });
    } else {
      res.status(404).json({ success: false, error: '会员不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取高级统计报表
app.get('/api/admin/analytics', (req, res) => {
  const { period = '30' } = req.query;
  const adminKey = getAdminKey(req);
  
  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }
  
  try {
    const days = parseInt(period);
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    // 筛选时间范围内的数据
    const recentChats = chatHistoryStore.filter(c => c.createdAt && new Date(c.createdAt) >= startDate);
    const recentUsers = Object.entries(userProfilesStore)
      .filter(([_, p]) => p.lastActiveAt && new Date(p.lastActiveAt) >= startDate);
    
    // 用户留存分析
    const retention = {};
    for (let i = 0; i < days; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const dayUsers = new Set(recentChats.filter(c => c.createdAt?.startsWith(date)).map(c => c.userId));
      retention[date] = dayUsers.size;
    }
    
    // 模块使用排名
    const moduleStats = {};
    recentChats.forEach(chat => {
      const mod = chat.module || 'unknown';
      if (!moduleStats[mod]) {
        moduleStats[mod] = { count: 0, users: new Set() };
      }
      moduleStats[mod].count++;
      if (chat.userId) moduleStats[mod].users.add(chat.userId);
    });
    
    // 付费转化分析
    const totalUsers = new Set(recentChats.map(c => c.userId)).size;
    const premiumUsers = new Set(recentChats.filter(c => c.isPremium).map(c => c.userId)).size;
    
    // 平均会话长度
    const avgMessageCount = recentChats.reduce((sum, c) => sum + (c.messages?.length || 0), 0) / (recentChats.length || 1);
    
    // 用户参与度
    const engagement = {
      high: recentUsers.filter(([_, p]) => p.totalChats > 10).length,
      medium: recentUsers.filter(([_, p]) => p.totalChats > 3 && p.totalChats <= 10).length,
      low: recentUsers.filter(([_, p]) => p.totalChats <= 3).length
    };
    
    res.json({
      success: true,
      data: {
        period: days,
        overview: {
          totalChats: recentChats.length,
          totalUsers: totalUsers,
          avgMessagesPerChat: Math.round(avgMessageCount * 10) / 10,
          premiumConversionRate: totalUsers > 0 ? Math.round(premiumUsers / totalUsers * 1000) / 10 : 0
        },
        retention,
        moduleRanking: Object.entries(moduleStats)
          .map(([mod, data]) => ({ module: mod, count: data.count, users: data.users.size }))
          .sort((a, b) => b.count - a.count),
        engagement,
        premiumStats: {
          total: Object.values(membershipsStore).filter(m => m.active).length,
          revenue: Object.values(membershipsStore).reduce((sum, m) => sum + (m.amount || 0), 0)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 充值积分（手动充值）
app.post('/api/admin/recharge', (req, res) => {
  const adminKey = getAdminKey(req);
  const { userId, credits } = req.body;

  if (adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: '未授权' });
  }

  if (!userId || credits === undefined) {
    return res.status(400).json({ success: false, error: '缺少必要参数' });
  }

  const creditsNum = parseInt(credits, 10);
  if (isNaN(creditsNum) || creditsNum <= 0) {
    return res.status(400).json({ success: false, error: '积分必须为正整数' });
  }

  try {
    // 加载积分数据
    const RECHARGE_FILE = path.join(process.cwd(), 'recharges.json');
    let rechargeStore = {};
    try {
      if (fs.existsSync(RECHARGE_FILE)) {
        rechargeStore = JSON.parse(fs.readFileSync(RECHARGE_FILE, 'utf-8'));
      }
    } catch (e) {
      rechargeStore = {};
    }

    // 更新积分（追加）
    const currentCredits = rechargeStore[userId] || 0;
    rechargeStore[userId] = currentCredits + creditsNum;

    // 保存
    fs.writeFileSync(RECHARGE_FILE, JSON.stringify(rechargeStore, null, 2));

    console.log(`[ADMIN] 为用户 ${userId} 充值 ${creditsNum} 积分，总计 ${rechargeStore[userId]} 积分`);

    res.json({
      success: true,
      message: `充值成功，用户 ${userId} 现有 ${rechargeStore[userId]} 积分`,
      data: { userId, credits: rechargeStore[userId] }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取用户积分
app.get('/api/credits/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const RECHARGE_FILE = path.join(process.cwd(), 'recharges.json');
    let rechargeStore = {};
    try {
      if (fs.existsSync(RECHARGE_FILE)) {
        rechargeStore = JSON.parse(fs.readFileSync(RECHARGE_FILE, 'utf-8'));
      }
    } catch (e) {
      rechargeStore = {};
    }

    res.json({
      success: true,
      data: { userId, credits: rechargeStore[userId] || 0 }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 启动服务器
app.listen(PORT, () => {
  // 启动数据清理定时任务
  startCleanupScheduler();
  // 写入 process title 便于调试
  process.title = `zhi-ji-backend-${PORT}-${new Date().toISOString().substring(11, 19)}`;
  // 同时尝试多种 log 输出方式
  const logMsg = `[${new Date().toISOString()}] 启动成功 PORT=${PORT} VERSION=${VERSION}\n`;
  try { require('fs').appendFileSync('/Users/john/zero2/backend/run.log', logMsg); } catch(e) {}
  try { require('fs').appendFileSync(process.cwd() + '/run.log', logMsg); } catch(e) {}
  process.stderr.write(logMsg);
  process.stdout.write(logMsg);
});

// ===========================================
// 全局 404 和错误处理 - 必须放在所有路由之后
// ===========================================

// 404 处理 - 在所有 API 路由之后
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({
      success: false,
      error: {
        message: `路由 ${req.method} ${req.path} 不存在`,
        type: 'NOT_FOUND'
      }
    });
  }
  next();
});

// 前端静态文件服务（仅在生产环境有 dist 目录时）
const FRONTEND_DIST = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get('*', (req, res) => {
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });
}
