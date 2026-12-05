// 多语言配置文件
import { ref, computed } from 'vue'

// 支持的语言列表
export const supportedLanguages = [
  { code: 'zh-CN', name: '中文', nativeName: '中文', flag: '🇨🇳', dir: 'ltr' },
  { code: 'en', name: '英语', nativeName: 'English', flag: '🇺🇸', dir: 'ltr' },
  { code: 'ja', name: '日语', nativeName: '日本語', flag: '🇯🇵', dir: 'ltr' },
  { code: 'ko', name: '韩语', nativeName: '한국어', flag: '🇰🇷', dir: 'ltr' },
  { code: 'es', name: '西班牙语', nativeName: 'Español', flag: '🇪🇸', dir: 'ltr' },
  { code: 'it', name: '意大利语', nativeName: 'Italiano', flag: '🇮🇹', dir: 'ltr' },
  { code: 'fr', name: '法语', nativeName: 'Français', flag: '🇫🇷', dir: 'ltr' },
  { code: 'de', name: '德语', nativeName: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
  { code: 'pt', name: '葡萄牙语', nativeName: 'Português', flag: '🇧🇷', dir: 'ltr' },
  { code: 'ar', name: '阿拉伯语', nativeName: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  { code: 'id', name: '印度尼西亚语', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', dir: 'ltr' },
  { code: 'ms', name: '马来西亚语', nativeName: 'Bahasa Melayu', flag: '🇲🇾', dir: 'ltr' }
]

// 语言代码映射表
const languageCodeMap = {
  'zh': 'zh-CN', 'zh-CN': 'zh-CN', 'zh-TW': 'zh-CN', 'zh-HK': 'zh-CN',
  'en': 'en', 'en-US': 'en', 'en-GB': 'en',
  'ja': 'ja', 'ko': 'ko', 'es': 'es', 'it': 'it', 'fr': 'fr', 'de': 'de',
  'pt': 'pt', 'pt-BR': 'pt', 'pt-PT': 'pt', 'ar': 'ar', 'id': 'id', 'ms': 'ms'
}

// 检测系统语言
export function detectSystemLanguage() {
  const browserLang = navigator.language || navigator.userLanguage || 'zh-CN'
  const langCode = browserLang.split('-')[0].toLowerCase()
  
  if (languageCodeMap[browserLang]) return languageCodeMap[browserLang]
  if (languageCodeMap[langCode]) return languageCodeMap[langCode]
  
  return 'zh-CN' // 默认中文
}

// 获取语言信息
export function getLanguageByCode(code) {
  return supportedLanguages.find(lang => lang.code === code) || supportedLanguages[0]
}

// 翻译数据
const translations = {
  'zh-CN': {
    appName: '知几', appDesc: '古老智慧的低语，指引你的未来',
    features: '功能', contact: '联系我们', login: '登录', start: '开始',
    ageVerify: {
      title: '年龄确认',
      message: '本服务涉及传统文化解读与人生建议。为保护未成年人，请您确认您已年满 18 周岁。',
      confirm: '我已满 18 岁',
      reject: '未满 18 岁',
      terms: '继续即表示您同意我们的服务条款与隐私政策'
    },
    account: {
      title: '账户中心', subtitle: '管理您的会员与订单',
      currentTier: '当前等级', status: '状态', expires: '到期时间', dailyLimit: '每日额度', unlimited: '无限制',
      active: '生效中', expiring: '即将到期', expired: '已过期', renewReminder: '请及时续费以免影响使用',
      noMembership: '您还未订阅会员', viewPlans: '查看套餐',
      creditsBalance: '点数余额', credits: '点数', creditsDesc: '点数用于支付单次AI解读费用',
      orderHistory: '订单记录', noOrders: '暂无订单',
      amount: '金额', date: '日期',
      statusPaid: '已支付', statusPending: '待支付', statusRefunded: '已退款',
      requestRefund: '申请退款', confirmRefund: '确定要申请退款吗？', refundFailed: '退款失败',
      managePlan: '管理套餐', backHome: '返回首页'
    },
    contact: { title: '联系我们', subtitle: '多种方式与我们取得联系', backHome: '返回首页', wechatTitle: '微信客服', wechatDesc: '扫描二维码或搜索微信号', scanQR: '扫描二维码添加', wechatId: '微信号', copy: '复制', copied: '已复制', emailTitle: '邮箱咨询', emailDesc: '发送邮件给我们', otherMethods: '其他联系方式', faq: '常见问题', faq1Q: '如何升级会员？', faq1A: '在定价页面选择套餐，使用支付宝或微信完成支付即可立即生效。', faq2Q: '点数如何使用？', faq2A: '点数用于支付单次AI解读。点数永不过期，可随时使用。', faq3Q: '如何申请退款？', faq3A: '在账户中心查看订单，7天内未使用的套餐可申请退款。', faq4Q: '支持哪些语言？', faq4A: '我们支持12种语言，包括中文、英语、日语、韩语、西班牙语等，AI会自动用您提问的语言回复。', businessHours: '服务时间', hoursDetail: '周一至周日 9:00 - 22:00 (UTC+8)' },
    chat: { inputPlaceholder: '输入您的问题...', send: '发送', newChat: '新对话', guessYouWant: '猜你想问', tryAsking: '试试这样问：', loading: '倾听天机中...', selectModule: '选择功能', profile: '档案', uploadImage: '上传图片', voiceInput: '语音输入', copy: '复制', retry: '重试', copied: '已复制', you: '你', aiDisclaimer: '以上内容由 AI 生成，仅供娱乐参考，不构成专业建议。重大决策请咨询专业人士。', usageReminderTitle: '休息一下', usageReminderText: '您已使用多次对话，建议稍作休息，让心情平静后再继续。', remainingChats: '今日剩余', upgradeNow: '升级会员', continueUsing: '继续使用' },
    export: {
      title: '导出对话记录', close: '关闭',
      selectedCount: '已选 {count} / {total} 条消息',
      searchPlaceholder: '搜索消息内容...', clearSearch: '清除搜索',
      roleAll: '全部', roleUser: '我', roleAi: 'AI',
      sortAsc: '最早在前', sortDesc: '最新在前', batch: '批量',
      selectAll: '全选', deselectAll: '取消全选', invert: '反选', clearSelection: '清除',
      noMatch: '没有找到匹配的消息', noMessages: '暂无消息记录',
      format: '导出格式', formatImage: '图片', formatText: '文本', includeMeta: '包含元信息',
      exporting: '正在生成...', exportButton: '导出 {count} 条消息', selectFirst: '请先选择要导出的消息',
      kbdHint: '⌘F 搜索 · ⌘A 全选 · Esc 关闭',
      noSelection: '请先选择要导出的消息', timeout: '图片生成超时，请重试'
    },
    account: { title: '账户中心', subtitle: '管理您的会员与订单', currentTier: '当前等级', status: '状态', expires: '到期时间', dailyLimit: '每日额度', unlimited: '无限次', active: '生效中', expiring: '即将到期', expired: '已过期', renewReminder: '请及时续费以免影响使用', noMembership: '您还未订阅会员', viewPlans: '查看套餐', creditsBalance: '点数余额', credits: '点数', creditsDesc: '点数用于支付单次AI解读', orderHistory: '订单记录', noOrders: '暂无订单', amount: '金额', date: '日期', statusPaid: '已支付', statusPending: '待支付', statusRefunded: '已退款', requestRefund: '申请退款', confirmRefund: '确定要申请退款吗？', refundFailed: '退款失败', managePlan: '管理套餐', backHome: '返回首页' },
    profile: { selectProfile: '选择档案', createProfile: '新建档案', editProfile: '修改档案', name: '姓名', birthday: '出生日期', birthTime: '出生时辰', gender: '性别', male: '男', female: '女', save: '保存', cancel: '取消', delete: '删除', confirmDelete: '确定要删除这个档案吗？', create: '创建', selectAvatar: '选择头像', required: '*', timePlaceholder: '请选择时辰' },
    imageUpload: { title: '📸 上传图片', invalidType: '请上传图片文件 (JPG, PNG, GIF, WebP)', fileTooLarge: '图片大小不能超过5MB', notSupported: '当前模块暂不支持图片上传', supportedModules: '支持模块：手相、塔罗、梦境、风水、星座', dropText: '点击或拖拽图片到这里', dropHint: '支持 JPG, PNG, GIF, WebP (最大5MB)', tipPalm: '💡 建议：上传清晰的手掌照片，掌心朝上，光线均匀', tipTarot: '💡 建议：确保塔罗牌图像清晰完整', tipDream: '💡 建议：可以上传与梦境相关的图片或符号', tipGeneral: '💡 建议：上传清晰的图片以获得更准确的解读', uploading: '上传中...', analyze: '开始解读', failed: "图片分析失败，请稍后再试"},
    home: { 
      heroTitle: '古老智慧的低语<br/>指引你的未来', 
      heroSubtitle: '"知几者，动之微，吉之先见者也"<br/>寻求清晰，开启命途，发现真我', 
      startBtn: '开始探索', 
      feature1: '随时随地', 
      feature2: '19+测算', 
      feature3: '精准解读', 
      exploreServices: '探索服务', 
      questionTitle: '有问题？随时问我', 
      questionSubtitle: '知几会结合古老智慧与现代AI为你解答',
      footer: '© 2026 知几 · 古老智慧，现代解读',
      features: { title: '调和空间，激发潜能', desc: '通过风水智慧，让您的居所或工作环境成为和谐与成功的源泉。', btn: '开始' }, bazi: { title: '八字解密，探寻天命', desc: '揭开人生的密码图谱。', btn: '开始' }, palm: { title: '掌纹中的命运轨迹', desc: '手相蕴藏着生命故事的蓝图。', btn: '开始' }, dream: { title: '让梦境化作生命启示', desc: '每个梦境都承载着讯息。', btn: '开始' }, community: '社区故事', askPlaceholder: '现在是换工作的好时机吗？', askBtn: '询问' },
    language: { title: '选择语言', current: '当前语言', switch: '切换语言' },
    today: '今天', yesterday: '昨天', back: '返回', home: '首页', loading: '加载中...', error: '抱歉，发生了错误，请稍后再试。', success: '成功',
    modules: { bazi: '八字', baziDesc: '生辰八字分析', fengshui: '风水', fengshuiDesc: '风水布局咨询', tarot: '塔罗', tarotDesc: '塔罗牌占卜', palm: '手相', palmDesc: '手相揭秘', dream: '梦境', dreamDesc: '周公解梦', zodiac: '星座', zodiacDesc: '星座运势', mbti: 'MBTI', mbtiDesc: '人格测试', draw: '抽签', drawDesc: '求签问卜', huangdi: '黄帝内经', huangdiDesc: '养生智慧', lifenumber: '生命灵数', lifenumberDesc: '数字能量', ziwei: '紫微斗数', ziweiDesc: '斗数命盘', zhouyi: '周易', zhouyiDesc: '易经占卜', naming: '起名', namingDesc: '姓名评测', marriage: '婚配', marriageDesc: '婚姻配对', company: '公司起名', companyDesc: '商业命名', luckyday: '吉日', luckydayDesc: '黄道吉日', digital: '数字命理', digitalDesc: '数字分析', daodejing: '道德经', daodejingDesc: '经典智慧', question: '问卦', questionDesc: '易经问卜' },
    // 新增通用翻译
    upgrade: '升级', chats: '次', privacyPolicy: '隐私政策',
    mbtiDiscover: '发现真实的自己', mbtiPopupDesc: 'MBTI职业性格测试，帮助您深入了解性格特点，发现潜在优势',
    takeTestNow: '立即测试', maybeLater: '暂不测试',
    wechatAddTitle: '添加客服微信', wechatAddDesc: '扫码联系客服，转账后为您充值',
    wechatId: '微信号', notConfigured: '未配置', wechatNote: '转账时备注您的账号即可开通',
    copyWechatId: '复制微信号',
    searchPlaceholder: '搜索...', gotIt: '知道了',
    limitTitle: '今日对话次数已用完', limitDesc: '免费用户每日 10 次对话已用完。',
    limitScan: '扫码联系客服付费充值，不限日期使用', viewUpgrade: '查看升级方案', maybeLaterBtn: '稍后再说'
  },
  'en': {
    appName: 'ZhiJi', appDesc: 'Whispers of ancient wisdom, guiding your future',
    ageVerify: { title: 'Age Verification', message: 'This service involves traditional cultural interpretation and life advice. To protect minors, please confirm you are 18 or older.', confirm: 'I am 18 or older', reject: 'Under 18', terms: 'By continuing, you agree to our Terms of Service and Privacy Policy' },
    account: {
      title: 'Account', subtitle: 'Manage your membership and orders',
      currentTier: 'Current Tier', status: 'Status', expires: 'Expires', dailyLimit: 'Daily Limit', unlimited: 'Unlimited',
      active: 'Active', expiring: 'Expiring Soon', expired: 'Expired', renewReminder: 'Please renew to avoid service interruption',
      noMembership: 'No active membership', viewPlans: 'View Plans',
      creditsBalance: 'Credits Balance', credits: 'Credits', creditsDesc: 'Credits are used to pay for individual AI readings',
      orderHistory: 'Order History', noOrders: 'No orders yet',
      amount: 'Amount', date: 'Date',
      statusPaid: 'Paid', statusPending: 'Pending', statusRefunded: 'Refunded',
      requestRefund: 'Request Refund', confirmRefund: 'Are you sure you want to refund this order?', refundFailed: 'Refund failed',
      managePlan: 'Manage Plan', backHome: 'Back to Home'
    },
    features: 'Features', contact: 'Contact', login: 'Login', start: 'Start',
    chat: { inputPlaceholder: 'Ask your question...', send: 'Send', newChat: 'New Chat', guessYouWant: 'You Might Ask', tryAsking: 'Try asking:', loading: 'Consulting the spirits...', selectModule: 'Select Feature', profile: 'Profile', uploadImage: 'Upload Image', voiceInput: 'Voice Input', copy: 'Copy', retry: 'Retry', copied: 'Copied', you: 'You', aiDisclaimer: 'Above content is AI-generated for entertainment only, not professional advice. For major decisions, consult a qualified professional.', usageReminderTitle: 'Take a Break', usageReminderText: 'You have used multiple readings. Consider taking a short break to refresh your mind.', remainingChats: 'Today remaining', upgradeNow: 'Upgrade', continueUsing: 'Continue' },
    export: {
      title: 'Export Conversation', close: 'Close',
      selectedCount: '{count} / {total} messages selected',
      searchPlaceholder: 'Search messages...', clearSearch: 'Clear search',
      roleAll: 'All', roleUser: 'Me', roleAi: 'AI',
      sortAsc: 'Oldest first', sortDesc: 'Newest first', batch: 'Batch',
      selectAll: 'Select all', deselectAll: 'Deselect all', invert: 'Invert', clearSelection: 'Clear',
      noMatch: 'No matching messages', noMessages: 'No messages to export',
      format: 'Format', formatImage: 'Image', formatText: 'Text', includeMeta: 'Include metadata',
      exporting: 'Generating...', exportButton: 'Export {count} messages', selectFirst: 'Select messages to export',
      kbdHint: '⌘F search · ⌘A select all · Esc close',
      noSelection: 'Please select messages to export', timeout: 'Image generation timed out, please retry'
    },
    account: { title: 'Account Center', subtitle: 'Manage your membership and orders', currentTier: 'Current Tier', status: 'Status', expires: 'Expires', dailyLimit: 'Daily Limit', unlimited: 'Unlimited', active: 'Active', expiring: 'Expiring Soon', expired: 'Expired', renewReminder: 'Please renew to avoid interruption', noMembership: 'No active subscription', viewPlans: 'View Plans', creditsBalance: 'Credits Balance', credits: 'credits', creditsDesc: 'Credits are used for one-time readings', orderHistory: 'Order History', noOrders: 'No orders yet', amount: 'Amount', date: 'Date', statusPaid: 'Paid', statusPending: 'Pending', statusRefunded: 'Refunded', requestRefund: 'Request Refund', confirmRefund: 'Confirm refund request?', refundFailed: 'Refund failed', managePlan: 'Manage Plan', backHome: 'Back to Home' },
    contact: { title: 'Contact Us', subtitle: 'Multiple ways to reach us', backHome: 'Back to Home', wechatTitle: 'WeChat Support', wechatDesc: 'Scan QR or search ID', scanQR: 'Scan QR to add', wechatId: 'WeChat ID', copy: 'Copy', copied: 'Copied', emailTitle: 'Email', emailDesc: 'Send us an email', otherMethods: 'Other Methods', faq: 'FAQ', faq1Q: 'How to upgrade?', faq1A: 'Choose a plan on the pricing page and pay via Alipay, WeChat or card to activate instantly.', faq2Q: 'How do credits work?', faq2A: 'Credits are used for one-time readings. They never expire.', faq3Q: 'How to refund?', faq3A: 'Visit Account Center, unused plans within 7 days are refundable.', faq4Q: 'Supported languages?', faq4A: 'We support 12 languages including Chinese, English, Japanese, Korean, Spanish, etc. AI auto-responds in your language.', businessHours: 'Business Hours', hoursDetail: 'Mon-Sun 9:00 - 22:00 (UTC+8)' },
    profile: { selectProfile: 'Select Profile', createProfile: 'Create Profile', editProfile: 'Edit Profile', name: 'Name', birthday: 'Birthday', birthTime: 'Birth Time', gender: 'Gender', male: 'Male', female: 'Female', save: 'Save', cancel: 'Cancel', delete: 'Delete', confirmDelete: 'Are you sure you want to delete this profile?', create: 'Create', selectAvatar: 'Select Avatar', required: '*', timePlaceholder: 'Select Birth Time' },
    imageUpload: { title: '📸 Upload Image', invalidType: 'Please upload an image file (JPG, PNG, GIF, WebP)', fileTooLarge: 'Image size cannot exceed 5MB', notSupported: 'Current module does not support image upload', supportedModules: 'Supported: Palmistry, Tarot, Dreams, Feng Shui, Zodiac', dropText: 'Click or drag image here', dropHint: 'Supports JPG, PNG, GIF, WebP (max 5MB)', tipPalm: '💡 Tip: Upload a clear photo of your palm, facing up, with even lighting', tipTarot: '💡 Tip: Ensure the Tarot card image is clear and complete', tipDream: '💡 Tip: You can upload images or symbols related to your dream', tipGeneral: '💡 Tip: Upload clear images for more accurate readings', uploading: 'Uploading...', analyze: 'Start Reading', failed: "Image analysis failed, please try again later"},
    home: { 
      heroTitle: 'Whispers of ancient wisdom<br/>Guiding your future', 
      heroSubtitle: '"Those who know the signs, notice the subtle movements,<br/>are the first to see fortune"<br/>Seek clarity, discover your path, find your true self', 
      startBtn: 'Start Exploring', 
      feature1: 'Anytime Anywhere', 
      feature2: '19+ Readings', 
      feature3: 'Accurate Insights', 
      exploreServices: 'Explore Services', 
      questionTitle: 'Have questions? Ask me anytime', 
      questionSubtitle: 'ZhiJi combines ancient wisdom with modern AI to answer you',
      footer: '© 2026 ZhiJi · Ancient Wisdom, Modern Interpretation',
      features: { title: 'Harmonize Space, Unleash Potential', desc: 'Through Feng Shui wisdom, make your home a source of harmony and success.', btn: 'Start' }, bazi: { title: 'Bazi Decoding, Explore Destiny', desc: 'Unlock the code of life.', btn: 'Start' }, palm: { title: 'Destiny in Palm Lines', desc: 'Palmistry holds the blueprint of your life story.', btn: 'Start' }, dream: { title: 'Turn Dreams into Life Insights', desc: 'Every dream carries a message.', btn: 'Start' }, community: 'Community Stories', askPlaceholder: 'Is now a good time to change jobs?', askBtn: 'Ask' },
    language: { title: 'Select Language', current: 'Current Language', switch: 'Switch Language' },
    today: 'Today', yesterday: 'Yesterday', back: 'Back', home: 'Home', loading: 'Loading...', error: 'Sorry, an error occurred. Please try again later.', success: 'Success',
    upgrade: 'Upgrade', chats: ' chats', privacyPolicy: 'Privacy Policy',
    mbtiDiscover: 'Discover Your True Self', mbtiPopupDesc: 'MBTI personality test to help you understand your traits and discover hidden strengths',
    takeTestNow: 'Take Test Now', maybeLater: 'Maybe Later',
    wechatAddTitle: 'Add WeChat Support', wechatAddDesc: 'Scan QR or add WeChat to contact support, transfer to top up',
    wechatId: 'WeChat ID', notConfigured: 'Not configured', wechatNote: 'Include your account ID in the transfer note',
    copyWechatId: 'Copy WeChat ID',
    searchPlaceholder: 'Search...', gotIt: 'Got it',
    modules: { bazi: 'Bazi', baziDesc: 'Birth Chart Analysis', fengshui: 'Feng Shui', fengshuiDesc: 'Feng Shui Consultation', tarot: 'Tarot', tarotDesc: 'Tarot Divination', palm: 'Palmistry', palmDesc: 'Palm Reading', dream: 'Dream', dreamDesc: 'Dream Interpretation', zodiac: 'Zodiac', zodiacDesc: 'Horoscope', mbti: 'MBTI', mbtiDesc: 'Personality Test', draw: 'Divination', drawDesc: 'Fate Drawing', huangdi: 'Huangdi', huangdiDesc: 'Wellness Wisdom', lifenumber: 'Life Number', lifenumberDesc: 'Numerology', ziwei: 'Ziwei', ziweiDesc: 'Astrology', zhouyi: 'Zhouyi', zhouyiDesc: 'I Ching', naming: 'Naming', namingDesc: 'Name Analysis', marriage: 'Marriage', marriageDesc: 'Matchmaking', company: 'Company Name', companyDesc: 'Business Naming', luckyday: 'Lucky Day', luckydayDesc: 'Auspicous Dates', digital: 'Numerology', digitalDesc: 'Number Analysis', daodejing: 'Tao Te Ching', daodejingDesc: 'Classic Wisdom', question: 'Divination', questionDesc: 'I Ching Reading' },
    limitTitle: 'Daily chat limit reached',
    limitDesc: 'Free users have used all 10 daily conversations.',
    limitScan: 'Scan QR to add support, top up for unlimited use',
    viewUpgrade: 'View Plans',
    maybeLaterBtn: 'Maybe Later'
  },
  'ja': {
    appName: '知幾', appDesc: '古からの知恵があなたの未来を導く',
    ageVerify: { title: '年齢確認', message: '本サービスには伝統的な文化解読と人生アドバイスが含まれます。未成年者を保護するため、18歳以上であることをご確認ください。', confirm: '18歳以上です', reject: '18歳未満です', terms: '続行することで、利用規約とプライバシーポリシーに同意したものとみなされます' },
    features: '機能', contact: 'お問い合わせ', login: 'ログイン', start: '始める',
    chat: { inputPlaceholder: '質問を入力...', send: '送信', newChat: '新規チャット', guessYouWant: 'おすすめの質問', tryAsking: '聞いてみる:', loading: '天機を開いています...', selectModule: '機能を選択', profile: 'プロフィール', uploadImage: '画像をアップロード', voiceInput: '音声入力', copy: 'コピー', retry: '再試行', copied: 'コピーしました', you: 'あなた', aiDisclaimer: '上記は AI が生成したコンテンツであり、娱乐のみを目的としています。専門家の助言ではありません。重要な決定は専門家にご相談ください。', usageReminderTitle: '休憩しましょう', usageReminderText: '複数回の鑑定をご利用いただきました。少し休憩して心を落ち着けてから続けてください。', remainingChats: '本日残り', upgradeNow: 'アップグレード', continueUsing: '続ける' },
    export: {
      title: '会話をエクスポート', close: '閉じる',
      selectedCount: '{total} 件中 {count} 件を選択',
      searchPlaceholder: 'メッセージを検索...', clearSearch: '検索をクリア',
      roleAll: 'すべて', roleUser: '私', roleAi: 'AI',
      sortAsc: '古い順', sortDesc: '新しい順', batch: '一括',
      selectAll: 'すべて選択', deselectAll: '選択解除', invert: '反転', clearSelection: 'クリア',
      noMatch: '一致するメッセージがありません', noMessages: 'エクスポートするメッセージがありません',
      format: '形式', formatImage: '画像', formatText: 'テキスト', includeMeta: 'メタ情報を含める',
      exporting: '生成中...', exportButton: '{count} 件をエクスポート', selectFirst: 'エクスポートするメッセージを選択してください',
      kbdHint: '⌘F 検索 · ⌘A 全選択 · Esc 閉じる',
      noSelection: 'エクスポートするメッセージを選択してください', timeout: '画像の生成がタイムアウトしました。再試行してください'
    },
    account: { title: 'アカウント', subtitle: 'メンバーシップと注文を管理', currentTier: '現在のランク', status: 'ステータス', expires: '有効期限', dailyLimit: '日次制限', unlimited: '無制限', active: '有効', expiring: 'まもなく期限切れ', expired: '期限切れ', renewReminder: '中断を避けるため更新してください', noMembership: '有効なサブスクリプションがありません', viewPlans: 'プランを見る', creditsBalance: 'クレジット残高', credits: 'クレジット', creditsDesc: 'クレジットは単発鑑定に使用されます', orderHistory: '注文履歴', noOrders: '注文がありません', amount: '金額', date: '日付', statusPaid: '支払済み', statusPending: '保留中', statusRefunded: '返金済み', requestRefund: '返金申請', confirmRefund: '返金申請を確認しますか？', refundFailed: '返金失敗', managePlan: 'プラン管理', backHome: 'ホームへ' },
    contact: { title: 'お問い合わせ', subtitle: 'お問い合わせ方法', backHome: 'ホームへ', wechatTitle: 'WeChat サポート', wechatDesc: 'QRスキャンまたは ID 検索', scanQR: 'QRをスキャン', wechatId: 'WeChat ID', copy: 'コピー', copied: 'コピーしました', emailTitle: 'メール', emailDesc: 'メールをお送りください', otherMethods: 'その他の方法', faq: 'よくある質問', faq1Q: 'アップグレード方法は？', faq1A: '料金ページでプランを選び、Alipay、WeChat、カードで支払うとすぐに有効になります。', faq2Q: 'クレジットの仕組みは？', faq2A: 'クレジットは単発鑑定に使用されます。期限切れはありません。', faq3Q: '返金方法は？', faq3A: 'アカウントセンターで注文を確認、7日以内の未使用プランは返金可能です。', faq4Q: '対応言語は？', faq4A: '中国語、英語、日本語、韓国語、スペイン語など12言語に対応。AIが自動であなたの言語で返答します。', businessHours: '営業時間', hoursDetail: '月-日 9:00 - 22:00 (UTC+8)' },
    profile: { selectProfile: 'プロフィールを選択', createProfile: '新規作成', editProfile: '編集', name: '名前', birthday: '生年月日', birthTime: '生まれの時間', gender: '性別', male: '男', female: '女', save: '保存', cancel: 'キャンセル', delete: '削除', confirmDelete: 'このプロフィールを削除しますか？', create: '作成', selectAvatar: 'アバターを選択', required: '*', timePlaceholder: '生まれの時間を選択' },
    imageUpload: { title: '📸 画像をアップロード', invalidType: '画像ファイルをアップロードしてください (JPG, PNG, GIF, WebP)', fileTooLarge: '画像サイズは5MBを超えることはできません', notSupported: '現在のモジュールは画像アップロードをサポートしていません', supportedModules: '対応：手相、タロット、夢、風水、星座', dropText: 'クリックまたは画像をここにドラッグ', dropHint: 'JPG, PNG, GIF, WebP対応 (最大5MB)', tipPalm: '💡 ヒント：鮮明な手の写真をアップロードしてください', tipTarot: '💡 ヒント：タロットカードの画像が鮮明で完全であることを確認してください', tipDream: '💡 ヒント：夢に関連する画像や記号をアップロードできます', tipGeneral: '💡 ヒント：鮮明な画像をアップロードすると、より正確な解釈が得られます', uploading: 'アップロード中...', analyze: '解釈を開始', failed: "画像の解析に失敗しました。しばらくしてからもう一度お試しください。"},
    home: { 
      heroTitle: '古からの知恵の囁き<br/>あなたの未来を導く', 
      heroSubtitle: '"幾者 Bradley、微，吉之先見者也"<br/>明確さを求め、運命を発見し、真の自分を見つける', 
      startBtn: '探索を始める', 
      feature1: 'いつでもどこでも', 
      feature2: '19+占術', 
      feature3: '正確な解釈', 
      exploreServices: 'サービスを探索', 
      questionTitle: '質問がありますか？ 언제でも聞いてください', 
      questionSubtitle: '知幾は古代の知恵と現代AIを組み合わせてあなたにお答えします',
      footer: '© 2026 知幾 · 古代の知恵、現代の解釈',
      features: { title: '空間を調和させ、潜在能力を引き出す', desc: '風水の知恵を通じて、あなたの家を調和と成功の源にします。', btn: '始める' }, bazi: { title: '八字を解く、運命を探る', desc: '人生のマスターコードを明らかにする。', btn: '始める' }, palm: { title: '掌紋の運命', desc: '手相は人生的故事の青写真を持っています。', btn: '始める' }, dream: { title: '夢を人生の洞察に変える', desc: 'すべての夢はメッセージを持っています。', btn: '始める' }, community: 'コミュニティストーリー', askPlaceholder: '今、仕事を変えるべきですか？', askBtn: '聞く' },
    language: { title: '言語を選択', current: '現在の言語', switch: '言語を切り替え' },
    today: '今日', yesterday: '昨日', back: '戻る', home: 'ホーム', loading: '読み込み中...', error: 'エラーが発生しました。', success: '成功',
    upgrade: 'アップグレード', chats: ' 回', privacyPolicy: 'プライバシー',
    mbtiDiscover: '本当の自分を発見する', mbtiPopupDesc: 'MBTI職業性格テストで、あなたの性格特性と潜在的な強みを発見しましょう',
    takeTestNow: '今すぐテスト', maybeLater: '後で',
    wechatAddTitle: 'カスタマー WeChat を追加', wechatAddDesc: 'QRスキャンまたは WeChat でサポートに連絡、送金でチャージ',
    wechatId: 'WeChat ID', notConfigured: '未設定', wechatNote: '送金時にアカウントIDをご記入ください',
    copyWechatId: 'WeChat IDをコピー',
    searchPlaceholder: '検索...', gotIt: '了解',
    modules: { bazi: '八字', baziDesc: '出生八字分析', fengshui: '风水', fengshuiDesc: '风水コンサルティング', tarot: 'タロット', tarotDesc: 'タロット占術', palm: '手相', palmDesc: '手相診断', dream: '夢', dreamDesc: '夢解釈', zodiac: '星座', zodiacDesc: '星座運勢', mbti: 'MBTI', mbtiDesc: '性格テスト', draw: 'おみくじ', drawDesc: '占いです', huangdi: '黄帝内経', huangdiDesc: '養生智慧', lifenumber: '生命数', lifenumberDesc: '数秘術', ziwei: '紫微斗数', ziweiDesc: '命盤分析', zhouyi: '周易', zhouyiDesc: '易経占術', naming: '命名', namingDesc: '姓名分析', marriage: '婚配', marriageDesc: '相性診断', company: '会社名', companyDesc: 'ビジネス命名', luckyday: '吉日', luckydayDesc: '開運日', digital: '数字命理', digitalDesc: '数字分析', daodejing: '道德経', daodejingDesc: '古典智慧', question: '占卦', questionDesc: '易経占断' },
    limitTitle: '本日の会話回数が上限に達しました',
    limitDesc: '無料ユーザーは本日の10回を使い切りました。',
    limitScan: 'QRスキャンでサポート追加、チャージで無制限利用',
    viewUpgrade: 'プランを見る',
    maybeLaterBtn: '後で'
  },
  'ko': {
    appName: '지기', appDesc: '고대의 지혜가 당신의 미래를 이끕니다',
    ageVerify: { title: '나이 확인', message: '이 서비스는 전통 문화 해석과 인생 조언을 포함합니다. 미성년자를 보호하기 위해 18세 이상인지 확인해 주세요.', confirm: '18세 이상입니다', reject: '18세 미만', terms: '계속 진행하면 서비스 약관 및 개인정보 처리방침에 동의하는 것으로 간주됩니다' },    features: '기능', contact: '문의하기', login: '로그인', start: '시작',
    chat: { inputPlaceholder: '질문을 입력하세요...', send: '보내기', newChat: '새 채팅', guessYouWant: '추천 질문', tryAsking: '다양한 질문:', loading: '천기를 듣고 있습니다...', selectModule: '기능 선택', profile: '프로필', uploadImage: '이미지 업로드', voiceInput: '음성 입력', copy: '복사', retry: '다시 시도', copied: '복사됨', you: '당신', aiDisclaimer: '위 내용은 AI가 생성한娱乐 콘텐츠이며 전문적인 조언이 아닙니다. 중요한 결정은 전문가와 상의하세요.', usageReminderTitle: '잠시 쉬어가세요', usageReminderText: '여러 번의 상담을 이용하셨습니다. 잠시 휴식을 취하신 후 계속해 주세요.', remainingChats: '오늘 남은 횟수', upgradeNow: '업그레이드', continueUsing: '계속' },
    export: {
      title: '대화 내보내기', close: '닫기',
      selectedCount: '{total}개 중 {count}개 선택됨',
      searchPlaceholder: '메시지 검색...', clearSearch: '검색 지우기',
      roleAll: '전체', roleUser: '나', roleAi: 'AI',
      sortAsc: '오래된 순', sortDesc: '최신 순', batch: '일괄',
      selectAll: '전체 선택', deselectAll: '선택 해제', invert: '반전', clearSelection: '지우기',
      noMatch: '일치하는 메시지가 없습니다', noMessages: '내보낼 메시지가 없습니다',
      format: '형식', formatImage: '이미지', formatText: '텍스트', includeMeta: '메타 정보 포함',
      exporting: '생성 중...', exportButton: '{count}개 메시지 내보내기', selectFirst: '내보낼 메시지를 선택하세요',
      kbdHint: '⌘F 검색 · ⌘A 전체 선택 · Esc 닫기',
      noSelection: '내보낼 메시지를 선택하세요', timeout: '이미지 생성 시간이 초과되었습니다. 다시 시도하세요'
    },
    account: { title: '계정 센터', subtitle: '멤버십과 주문 관리', currentTier: '현재 등급', status: '상태', expires: '만료일', dailyLimit: '일일 한도', unlimited: '무제한', active: '활성', expiring: '곧 만료', expired: '만료됨', renewReminder: '중단을 피하려면 갱신하세요', noMembership: '활성 구독 없음', viewPlans: '플랜 보기', creditsBalance: '크레딧 잔액', credits: '크레딧', creditsDesc: '크레딧은 일회성 상담에 사용됩니다', orderHistory: '주문 내역', noOrders: '주문 없음', amount: '금액', date: '날짜', statusPaid: '결제됨', statusPending: '대기 중', statusRefunded: '환불됨', requestRefund: '환불 신청', confirmRefund: '환불 신청을 확인하시겠습니까?', refundFailed: '환불 실패', managePlan: '플랜 관리', backHome: '홈으로' },
    contact: { title: '문의하기', subtitle: '다양한 방법으로 연락', backHome: '홈으로', wechatTitle: 'WeChat 지원', wechatDesc: 'QR 스캔 또는 ID 검색', scanQR: 'QR 스캔하여 추가', wechatId: 'WeChat ID', copy: '복사', copied: '복사됨', emailTitle: '이메일', emailDesc: '이메일을 보내주세요', otherMethods: '다른 방법', faq: '자주 묻는 질문', faq1Q: '업그레이드 방법?', faq1A: '가격 페이지에서 플랜을 선택하고 Alipay, WeChat, 카드로 결제하면 즉시 활성화됩니다.', faq2Q: '크레딧 사용법?', faq2A: '크레딧은 일회성 상담에 사용되며 만료되지 않습니다.', faq3Q: '환불 방법?', faq3A: '계정 센터에서 주문 확인, 7일 이내 미사용 플랜은 환불 가능.', faq4Q: '지원 언어?', faq4A: '중국어, 영어, 일본어, 한국어, 스페인어 등 12개 언어 지원. AI가 자동으로 사용자의 언어로 응답합니다.', businessHours: '영업 시간', hoursDetail: '월-일 9:00 - 22:00 (UTC+8)' },
    profile: { selectProfile: '프로필 선택', createProfile: '새 프로필', editProfile: '프로필 수정', name: '이름', birthday: '생년월일', birthTime: '태어난 시간', gender: '성별', male: '남', female: '여', save: '저장', cancel: '취소', delete: '삭제', confirmDelete: '이 프로필을 삭제하시겠습니까?', create: '만들기', selectAvatar: '아바타 선택', required: '*', timePlaceholder: '태어난 시간 선택' },
    imageUpload: { title: '📸 이미지 업로드', invalidType: '이미지 파일을 업로드하세요 (JPG, PNG, GIF, WebP)', fileTooLarge: '이미지 크기는 5MB를 초과할 수 없습니다', notSupported: '현재 모듈은 이미지 업로드를 지원하지 않습니다', supportedModules: '지원: 손금, 타로, 꿈, 풍수, 별자리', dropText: '클릭하거나 이미지를 여기로 드래그', dropHint: 'JPG, PNG, GIF, WebP 지원 (최대 5MB)', tipPalm: '💡 팁: 명확한 손바닥 사진을アップロードしてください', tipTarot: '💡 팁: 타로 카드 이미지가 선명하고 완전한지 확인하세요', tipDream: '💡 팁: 꿈과 관련된 이미지를 업로드할 수 있습니다', tipGeneral: '💡 팁: 더 정확한 해석을 위해 선명한 이미지를 업로드하세요', uploading: '업로드 중...', analyze: '해석 시작', failed: "이미지 분석에 실패했습니다. 잠시 후 다시 시도해 주세요."},
    home: { 
      heroTitle: '고대 지혜의 속삭임<br/>당신의 미래를 이끈다', 
      heroSubtitle: '"几者 Bradley、微, 吉之先見者也"<br/>명확성을 추구하고, 운명을 발견하고, 진정한 나를 찾으세요', 
      startBtn: '탐험 시작', 
      feature1: '언제 어디서나', 
      feature2: '19+ 占術', 
      feature3: '정확한 해설', 
      exploreServices: '서비스 탐색', 
      questionTitle: '질문이 있으신가요? 언제든 물어보세요', 
      questionSubtitle: '지기는 고대 지혜와 현대 AI를 결합하여 당신에게 답변합니다',
      footer: '© 2026지기 · 고대 지혜, 현대적 해석',
      features: { title: '공간을 조화시키고 잠재력을 끌어낸다', desc: '풍수의 지혜를 통해 당신의 집을 조화와 성공의 원천으로 만듭니다.', btn: '시작' }, bazi: { title: '팔자 解, 운명 탐구', desc: '인생의 비밀이 담긴 코드을 밝히다.', btn: '시작' }, palm: { title: '손금의 운명', desc: '수상은 삶 이야기의 청사진을 담고 있습니다.', btn: '시작' }, dream: { title: ' dreams을 삶의 통찰력으로', desc: '모든 꿈은 메시지를 담고 있습니다.', btn: '시작' }, community: '커뮤니티 스토리', askPlaceholder: '지금 직장을 바꾸는 것이 좋은가요?', askBtn: '묻기' },
    language: { title: '언어 선택', current: '현재 언어', switch: '언어 변경' },
    today: '오늘', yesterday: '어제', back: '뒤로', home: '홈', loading: '로딩 중...', error: '오류가 발생했습니다.', success: '성공',
    upgrade: '업그레이드', chats: ' 회', privacyPolicy: '개인정보',
    mbtiDiscover: '진정한 나를 발견하다', mbtiPopupDesc: 'MBTI 직업 성격 테스트로 성격 특성과 잠재력을 발견하세요',
    takeTestNow: '지금 테스트', maybeLater: '나중에',
    wechatAddTitle: '고객 WeChat 추가', wechatAddDesc: 'QR 스캔 또는 WeChat으로 지원팀에 연락, 송금으로 충전',
    wechatId: 'WeChat ID', notConfigured: '설정 안 됨', wechatNote: '송금 시 계정 ID를 메모에 남겨주세요',
    copyWechatId: 'WeChat ID 복사',
    searchPlaceholder: '검색...', gotIt: '알겠습니다',
    modules: { bazi: '팔자', baziDesc: '생辰팔자 분석', fengshui: '풍수', fengshuiDesc: '풍수 컨설팅', tarot: '타로', tarotDesc: '타로 점술', palm: '수상', palmDesc: '수상rivistry', dream: '꿈', dreamDesc: '꿈해석', zodiac: '별자리', zodiacDesc: '운세', mbti: 'MBTI', mbtiDesc: '성격 테스트', draw: '점签', drawDesc: '운세 뽑기', huangdi: '황제내경', huangdiDesc: '건강 지혜', lifenumber: '생명수', lifenumberDesc: '수비술', ziwei: '자미투수', ziweiDesc: '명판 분석', zhouyi: '주역', zhouyiDesc: '주역 점술', naming: '이름짓기', namingDesc: '성명 분석', marriage: '혼配', marriageDesc: '궁합', company: '회사이름', companyDesc: '비즈니스 이름짓기', luckyday: '길일', luckydayDesc: '복스러운 날', digital: '숫자역리', digitalDesc: '숫자 분석', daodejing: '도덕경', daodejingDesc: '고전 지혜', question: '점卦', questionDesc: '주역 점치기' },
    limitTitle: '오늘의 대화 횟수가 모두 소진되었습니다',
    limitDesc: '무료 사용자는 오늘의 10회 대화를 모두 사용했습니다.',
    limitScan: 'QR 스캔으로 지원팀 추가, 충전으로 무제한 사용',
    viewUpgrade: '플랜 보기',
    maybeLaterBtn: '나중에'
  },
  'es': {
    appName: 'ZhiJi', appDesc: 'Susurros de sabiduría antigua guiando tu futuro',
    ageVerify: { title: "Verificación de edad", message: "Este servicio incluye interpretación cultural tradicional y consejos de vida. Para proteger a los menores, confirma que tienes 18 años o más.", confirm: "Tengo 18 años o más", reject: "Soy menor de 18 años", terms: "Al continuar, aceptas nuestros Términos del Servicio y Política de Privacidad" },
    account: { title: "Centro de Cuenta", subtitle: "Gestiona tu membresía y pedidos", currentTier: "Nivel Actual", status: "Estado", expires: "Expira", dailyLimit: "Límite Diario", unlimited: "Ilimitado", active: "Activo", expiring: "Por Expirar", expired: "Expirado", renewReminder: "Renueva para evitar la interrupción del servicio", noMembership: "Sin suscripción activa", viewPlans: "Ver Planes", creditsBalance: "Saldo de Créditos", credits: "Créditos", creditsDesc: "Los créditos se usan para lecturas individuales", orderHistory: "Historial de Pedidos", noOrders: "Aún no hay pedidos", amount: "Importe", date: "Fecha", statusPaid: "Pagado", statusPending: "Pendiente", statusRefunded: "Reembolsado", requestRefund: "Solicitar Reembolso", confirmRefund: "¿Confirmas la solicitud de reembolso?", refundFailed: "Reembolso fallido", managePlan: "Gestionar Plan", backHome: "Volver al Inicio" },
    features: 'Funciones', contact: 'Contacto', login: 'Iniciar sesión', start: 'Comenzar',
    chat: { inputPlaceholder: 'Escribe tu pregunta...', send: 'Enviar', newChat: 'Nuevo chat', guessYouWant: 'Quizás quieras preguntar', tryAsking: 'Intenta preguntar:', loading: 'Consultando los espíritus...', selectModule: 'Seleccionar función', profile: 'Perfil', uploadImage: 'Subir imagen', voiceInput: 'Entrada de voz', copy: 'Copiar', retry: 'Reintentar', copied: 'Copiado', you: 'Tú' },
    export: {
      title: 'Exportar conversación', close: 'Cerrar',
      selectedCount: '{count} de {total} mensajes seleccionados',
      searchPlaceholder: 'Buscar mensajes...', clearSearch: 'Limpiar búsqueda',
      roleAll: 'Todos', roleUser: 'Yo', roleAi: 'IA',
      sortAsc: 'Más antiguos', sortDesc: 'Más recientes', batch: 'Lote',
      selectAll: 'Seleccionar todo', deselectAll: 'Deseleccionar', invert: 'Invertir', clearSelection: 'Limpiar',
      noMatch: 'No hay mensajes coincidentes', noMessages: 'No hay mensajes para exportar',
      format: 'Formato', formatImage: 'Imagen', formatText: 'Texto', includeMeta: 'Incluir metadatos',
      exporting: 'Generando...', exportButton: 'Exportar {count} mensajes', selectFirst: 'Selecciona los mensajes a exportar',
      kbdHint: '⌘F buscar · ⌘A seleccionar todo · Esc cerrar',
      noSelection: 'Selecciona los mensajes a exportar', timeout: 'Se agotó el tiempo de generación, inténtalo de nuevo'
    },
    profile: { selectProfile: 'Seleccionar perfil', createProfile: 'Crear perfil', editProfile: 'Editar perfil', name: 'Nombre', birthday: 'Fecha de nacimiento', birthTime: 'Hora de nacimiento', gender: 'Género', male: 'Hombre', female: 'Mujer', save: 'Guardar', cancel: 'Cancelar', delete: 'Eliminar', confirmDelete: '¿Estás seguro de que deseas eliminar este perfil?', create: 'Crear', selectAvatar: 'Seleccionar avatar', required: '*', timePlaceholder: 'Seleccionar hora de nacimiento' },
    imageUpload: { title: '📸 Subir imagen', invalidType: 'Por favor sube un archivo de imagen (JPG, PNG, GIF, WebP)', fileTooLarge: 'El tamaño de la imagen no puede exceder 5MB', notSupported: 'El módulo actual no soporta subida de imágenes', supportedModules: 'Soportado: Quiromancia, Tarot, Sueños, Feng Shui, Zodiaco', dropText: 'Haz clic o arrastra la imagen aquí', dropHint: 'Soporta JPG, PNG, GIF, WebP (máx 5MB)', tipPalm: '💡 Sugerencia: Sube una foto clara de tu palma', tipTarot: '💡 Sugerencia: Asegúrate de que la imagen del tarot sea clara', tipDream: '💡 Sugerencia: Puedes subir imágenes relacionadas con tu sueño', tipGeneral: '💡 Sugerencia: Sube imágenes claras para lecturas más precisas', uploading: 'Subiendo...', analyze: 'Comenzar lectura', failed: "El análisis de la imagen falló, por favor inténtalo de nuevo más tarde"},
    home: { 
      heroTitle: 'Susurros de sabiduría antigua<br/>Guiando tu futuro', 
      heroSubtitle: '"Aquellos que conocen las señales, notan los movimientos sutiles,<br/>son los primeros en ver la fortuna"<br/>Busca claridad, descubre tu camino, encuentra tu verdadero yo', 
      startBtn: 'Comenzar Exploración', 
      feature1: 'En cualquier momento y lugar', 
      feature2: '19+ Lecturas', 
      feature3: 'Interpretaciones precisas', 
      exploreServices: 'Explorar Servicios', 
      questionTitle: '¿Tienes preguntas? Pregúntame cuando quieras', 
      questionSubtitle: 'ZhiJi combina sabiduría antigua con IA moderna para responderte',
      footer: '© 2026 ZhiJi · Sabiduría Antigua, Interpretación Moderna',
      features: { title: 'Armoniza el espacio, libera el potencial', desc: 'A través de la sabiduría del Feng Shui, haz de tu hogar una fuente de armonía y éxito.', btn: 'Comenzar' }, bazi: { title: 'Descifra el Bazi, Explora el Destino', desc: 'Desbloquea el código de la vida.', btn: 'Comenzar' }, palm: { title: 'Destino en las líneas de la mano', desc: 'La quiromancia contiene el blueprint de tu historia.', btn: 'Comenzar' }, dream: { title: 'Transforma los sueños en conocimientos vitales', desc: 'Cada sueño porta un mensaje.', btn: 'Comenzar' }, community: 'Historias de la comunidad', askPlaceholder: '¿Es buen momento para cambiar de trabajo?', askBtn: 'Preguntar' },
    language: { title: 'Seleccionar idioma', current: 'Idioma actual', switch: 'Cambiar idioma' },
    today: 'Hoy', yesterday: 'Ayer', back: 'Volver', home: 'Inicio', loading: 'Cargando...', error: 'Lo sentimos, ocurrió un error.', success: 'Éxito',
    modules: { bazi: 'Bazi', baziDesc: 'Análisis del carta astral', fengshui: 'Feng Shui', fengshuiDesc: 'Consultoría Feng Shui', tarot: 'Tarot', tarotDesc: 'Adivinación Tarot', palm: 'Quiromancia', palmDesc: 'Lectura de mano', dream: 'Sueños', dreamDesc: 'Interpretación de sueños', zodiac: 'Zodiaco', zodiacDesc: 'Horóscopo', mbti: 'MBTI', mbtiDesc: 'Test de personalidad', draw: 'Sorteo', drawDesc: 'Adivinación', huangdi: 'Huangdi', huangdiDesc: 'Sabiduría Wellness', lifenumber: 'Número de vida', lifenumberDesc: 'Numerología', ziwei: 'Ziwei', ziweiDesc: 'Astrología china', zhouyi: 'Zhouyi', zhouyiDesc: 'I Ching', naming: 'Nombramiento', namingDesc: 'Análisis de nombre', marriage: 'Matrimonio', marriageDesc: 'Compatibilidad', company: 'Nombre empresa', companyDesc: 'Nombres comerciales', luckyday: 'Día afortunado', luckydayDesc: 'Fechas favorables', digital: 'Numerología', digitalDesc: 'Análisis de números', daodejing: 'Tao Te Ching', daodejingDesc: 'Sabiduría clásica', question: 'Adivinación', questionDesc: 'Lectura I Ching' },
    upgrade: 'Actualizar',
    chats: ' veces',
    privacyPolicy: 'Privacidad',
    mbtiDiscover: 'Descubre tu verdadero yo',
    mbtiPopupDesc: 'Test de personalidad MBTI para entender tus rasgos y descubrir fortalezas ocultas',
    takeTestNow: 'Realizar test',
    maybeLater: 'Más tarde',
    wechatAddTitle: 'Añadir soporte WeChat',
    wechatAddDesc: 'Escanea QR o añade WeChat para contactar, transfiere para recargar',
    wechatId: 'ID WeChat',
    notConfigured: 'No configurado',
    wechatNote: 'Incluye tu ID de cuenta en la transferencia',
    copyWechatId: 'Copiar ID WeChat',
    searchPlaceholder: 'Buscar...',
    gotIt: 'Entendido',
  
    limitTitle: 'Límite diario de chat alcanzado',
    limitDesc: 'Los usuarios gratuitos han usado las 10 conversaciones diarias.',
    limitScan: 'Escanea QR para añadir soporte, recarga para uso ilimitado',
    viewUpgrade: 'Ver planes',
    maybeLaterBtn: 'Más tarde'
  },
  'it': {
    appName: 'ZhiJi', appDesc: 'Sussurri di saggezza antica guidano il tuo futuro',
    ageVerify: { title: "Verifica dell'età", message: "Questo servizio include interpretazione culturale tradizionale e consigli sulla vita. Per proteggere i minori, conferma di avere almeno 18 anni.", confirm: "Ho almeno 18 anni", reject: "Sono minorenne", terms: "Continuando accetti i nostri Termini di Servizio e la Privacy Policy" },
    account: { title: "Centro Account", subtitle: "Gestisci abbonamento e ordini", currentTier: "Livello Attuale", status: "Stato", expires: "Scade", dailyLimit: "Limite Giornaliero", unlimited: "Illimitato", active: "Attivo", expiring: "In Scadenza", expired: "Scaduto", renewReminder: "Rinnova per evitare interruzioni", noMembership: "Nessun abbonamento attivo", viewPlans: "Vedi Piani", creditsBalance: "Saldo Crediti", credits: "Crediti", creditsDesc: "I crediti servono per le letture singole", orderHistory: "Cronologia Ordini", noOrders: "Ancora nessun ordine", amount: "Importo", date: "Data", statusPaid: "Pagato", statusPending: "In Attesa", statusRefunded: "Rimborsato", requestRefund: "Richiedi Rimborso", confirmRefund: "Confermi la richiesta di rimborso?", refundFailed: "Rimborso non riuscito", managePlan: "Gestisci Piano", backHome: "Torna alla Home" },
    features: 'Funzioni', contact: 'Contatti', login: 'Accedi', start: 'Inizia',
    chat: { inputPlaceholder: 'Scrivi la tua domanda...', send: 'Invia', newChat: 'Nuova chat', guessYouWant: 'Potresti chiedere', tryAsking: 'Prova a chiedere:', loading: 'Consultando gli spiriti...', selectModule: 'Seleziona funzione', profile: 'Profilo', uploadImage: 'Carica immagine', voiceInput: 'Input vocale', copy: 'Copia', retry: 'Riprova', copied: 'Copiato', you: 'Tu' },
    export: {
      title: 'Esporta conversazione', close: 'Chiudi',
      selectedCount: '{count} di {total} messaggi selezionati',
      searchPlaceholder: 'Cerca messaggi...', clearSearch: 'Cancella ricerca',
      roleAll: 'Tutti', roleUser: 'Io', roleAi: 'IA',
      sortAsc: 'Più vecchi', sortDesc: 'Più recenti', batch: 'Lotto',
      selectAll: 'Seleziona tutto', deselectAll: 'Deseleziona', invert: 'Inverti', clearSelection: 'Cancella',
      noMatch: 'Nessun messaggio corrispondente', noMessages: 'Nessun messaggio da esportare',
      format: 'Formato', formatImage: 'Immagine', formatText: 'Testo', includeMeta: 'Includi metadati',
      exporting: 'Generazione...', exportButton: 'Esporta {count} messaggi', selectFirst: 'Seleziona i messaggi da esportare',
      kbdHint: '⌘F cerca · ⌘A seleziona tutto · Esc chiudi',
      noSelection: 'Seleziona i messaggi da esportare', timeout: 'Timeout nella generazione, riprova'
    },
    profile: { selectProfile: 'Seleziona profilo', createProfile: 'Crea profilo', editProfile: 'Modifica profilo', name: 'Nome', birthday: 'Data di nascita', birthTime: 'Ora di nascita', gender: 'Genere', male: 'Maschio', female: 'Femmina', save: 'Salva', cancel: 'Annulla', delete: 'Elimina', confirmDelete: 'Sei sicuro di voler eliminare questo profilo?', create: 'Crea', selectAvatar: 'Seleziona avatar', required: '*', timePlaceholder: 'Seleziona ora di nascita' },
    imageUpload: { title: '📸 Carica immagine', invalidType: 'Per favore carica un file immagine (JPG, PNG, GIF, WebP)', fileTooLarge: 'La dimensione dell\'immagine non può superare 5MB', notSupported: 'Il modulo corrente non supporta il caricamento di immagini', supportedModules: 'Supportato: Chiromanzia, Tarot, Sogni, Feng Shui, Zodiaco', dropText: 'Clicca o trascina l\'immagine qui', dropHint: 'Supporta JPG, PNG, GIF, WebP (max 5MB)', tipPalm: '💡 Suggerimento: Carica una foto chiara del tuo palmo', tipTarot: '💡 Suggerimento: Assicurati che l\'immagine della carta tarot sia chiara', tipDream: '💡 Suggerimento: Puoi caricare immagini relative al tuo sogno', tipGeneral: '💡 Suggerimento: Carica immagini chiare per letture più accurate', uploading: 'Caricamento...', analyze: 'Inizia lettura', failed: "Analisi dell'immagine non riuscita, riprova più tardi"},
    home: { features: { title: 'Armonizza lo spazio', desc: 'Attraverso la saggezza del Feng Shui, rendi la tua vita fonte di armonia e successo.', btn: 'Inizia' }, bazi: { title: 'Decodifica il Bazi', desc: 'Sblocca il codice della vita.', btn: 'Inizia' }, palm: { title: 'Destino nelle linee', desc: 'La chiromanzia contiene il progetto della tua storia.', btn: 'Inizia' }, dream: { title: 'Trasforma i sogni', desc: 'Ogni sogno porta un messaggio.', btn: 'Inizia' }, community: 'Storie della comunità', askPlaceholder: 'È un buon momento per cambiare lavoro?', askBtn: 'Chiedi' },
    language: { title: 'Seleziona lingua', current: 'Lingua attuale', switch: 'Cambia lingua' },
    today: 'Oggi', yesterday: 'Ieri', back: 'Indietro', home: 'Home', loading: 'Caricamento...', error: 'Si è verificato un errore.', success: 'Successo',
    modules: { bazi: 'Bazi', baziDesc: 'Analisi della carta natales', fengshui: 'Feng Shui', fengshuiDesc: 'Consulenza Feng Shui', tarot: 'Tarocchi', tarotDesc: 'Divinazione Tarot', palm: 'Chiromanzia', palmDesc: 'Lettura della mano', dream: 'Sogni', dreamDesc: 'Interpretazione dei sogni', zodiac: 'Zodiaco', zodiacDesc: 'Oroscopo', mbti: 'MBTI', mbtiDesc: 'Test di personalità', draw: 'Divinazione', drawDesc: 'Sorteggio', huangdi: 'Huangdi', huangdiDesc: 'Sapienza Benessere', lifenumber: 'Numero della vita', lifenumberDesc: 'Numerologia', ziwei: 'Ziwei', ziweiDesc: 'Astrologia cinese', zhouyi: 'Zhouyi', zhouyiDesc: 'I Ching', naming: 'Nomismo', namingDesc: 'Analisi del nome', marriage: 'Matrimonio', marriageDesc: 'Compatibilità', company: 'Nome azienda', companyDesc: 'Nomi commerciali', luckyday: 'Giorno fortunato', luckydayDesc: 'Date favorevoli', digital: 'Numerologia', digitalDesc: 'Analisi numerica', daodejing: 'Tao Te Ching', daodejingDesc: 'Sapienza classica', question: 'Divinazione', questionDesc: 'Lettura I Ching' },
    upgrade: 'Aggiorna',
    chats: ' volte',
    privacyPolicy: 'Privacy',
    mbtiDiscover: 'Scopri il tuo vero io',
    mbtiPopupDesc: 'Test della personalità MBTI per comprendere i tuoi tratti e scoprire forze nascoste',
    takeTestNow: 'Inizia test',
    maybeLater: 'Più tardi',
    wechatAddTitle: 'Aggiungi supporto WeChat',
    wechatAddDesc: 'Scansiona QR o aggiungi WeChat per contattare, trasferisci per ricaricare',
    wechatId: 'ID WeChat',
    notConfigured: 'Non configurato',
    wechatNote: 'Includi il tuo ID account nella nota di trasferimento',
    copyWechatId: 'Copia ID WeChat',
    searchPlaceholder: 'Cerca...',
    gotIt: 'Capito',
  
    limitTitle: 'Limite chat giornaliero raggiunto',
    limitDesc: 'Gli utenti gratuiti hanno usato tutte le 10 conversazioni giornaliere.',
    limitScan: 'Scansiona QR per aggiungere supporto, ricarica per uso illimitato',
    viewUpgrade: 'Vedi piani',
    maybeLaterBtn: 'Più tardi'
  },
  'fr': {
    appName: 'ZhiJi', appDesc: 'Les murmures de la sagesse ancienne guident votre avenir',
    ageVerify: { title: "Vérification d'âge", message: "Ce service propose une interprétation des traditions culturelles et des conseils de vie. Pour protéger les mineurs, veuillez confirmer que vous avez 18 ans ou plus.", confirm: "J'ai 18 ans ou plus", reject: "J'ai moins de 18 ans", terms: "En continuant, vous acceptez nos Conditions d'utilisation et notre Politique de confidentialité" },
    account: { title: "Centre de Compte", subtitle: "Gérez votre abonnement et vos commandes", currentTier: "Niveau Actuel", status: "Statut", expires: "Expire", dailyLimit: "Limite Quotidienne", unlimited: "Illimité", active: "Actif", expiring: "Bientôt Expiré", expired: "Expiré", renewReminder: "Renouvelez pour éviter toute interruption", noMembership: "Aucun abonnement actif", viewPlans: "Voir les Offres", creditsBalance: "Solde de Crédits", credits: "Crédits", creditsDesc: "Les crédits servent aux lectures individuelles", orderHistory: "Historique des Commandes", noOrders: "Aucune commande", amount: "Montant", date: "Date", statusPaid: "Payé", statusPending: "En Attente", statusRefunded: "Remboursé", requestRefund: "Demander un Remboursement", confirmRefund: "Confirmer la demande de remboursement ?", refundFailed: "Remboursement échoué", managePlan: "Gérer l'Offre", backHome: "Retour à l'Accueil" },
    features: 'Fonctionnalités', contact: 'Contact', login: 'Connexion', start: 'Commencer',
    chat: { inputPlaceholder: 'Posez votre question...', send: 'Envoyer', newChat: 'Nouveau chat', guessYouWant: 'Vous pourriez demander', tryAsking: 'Essayez de demander:', loading: 'Consultation des esprits...', selectModule: 'Sélectionner fonction', profile: 'Profil', uploadImage: 'Télécharger image', voiceInput: 'Entrée vocale', copy: 'Copier', retry: 'Réessayer', copied: 'Copié', you: 'Vous' },
    export: {
      title: 'Exporter la conversation', close: 'Fermer',
      selectedCount: '{count} / {total} messages sélectionnés',
      searchPlaceholder: 'Rechercher dans les messages...', clearSearch: 'Effacer la recherche',
      roleAll: 'Tous', roleUser: 'Moi', roleAi: 'IA',
      sortAsc: 'Plus anciens', sortDesc: 'Plus récents', batch: 'Lot',
      selectAll: 'Tout sélectionner', deselectAll: 'Tout désélectionner', invert: 'Inverser', clearSelection: 'Effacer',
      noMatch: 'Aucun message correspondant', noMessages: 'Aucun message à exporter',
      format: 'Format', formatImage: 'Image', formatText: 'Texte', includeMeta: 'Inclure les métadonnées',
      exporting: 'Génération...', exportButton: 'Exporter {count} messages', selectFirst: 'Sélectionnez les messages à exporter',
      kbdHint: '⌘F recherche · ⌘A tout sélectionner · Échap fermer',
      noSelection: 'Sélectionnez les messages à exporter', timeout: 'Délai de génération dépassé, veuillez réessayer'
    },
    profile: { selectProfile: 'Sélectionner profil', createProfile: 'Créer profil', editProfile: 'Modifier profil', name: 'Nom', birthday: 'Date de naissance', birthTime: 'Heure de naissance', gender: 'Genre', male: 'Homme', female: 'Femme', save: 'Sauvegarder', cancel: 'Annuler', delete: 'Supprimer', confirmDelete: 'Êtes-vous sûr de vouloir supprimer ce profil?', create: 'Créer', selectAvatar: 'Sélectionner avatar', required: '*', timePlaceholder: 'Sélectionner heure de naissance' },
    imageUpload: { title: '📸 Télécharger image', invalidType: 'Veuillez télécharger un fichier image (JPG, PNG, GIF, WebP)', fileTooLarge: 'La taille de l\'image ne peut pas dépasser 5MB', notSupported: 'Le module actuel ne supporte pas le téléchargement d\'images', supportedModules: 'Supporté: Chiromancie, Tarot, Rêves, Feng Shui, Zodiaque', dropText: 'Cliquez ou glissez l\'image ici', dropHint: 'Supporte JPG, PNG, GIF, WebP (max 5MB)', tipPalm: '💡 Conseil: Téléchargez une photo claire de votre paume', tipTarot: '💡 Conseil: Assurez-vous que l\'image de la carte tarot est claire', tipDream: '💡 Conseil: Vous pouvez télécharger des images liées à votre rêve', tipGeneral: '💡 Conseil: Téléchargez des images claires pour des lectures plus précises', uploading: 'Téléchargement...', analyze: 'Commencer lecture', failed: "Échec de l'analyse de l'image, veuillez réessayer plus tard"},
    home: { features: { title: 'Harmonisez l\'espace', desc: 'Par la sagesse du Feng Shui, faites de votre vie une source d\'harmonie et de succès.', btn: 'Commencer' }, bazi: { title: 'Décryptez le Bazi', desc: 'Déverrouillez le code de la vie.', btn: 'Commencer' }, palm: { title: 'Destin dans les lignes', desc: 'La chiromancie contient le blueprint de votre histoire.', btn: 'Commencer' }, dream: { title: 'Transformez les rêves', desc: 'Chaque rêve porte un message.', btn: 'Commencer' }, community: 'Histoires de la communauté', askPlaceholder: 'Est-ce un bon moment pour changer de travail?', askBtn: 'Demander' },
    language: { title: 'Sélectionner langue', current: 'Langue actuelle', switch: 'Changer langue' },
    today: 'Aujourd\'hui', yesterday: 'Hier', back: 'Retour', home: 'Accueil', loading: 'Chargement...', error: 'Désolé, une erreur s\'est produite.', success: 'Succès',
    modules: { bazi: 'Bazi', baziDesc: 'Analyse du thème astral', fengshui: 'Feng Shui', fengshuiDesc: 'Conseil Feng Shui', tarot: 'Tarot', tarotDesc: 'Divination Tarot', palm: 'Chiromancie', palmDesc: 'Lecture de la main', dream: 'Rêves', dreamDesc: 'Interprétation des rêves', zodiac: 'Zodiaque', zodiacDesc: 'Horoscope', mbti: 'MBTI', mbtiDesc: 'Test de personnalité', draw: 'Tirage', drawDesc: 'Divination', huangdi: 'Huangdi', huangdiDesc: 'Sagesses du bien-être', lifenumber: 'Numéro de vie', lifenumberDesc: 'Numérologie', ziwei: 'Ziwei', ziweiDesc: 'Astrologie chinoise', zhouyi: 'Zhouyi', zhouyiDesc: 'I Ching', naming: 'Nommmage', namingDesc: 'Analyse du nom', marriage: 'Mariage', marriageDesc: 'Compatibilité', company: 'Nom d\'entreprise', companyDesc: 'Nommage commercial', luckyday: 'Jour chanceux', luckydayDesc: 'Dates favorables', digital: 'Numérologie', digitalDesc: 'Analyse numérique', daodejing: 'Tao Te Ching', daodejingDesc: 'Sagesse classique', question: 'Divination', questionDesc: 'Lecture I Ching' },
    upgrade: 'Mettre à niveau',
    chats: ' fois',
    privacyPolicy: 'Confidentialité',
    mbtiDiscover: 'Découvrez votre vrai moi',
    mbtiPopupDesc: 'Test de personnalité MBTI pour comprendre vos traits et découvrir des forces cachées',
    takeTestNow: 'Faire le test',
    maybeLater: 'Plus tard',
    wechatAddTitle: 'Ajouter support WeChat',
    wechatAddDesc: 'Scannez QR ou ajoutez WeChat pour contacter, transférez pour recharger',
    wechatId: 'ID WeChat',
    notConfigured: 'Non configuré',
    wechatNote: 'Incluez votre ID de compte dans la note de transfert',
    copyWechatId: 'Copier ID WeChat',
    searchPlaceholder: 'Rechercher...',
    gotIt: 'Compris',
  
    limitTitle: 'Limite de chat quotidien atteint',
    limitDesc: 'Les utilisateurs gratuits ont utilisé les 10 conversations quotidiennes.',
    limitScan: 'Scannez QR pour ajouter le support, rechargez pour usage illimité',
    viewUpgrade: 'Voir les plans',
    maybeLaterBtn: 'Plus tard'
  },
  'de': {
    appName: 'ZhiJi', appDesc: 'Flüstern der alten Weisheit lenkt Ihre Zukunft',
    ageVerify: { title: "Altersprüfung", message: "Dieser Service umfasst traditionelle Kulturdeutung und Lebensberatung. Zum Schutz Minderjähriger bestätigen Sie bitte, dass Sie 18 Jahre oder älter sind.", confirm: "Ich bin 18 Jahre oder älter", reject: "Unter 18 Jahren", terms: "Wenn Sie fortfahren, stimmen Sie unseren Nutzungsbedingungen und unserer Datenschutzerklärung zu" },
    account: { title: "Kontozentrum", subtitle: "Verwalten Sie Mitgliedschaft und Bestellungen", currentTier: "Aktuelle Stufe", status: "Status", expires: "Läuft ab", dailyLimit: "Tägliches Limit", unlimited: "Unbegrenzt", active: "Aktiv", expiring: "Läuft bald ab", expired: "Abgelaufen", renewReminder: "Bitte erneuern, um Unterbrechungen zu vermeiden", noMembership: "Kein aktives Abonnement", viewPlans: "Tarife ansehen", creditsBalance: "Guthaben", credits: "Credits", creditsDesc: "Credits werden für einzelne Deutungen verwendet", orderHistory: "Bestellverlauf", noOrders: "Noch keine Bestellungen", amount: "Betrag", date: "Datum", statusPaid: "Bezahlt", statusPending: "Ausstehend", statusRefunded: "Erstattet", requestRefund: "Rückerstattung anfragen", confirmRefund: "Rückerstattung bestätigen?", refundFailed: "Rückerstattung fehlgeschlagen", managePlan: "Tarif verwalten", backHome: "Zurück zur Startseite" },
    features: 'Funktionen', contact: 'Kontakt', login: 'Anmelden', start: 'Starten',
    chat: { inputPlaceholder: 'Stellen Sie Ihre Frage...', send: 'Senden', newChat: 'Neuer Chat', guessYouWant: 'Sie könnten fragen', tryAsking: 'Versuchen Sie zu fragen:', loading: 'Konsultiere die Geister...', selectModule: 'Funktion auswählen', profile: 'Profil', uploadImage: 'Bild hochladen', voiceInput: 'Spracheingabe', copy: 'Kopieren', retry: 'Wiederholen', copied: 'Kopiert', you: 'Sie' },
    export: {
      title: 'Unterhaltung exportieren', close: 'Schließen',
      selectedCount: '{count} von {total} Nachrichten ausgewählt',
      searchPlaceholder: 'Nachrichten durchsuchen...', clearSearch: 'Suche löschen',
      roleAll: 'Alle', roleUser: 'Ich', roleAi: 'KI',
      sortAsc: 'Älteste zuerst', sortDesc: 'Neueste zuerst', batch: 'Stapel',
      selectAll: 'Alle auswählen', deselectAll: 'Auswahl aufheben', invert: 'Umkehren', clearSelection: 'Löschen',
      noMatch: 'Keine passenden Nachrichten', noMessages: 'Keine Nachrichten zum Exportieren',
      format: 'Format', formatImage: 'Bild', formatText: 'Text', includeMeta: 'Metadaten einschließen',
      exporting: 'Wird erstellt...', exportButton: '{count} Nachrichten exportieren', selectFirst: 'Nachrichten zum Exportieren auswählen',
      kbdHint: '⌘F Suche · ⌘A Alle auswählen · Esc Schließen',
      noSelection: 'Bitte wählen Sie Nachrichten zum Exportieren aus', timeout: 'Zeitüberschreitung bei der Bildgenerierung, bitte erneut versuchen'
    },
    profile: { selectProfile: 'Profil auswählen', createProfile: 'Profil erstellen', editProfile: 'Profil bearbeiten', name: 'Name', birthday: 'Geburtsdatum', birthTime: 'Geburtszeit', gender: 'Geschlecht', male: 'Männlich', female: 'Weiblich', save: 'Speichern', cancel: 'Abbrechen', delete: 'Löschen', confirmDelete: 'Sind Sie sicher, dass Sie dieses Profil löschen möchten?', create: 'Erstellen', selectAvatar: 'Avatar auswählen', required: '*', timePlaceholder: 'Geburtszeit auswählen' },
    imageUpload: { title: '📸 Bild hochladen', invalidType: 'Bitte laden Sie eine Bilddatei hoch (JPG, PNG, GIF, WebP)', fileTooLarge: 'Die Bildgröße darf 5MB nicht überschreiten', notSupported: 'Das aktuelle Modul unterstützt keinen Bildupload', supportedModules: 'Unterstützt: Handlesen, Tarot, Träume, Feng Shui, Tierkreis', dropText: 'Klicken oder Bild hierher ziehen', dropHint: 'Unterstützt JPG, PNG, GIF, WebP (max 5MB)', tipPalm: '💡 Tipp: Laden Sie ein klares Foto Ihrer Handfläche hoch', tipTarot: '💡 Tipp: Stellen Sie sicher, dass das Tarot-Bild klar ist', tipDream: '💡 Tipp: Sie können Bilder hochladen, die mit Ihrem Traum zusammenhängen', tipGeneral: '💡 Tipp: Laden Sie klare Bilder für genauere Lesungen hoch', uploading: 'Hochladen...', analyze: 'Lesung starten', failed: "Bildanalyse fehlgeschlagen, bitte später erneut versuchen"},
    home: { features: { title: 'Harmonisieren Sie den Raum', desc: 'Durch die Weisheit des Feng Shui machen Sie Ihr Leben zu einer Quelle von Harmonie und Erfolg.', btn: 'Starten' }, bazi: { title: 'Entschlüsseln Sie das Bazi', desc: 'Entsperren Sie den Code des Lebens.', btn: 'Starten' }, palm: { title: 'Schicksal in den Linien', desc: 'Die Handlesen enthält den Grundriss Ihrer Geschichte.', btn: 'Starten' }, dream: { title: 'Verwandeln Sie Träume', desc: 'Jeder Traum trägt eine Botschaft.', btn: 'Starten' }, community: 'Community-Geschichten', askPlaceholder: 'Ist jetzt ein guter Zeitpunkt, den Job zu wechseln?', askBtn: 'Fragen' },
    language: { title: 'Sprache auswählen', current: 'Aktuelle Sprache', switch: 'Sprache wechseln' },
    today: 'Heute', yesterday: 'Gestern', back: 'Zurück', home: 'Startseite', loading: 'Laden...', error: 'Entschuldigung, ein Fehler ist aufgetreten.', success: 'Erfolg',
    modules: { bazi: 'Bazi', baziDesc: 'Geburts-Horoskop Analyse', fengshui: 'Feng Shui', fengshuiDesc: 'Feng Shui Beratung', tarot: 'Tarot', tarotDesc: 'Tarot Wahrsagerei', palm: 'Handlesen', palmDesc: 'Handleserei', dream: 'Träume', dreamDesc: 'Traumdeutung', zodiac: 'Tierkreis', zodiacDesc: 'Horoskop', mbti: 'MBTI', mbtiDesc: 'Persönlichkeitstest', draw: 'Wahrsagerei', drawDesc: 'Losziehung', huangdi: 'Huangdi', huangdiDesc: 'Wellness-Weisheit', lifenumber: 'Lebenszahl', lifenumberDesc: 'Numerologie', ziwei: 'Ziwei', ziweiDesc: 'Chinesische Astrologie', zhouyi: 'Zhouyi', zhouyiDesc: 'I Ching', naming: 'Benennung', namingDesc: 'Namenanalyse', marriage: 'Ehe', marriageDesc: 'Kompatibilität', company: 'Firmenname', companyDesc: 'Geschäftsbenennung', luckyday: 'Glückstag', luckydayDesc: 'Günstige Termine', digital: 'Numerologie', digitalDesc: 'Zahlenanalyse', daodejing: 'Tao Te Ching', daodejingDesc: 'Klassische Weisheit', question: 'Wahrsagerei', questionDesc: 'I Ching Lesung' },
    upgrade: 'Upgrade',
    chats: ' mal',
    privacyPolicy: 'Datenschutz',
    mbtiDiscover: 'Entdecke dein wahres Ich',
    mbtiPopupDesc: 'MBTI-Persönlichkeitstest, um deine Eigenschaften zu verstehen und verborgene Stärken zu entdecken',
    takeTestNow: 'Test starten',
    maybeLater: 'Später',
    wechatAddTitle: 'WeChat-Support hinzufügen',
    wechatAddDesc: 'QR scannen oder WeChat hinzufügen, überweisen zum Aufladen',
    wechatId: 'WeChat-ID',
    notConfigured: 'Nicht konfiguriert',
    wechatNote: 'Geben Sie Ihre Konto-ID in der Überweisungsnotiz an',
    copyWechatId: 'WeChat-ID kopieren',
    searchPlaceholder: 'Suchen...',
    gotIt: 'Verstanden',
  
    limitTitle: 'Tägliches Chat-Limit erreicht',
    limitDesc: 'Kostenlose Benutzer haben alle 10 täglichen Konversationen verbraucht.',
    limitScan: 'QR scannen, um Support hinzuzufügen, aufladen für unbegrenzte Nutzung',
    viewUpgrade: 'Pläne ansehen',
    maybeLaterBtn: 'Später'
  },
  'pt': {
    appName: 'ZhiJi', appDesc: 'Sussurros de sabedoria antiga guiam seu futuro',
    ageVerify: { title: "Verificação de idade", message: "Este serviço inclui interpretação cultural tradicional e conselhos de vida. Para proteger os menores, confirme que tem 18 anos ou mais.", confirm: "Tenho 18 anos ou mais", reject: "Sou menor de 18 anos", terms: "Ao continuar, aceita os nossos Termos de Serviço e a Política de Privacidade" },
    account: { title: "Centro da Conta", subtitle: "Faça a gestão da sua assinatura e encomendas", currentTier: "Nível Atual", status: "Estado", expires: "Expira", dailyLimit: "Limite Diário", unlimited: "Ilimitado", active: "Ativo", expiring: "A Expirar", expired: "Expirado", renewReminder: "Renove para evitar interrupções", noMembership: "Sem assinatura ativa", viewPlans: "Ver Planos", creditsBalance: "Saldo de Créditos", credits: "Créditos", creditsDesc: "Os créditos são usados em leituras individuais", orderHistory: "Histórico de Encomendas", noOrders: "Ainda não há encomendas", amount: "Valor", date: "Data", statusPaid: "Pago", statusPending: "Pendente", statusRefunded: "Reembolsado", requestRefund: "Pedir Reembolso", confirmRefund: "Confirmar pedido de reembolso?", refundFailed: "Reembolso falhou", managePlan: "Gerir Plano", backHome: "Voltar ao Início" },
    features: 'Funcionalidades', contact: 'Contato', login: 'Entrar', start: 'Começar',
    chat: { inputPlaceholder: 'Faça sua pergunta...', send: 'Enviar', newChat: 'Novo chat', guessYouWant: 'Você pode perguntar', tryAsking: 'Tente perguntar:', loading: 'Consultando os espíritos...', selectModule: 'Selecionar função', profile: 'Perfil', uploadImage: 'Enviar imagem', voiceInput: 'Entrada de voz', copy: 'Copiar', retry: 'Tentar novamente', copied: 'Copiado', you: 'Você' },
    export: {
      title: 'Exportar conversa', close: 'Fechar',
      selectedCount: '{count} de {total} mensagens selecionadas',
      searchPlaceholder: 'Pesquisar mensagens...', clearSearch: 'Limpar pesquisa',
      roleAll: 'Todas', roleUser: 'Eu', roleAi: 'IA',
      sortAsc: 'Mais antigas', sortDesc: 'Mais recentes', batch: 'Lote',
      selectAll: 'Selecionar tudo', deselectAll: 'Desmarcar tudo', invert: 'Inverter', clearSelection: 'Limpar',
      noMatch: 'Nenhuma mensagem correspondente', noMessages: 'Nenhuma mensagem para exportar',
      format: 'Formato', formatImage: 'Imagem', formatText: 'Texto', includeMeta: 'Incluir metadados',
      exporting: 'Gerando...', exportButton: 'Exportar {count} mensagens', selectFirst: 'Selecione as mensagens para exportar',
      kbdHint: '⌘F pesquisar · ⌘A selecionar tudo · Esc fechar',
      noSelection: 'Selecione as mensagens para exportar', timeout: 'Tempo esgotado ao gerar a imagem, tente novamente'
    },
    profile: { selectProfile: 'Selecionar perfil', createProfile: 'Criar perfil', editProfile: 'Editar perfil', name: 'Nome', birthday: 'Data de nascimento', birthTime: 'Hora de nascimento', gender: 'Gênero', male: 'Masculino', female: 'Feminino', save: 'Salvar', cancel: 'Cancelar', delete: 'Excluir', confirmDelete: 'Tem certeza de que deseja excluir este perfil?', create: 'Criar', selectAvatar: 'Selecionar avatar', required: '*', timePlaceholder: 'Selecionar hora de nascimento' },
    imageUpload: { title: '📸 Enviar imagem', invalidType: 'Por favor envie um arquivo de imagem (JPG, PNG, GIF, WebP)', fileTooLarge: 'O tamanho da imagem não pode exceder 5MB', notSupported: 'O módulo atual não suporta envio de imagens', supportedModules: 'Suportado: Quiromancia, Tarot, Sonhos, Feng Shui, Zodíaco', dropText: 'Clique ou arraste a imagem aqui', dropHint: 'Suporta JPG, PNG, GIF, WebP (máx 5MB)', tipPalm: '💡 Dica: Envie uma foto clara da sua palma', tipTarot: '💡 Dica: Certifique-se de que a imagem do tarot está clara', tipDream: '💡 Dica: Você pode enviar imagens relacionadas ao seu sonho', tipGeneral: '💡 Dica: Envie imagens claras para leituras mais precisas', uploading: 'Enviando...', analyze: 'Iniciar leitura', failed: "Falha na análise da imagem, tente novamente mais tarde"},
    home: { features: { title: 'Harmonize o espaço', desc: 'Através da sabedoria do Feng Shui, faça de sua vida uma fonte de harmonia e sucesso.', btn: 'Começar' }, bazi: { title: 'Decodifique o Bazi', desc: 'Desbloqueie o código da vida.', btn: 'Começar' }, palm: { title: 'Destino nas linhas', desc: 'A quiromancia contém o blueprint da sua história.', btn: 'Começar' }, dream: { title: 'Transforme sonhos', desc: 'Cada sonho carrega uma mensagem.', btn: 'Começar' }, community: 'Histórias da comunidade', askPlaceholder: 'É um bom momento para mudar de emprego?', askBtn: 'Perguntar' },
    language: { title: 'Selecionar idioma', current: 'Idioma atual', switch: 'Mudar idioma' },
    today: 'Hoje', yesterday: 'Ontem', back: 'Voltar', home: 'Início', loading: 'Carregando...', error: 'Desculpe, ocorreu um erro.', success: 'Sucesso',
    modules: { bazi: 'Bazi', baziDesc: 'Análise do mapa astral', fengshui: 'Feng Shui', fengshuiDesc: 'Consultoria Feng Shui', tarot: 'Tarô', tarotDesc: 'Adivinhação Tarot', palm: 'Quiromancia', palmDesc: 'Leitura da mão', dream: 'Sonhos', dreamDesc: 'Interpretação de sonhos', zodiac: 'Zodíaco', zodiacDesc: 'Horóscopo', mbti: 'MBTI', mbtiDesc: 'Teste de personalidade', draw: 'Sorteio', drawDesc: 'Adivinhação', huangdi: 'Huangdi', huangdiDesc: 'Sabedoria Wellness', lifenumber: 'Número da vida', lifenumberDesc: 'Numerologia', ziwei: 'Ziwei', ziweiDesc: 'Astrologia chinesa', zhouyi: 'Zhouyi', zhouyiDesc: 'I Ching', naming: 'Nomeação', namingDesc: 'Análise do nome', marriage: 'Casamento', marriageDesc: 'Compatibilidade', company: 'Nome da empresa', companyDesc: 'Nomeação comercial', luckyday: 'Dia de sorte', luckydayDesc: 'Datas favoráveis', digital: 'Numerologia', digitalDesc: 'Análise numérica', daodejing: 'Tao Te Ching', daodejingDesc: 'Sabedoria clássica', question: 'Adivinhação', questionDesc: 'Leitura I Ching' },
    upgrade: 'Atualizar',
    chats: ' vezes',
    privacyPolicy: 'Privacidade',
    mbtiDiscover: 'Descubra seu verdadeiro eu',
    mbtiPopupDesc: 'Teste de personalidade MBTI para entender seus traços e descobrir forças ocultas',
    takeTestNow: 'Fazer teste',
    maybeLater: 'Mais tarde',
    wechatAddTitle: 'Adicionar suporte WeChat',
    wechatAddDesc: 'Escaneie QR ou adicione WeChat para contatar, transfira para recarregar',
    wechatId: 'ID WeChat',
    notConfigured: 'Não configurado',
    wechatNote: 'Inclua seu ID de conta na nota de transferência',
    copyWechatId: 'Copiar ID WeChat',
    searchPlaceholder: 'Pesquisar...',
    gotIt: 'Entendi',
  
    limitTitle: 'Limite diário de chat atingido',
    limitDesc: 'Usuários gratuitos usaram todas as 10 conversas diárias.',
    limitScan: 'Escaneie QR para adicionar suporte, recarregue para uso ilimitado',
    viewUpgrade: 'Ver planos',
    maybeLaterBtn: 'Mais tarde'
  },
  'ar': {
    appName: 'زيجي', appDesc: 'همسات الحكمة القديمة ترشدك إلى مستقبلك',
    ageVerify: { title: "التحقق من العمر", message: "تتضمن هذه الخدمة تفسيرًا ثقافيًا تقليديًا ونصائح للحياة. لحماية القاصرين، يرجى تأكيد أنك تبلغ 18 عامًا أو أكثر.", confirm: "عمري 18 عامًا أو أكثر", reject: "أقل من 18 عامًا", terms: "بالمتابعة، أنت توافق على شروط الخدمة وسياسة الخصوصية" },
    account: { title: "مركز الحساب", subtitle: "إدارة العضوية والطلبات", currentTier: "المستوى الحالي", status: "الحالة", expires: "ينتهي في", dailyLimit: "الحد اليومي", unlimited: "غير محدود", active: "نشط", expiring: "يقترب على الانتهاء", expired: "منتهي", renewReminder: "يرجى التجديد لتجنب انقطاع الخدمة", noMembership: "لا يوجد اشتراك نشط", viewPlans: "عرض الباقات", creditsBalance: "رصيد النقاط", credits: "النقاط", creditsDesc: "تُستخدم النقاط لقراءة فردية", orderHistory: "سجل الطلبات", noOrders: "لا توجد طلبات", amount: "المبلغ", date: "التاريخ", statusPaid: "مدفوع", statusPending: "قيد الانتظار", statusRefunded: "مسترد", requestRefund: "طلب استرداد", confirmRefund: "هل تؤكد طلب الاسترداد؟", refundFailed: "فشل الاسترداد", managePlan: "إدارة الباقة", backHome: "العودة للرئيسية" },
    features: 'الميزات', contact: 'اتصل بنا', login: 'تسجيل الدخول', start: 'ابدأ',
    chat: { inputPlaceholder: 'اكتب سؤالك...', send: 'إرسال', newChat: 'محادثة جديدة', guessYouWant: 'يمكنك أن تسأل', tryAsking: 'حاول أن تسأل:', loading: 'استشارة الارواح...', selectModule: 'اختر الوظيفة', profile: 'الملف الشخصي', uploadImage: 'رفع صورة', voiceInput: 'ادخال صوتي', copy: 'نسخ', retry: 'إعادة المحاولة', copied: 'تم النسخ', you: 'أنت' },
    export: {
      title: 'تصدير المحادثة', close: 'إغلاق',
      selectedCount: 'تم تحديد {count} من {total} رسالة',
      searchPlaceholder: 'ابحث في الرسائل...', clearSearch: 'مسح البحث',
      roleAll: 'الكل', roleUser: 'أنا', roleAi: 'AI',
      sortAsc: 'الأقدم أولاً', sortDesc: 'الأحدث أولاً', batch: 'دفعة',
      selectAll: 'تحديد الكل', deselectAll: 'إلغاء تحديد الكل', invert: 'عكس', clearSelection: 'مسح',
      noMatch: 'لا توجد رسائل مطابقة', noMessages: 'لا توجد رسائل للتصدير',
      format: 'الصيغة', formatImage: 'صورة', formatText: 'نص', includeMeta: 'تضمين البيانات الوصفية',
      exporting: 'جارٍ الإنشاء...', exportButton: 'تصدير {count} رسالة', selectFirst: 'اختر الرسائل المراد تصديرها',
      kbdHint: '⌘F بحث · ⌘A تحديد الكل · Esc إغلاق',
      noSelection: 'يرجى اختيار الرسائل المراد تصديرها', timeout: 'انتهت مهلة إنشاء الصورة، يرجى المحاولة مرة أخرى'
    },
    profile: { selectProfile: 'اختر الملف', createProfile: 'انشئ ملف', editProfile: 'تعديل الملف', name: 'الاسم', birthday: 'تاريخ الميلاد', birthTime: 'وقت الميلاد', gender: 'الجنس', male: 'ذكر', female: 'انثى', save: 'حفظ', cancel: 'الغاء', delete: 'حذف', confirmDelete: 'هل انت متاكد من حذف هذا الملف؟', create: 'انشاء', selectAvatar: 'اختر الصورة', required: '*', timePlaceholder: 'اختر وقت الميلاد' },
    imageUpload: { title: '📸 رفع صورة', invalidType: 'الرجاء رفع ملف صورة (JPG, PNG, GIF, WebP)', fileTooLarge: 'لا يمكن أن تتجاوز صورة الحجم 5 ميجابايت', notSupported: 'الوحدة الحالية لا تدعم رفع الصور', supportedModules: 'مدعوم: قراءة الكف، التارو، الأحلام، فنغ شوي، البرج', dropText: 'انقر أو اسحب الصورة هنا', dropHint: 'يدعم JPG, PNG, GIF, WebP (الحد الأقصى 5 ميجابايت)', tipPalm: '💡 نصيحة: رفع صورة واضحة من راحة يدك', tipTarot: '💡 نصيحة: تأكد من وضوح صورة Tarot', tipDream: '💡 نصيحة: يمكنك رفع صور مرتبطة بحلمك', tipGeneral: '💡 نصيحة: رفع صور واضحة للحصول على قراءات أدق', uploading: 'جاري الرفع...', analyze: 'ابدأ القراءة', failed: "فشل تحليل الصورة، يرجى المحاولة مرة أخرى لاحقاً"},
    home: { features: { title: 'حلل المساحة', desc: 'من خلال حكمة فنغ شوي، اجعل حياتك مصدرا للانسجام والنجاح.', btn: 'ابدأ' }, bazi: { title: 'فك شفرة البازي', desc: 'افتح رمز الحياة.', btn: 'ابدأ' }, palm: { title: 'الم судьбы в линиях', desc: 'قراءة الكف تحتوي على مخطط قصة حياتنا.', btn: 'ابدأ' }, dream: { title: 'حوّل الاحلام', desc: 'كل حلم يحمل رسالة.', btn: 'ابدأ' }, community: 'قصص المجتمع', askPlaceholder: 'هل الوقت مناسب لتغيير الوظيفة؟', askBtn: 'اسأل' },
    language: { title: 'اختر اللغة', current: 'اللغة الحالية', switch: 'تغيير اللغة' },
    today: 'اليوم', yesterday: 'امس', back: 'رجوع', home: 'الرئيسية', loading: 'جاري التحميل...', error: 'عذرا، حدث خطأ.', success: 'نجاح',
    modules: { bazi: 'البازي', baziDesc: 'تحليل مخطط الولادة', fengshui: 'فنغ شوي', fengshuiDesc: 'استشارة فنغ شوي', tarot: 'التارو', tarotDesc: 'تنبؤ التارو', palm: 'قراءة الكف', palmDesc: 'قراءة الكف', dream: 'الأحلام', dreamDesc: 'تفسير الأحلام', zodiac: 'البرج', zodiacDesc: 'الابراج', mbti: 'MBTI', mbtiDesc: 'اختبار الشخصية', draw: 'السحب', drawDesc: 'العرافة', huangdi: 'هوانغدي', huangdiDesc: 'حكمةالعافية', lifenumber: 'رقم الحياة', lifenumberDesc: 'العددومية', ziwei: 'زيووي', ziweiDesc: 'الابراج الصينية', zhouyi: 'زويي', zhouyiDesc: 'كتاب التغيرات', naming: 'تسمية', namingDesc: 'تحليل الاسم', marriage: 'زواج', marriageDesc: 'التوافق', company: 'اسم الشركة', companyDesc: 'تسمية الاعمال', luckyday: 'يوم الحظ', luckydayDesc: 'تواريخ مواتية', digital: 'العددومية', digitalDesc: 'تحليل الارقام', daodejing: 'الكتاب الكلاسيكية', daodejingDesc: 'الحكمة الكلاسيكية', question: 'عرافة', questionDesc: 'قراءة كتاب التغيرات' },
    upgrade: 'ترقية',
    chats: ' مرات',
    privacyPolicy: 'الخصوصية',
    mbtiDiscover: 'اكتشف ذاتك الحقيقية',
    mbtiPopupDesc: 'اختبار شخصية MBTI لفهم سماتك واكتشاف نقاط القوة المخفية',
    takeTestNow: 'ابدأ الاختبار',
    maybeLater: 'لاحقاً',
    wechatAddTitle: 'إضافة دعم WeChat',
    wechatAddDesc: 'امسح QR أو أضف WeChat للتواصل، قم بالتحويل للشحن',
    wechatId: 'معرف WeChat',
    notConfigured: 'غير مكون',
    wechatNote: 'قم بتضمين معرف حسابك في ملاحظة التحويل',
    copyWechatId: 'نسخ معرف WeChat',
    searchPlaceholder: 'بحث...',
    gotIt: 'فهمت',
  
    limitTitle: 'تم بلوغ حد المحادثة اليومي',
    limitDesc: 'المستخدمون المجانيون استخدموا جميع المحادثات اليومية العشر.',
    limitScan: 'امسح QR لإضافة الدعم، اشحن للاستخدام غير المحدود',
    viewUpgrade: 'عرض الخطط',
    maybeLaterBtn: 'لاحقاً'
  },
  'id': {
    appName: 'ZhiJi', appDesc: 'Bisikan kebijaksanaan kuno memandu masa depan Anda',
    ageVerify: { title: "Verifikasi Usia", message: "Layanan ini mencakup interpretasi budaya tradisional dan saran kehidupan. Untuk melindungi anak-anak, mohon konfirmasi bahwa Anda berusia 18 tahun atau lebih.", confirm: "Saya berusia 18 tahun atau lebih", reject: "Saya di bawah 18 tahun", terms: "Dengan melanjutkan, Anda menyetujui Ketentuan Layanan dan Kebijakan Privasi kami" },
    account: { title: "Pusat Akun", subtitle: "Kelola langganan dan pesanan Anda", currentTier: "Tingkat Saat Ini", status: "Status", expires: "Berakhir", dailyLimit: "Batas Harian", unlimited: "Tidak Terbatas", active: "Aktif", expiring: "Segera Berakhir", expired: "Kedaluwarsa", renewReminder: "Perpanjang agar layanan tidak terhenti", noMembership: "Tidak ada langganan aktif", viewPlans: "Lihat Paket", creditsBalance: "Saldo Kredit", credits: "Kredit", creditsDesc: "Kredit digunakan untuk pembacaan individual", orderHistory: "Riwayat Pesanan", noOrders: "Belum ada pesanan", amount: "Jumlah", date: "Tanggal", statusPaid: "Dibayar", statusPending: "Tertunda", statusRefunded: "Dikembalikan", requestRefund: "Ajukan Pengembalian Dana", confirmRefund: "Konfirmasi pengembalian dana?", refundFailed: "Pengembalian dana gagal", managePlan: "Kelola Paket", backHome: "Kembali ke Beranda" },
    features: 'Fitur', contact: 'Hubungi', login: 'Masuk', start: 'Mulai',
    chat: { inputPlaceholder: 'Tulis pertanyaan Anda...', send: 'Kirim', newChat: 'Obrolan Baru', guessYouWant: 'Mungkin ingin ditanyakan', tryAsking: 'Coba tanyakan:', loading: 'Berkonsultasi dengan roh...', selectModule: 'Pilih Fitur', profile: 'Profil', uploadImage: 'Unggah Gambar', voiceInput: 'Input Suara', copy: 'Salin', retry: 'Coba Lagi', copied: 'Disalin', you: 'Anda' },
    export: {
      title: 'Ekspor percakapan', close: 'Tutup',
      selectedCount: '{count} dari {total} pesan dipilih',
      searchPlaceholder: 'Cari pesan...', clearSearch: 'Hapus pencarian',
      roleAll: 'Semua', roleUser: 'Saya', roleAi: 'AI',
      sortAsc: 'Terlama dulu', sortDesc: 'Terbaru dulu', batch: 'Massal',
      selectAll: 'Pilih semua', deselectAll: 'Batalkan semua', invert: 'Balik', clearSelection: 'Hapus',
      noMatch: 'Tidak ada pesan yang cocok', noMessages: 'Tidak ada pesan untuk diekspor',
      format: 'Format', formatImage: 'Gambar', formatText: 'Teks', includeMeta: 'Sertakan metadata',
      exporting: 'Membuat...', exportButton: 'Ekspor {count} pesan', selectFirst: 'Pilih pesan untuk diekspor',
      kbdHint: '⌘F cari · ⌘A pilih semua · Esc tutup',
      noSelection: 'Silakan pilih pesan untuk diekspor', timeout: 'Waktu pembuatan gambar habis, silakan coba lagi'
    },
    profile: { selectProfile: 'Pilih Profil', createProfile: 'Buat Profil', editProfile: 'Edit Profil', name: 'Nama', birthday: 'Tanggal Lahir', birthTime: 'Waktu Lahir', gender: 'Jenis Kelamin', male: 'Pria', female: 'Wanita', save: 'Simpan', cancel: 'Batal', delete: 'Hapus', confirmDelete: 'Apakah Anda yakin ingin menghapus profil ini?', create: 'Buat', selectAvatar: 'Pilih Avatar', required: '*', timePlaceholder: 'Pilih Waktu Lahir' },
    imageUpload: { title: '📸 Unggah Gambar', invalidType: 'Silakanunggah file gambar (JPG, PNG, GIF, WebP)', fileTooLarge: 'Ukuran gambar tidak boleh melebihi 5MB', notSupported: 'Modul saat ini tidak mendukung pengunggahan gambar', supportedModules: 'Didukung: Ilmu Telapak, Tarot, Mimpi, Feng Shui, Zodiak', dropText: 'Klik atau seret gambar ke sini', dropHint: 'Mendukung JPG, PNG, GIF, WebP (maks 5MB)', tipPalm: '💡 Saran: Unggah foto telapak tangan yang jelas', tipTarot: '💡 Saran: Pastikan gambar Tarot jelas dan lengkap', tipDream: '💡 Saran: Anda dapat mengunggah gambar yang terkait dengan mimpi Anda', tipGeneral: '💡 Saran: Unggah gambar yang jelas untuk pembacaan yang lebih akurat', uploading: 'Mengunggah...', analyze: 'Mulai Pembacaan', failed: "Analisis gambar gagal, silakan coba lagi nanti"},
    home: { features: { title: 'Harmonisikan Ruang', desc: 'Melalui kebijaksanaan Feng Shui, buat hidup Anda sumber keharmonisan dan kesuksesan.', btn: 'Mulai' }, bazi: { title: 'Pecahkan Bazi', desc: 'Buka kode kehidupan.', btn: 'Mulai' }, palm: { title: 'Nasib di Garis Tangan', desc: 'Ilmu telapak mengandung blueprint cerita hidup Anda.', btn: 'Mulai' }, dream: { title: 'Ubah Mimpi', desc: 'Setiap mimpi membawa pesan.', btn: 'Mulai' }, community: 'Cerita Komunitas', askPlaceholder: 'Apakah sekarang saat yang tepat untuk换工作?', askBtn: 'Tanya' },
    language: { title: 'Pilih Bahasa', current: 'Bahasa Saat Ini', switch: 'Ganti Bahasa' },
    today: 'Hari Ini', yesterday: 'Kemarin', back: 'Kembali', home: 'Beranda', loading: 'Memuat...', error: 'Maaf, terjadi kesalahan.', success: 'Berhasil',
    modules: { bazi: 'Bazi', baziDesc: 'Analisis Bagan Kelahiran', fengshui: 'Feng Shui', fengshuiDesc: 'Konsultasi Feng Shui', tarot: 'Tarot', tarotDesc: 'Peramalan Tarot', palm: 'Ilmu Telapak', palmDesc: 'Pembacaan Telapak', dream: 'Mimpi', dreamDesc: 'Interpretasi Mimpi', zodiac: 'Zodiak', zodiacDesc: 'Horoskop', mbti: 'MBTI', mbtiDesc: 'Tes Kepribadian', draw: 'Undian', drawDesc: 'Peramalan', huangdi: 'Huangdi', huangdiDesc: 'Kebijaksanaan Wellness', lifenumber: 'Angka Hidup', lifenumberDesc: 'Numerologi', ziwei: 'Ziwei', ziweiDesc: 'Astrologi Tionghoa', zhouyi: 'Zhouyi', zhouyiDesc: 'I Ching', naming: 'Pemberian Nama', namingDesc: 'Analisis Nama', marriage: 'Pernikahan', marriageDesc: 'Kompatibilitas', company: 'Nama Perusahaan', companyDesc: 'Pemberian Nama Bisnis', luckyday: 'Hari Keberuntungan', luckydayDesc: 'Tanggal Menguntungkan', digital: 'Numerologi', digitalDesc: 'Analisis Angka', daodejing: 'Tao Te Ching', daodejingDesc: 'Kebijaksanaan Klasik', question: 'Peramalan', questionDesc: 'Pembacaan I Ching' },
    upgrade: 'Tingkatkan',
    chats: ' kali',
    privacyPolicy: 'Privasi',
    mbtiDiscover: 'Temukan diri sejati Anda',
    mbtiPopupDesc: 'Tes kepribadian MBTI untuk memahami sifat Anda dan menemukan kekuatan tersembunyi',
    takeTestNow: 'Mulai tes',
    maybeLater: 'Nanti',
    wechatAddTitle: 'Tambah dukungan WeChat',
    wechatAddDesc: 'Pindai QR atau tambahkan WeChat untuk menghubungi, transfer untuk mengisi ulang',
    wechatId: 'ID WeChat',
    notConfigured: 'Tidak dikonfigurasi',
    wechatNote: 'Sertakan ID akun Anda di catatan transfer',
    copyWechatId: 'Salin ID WeChat',
    searchPlaceholder: 'Cari...',
    gotIt: 'Mengerti',
  
    limitTitle: 'Batas chat harian tercapai',
    limitDesc: 'Pengguna gratis telah menggunakan 10 percakapan harian.',
    limitScan: 'Pindai QR untuk menambahkan dukungan, isi ulang untuk penggunaan tak terbatas',
    viewUpgrade: 'Lihat paket',
    maybeLaterBtn: 'Nanti'
  },
  'ms': {
    appName: 'ZhiJi', appDesc: 'Bisikan kebijaksanaan kuno membimbing masa depan anda',
    ageVerify: { title: "Pengesahan Umur", message: "Perkhidmatan ini merangkumi tafsiran budaya tradisional dan nasihat kehidupan. Untuk melindungi kanak-kanak, sila sahkan bahawa anda berumur 18 tahun atau lebih.", confirm: "Saya berumur 18 tahun atau lebih", reject: "Saya berumur bawah 18 tahun", terms: "Dengan meneruskan, anda bersetuju dengan Terma Perkhidmatan dan Dasar Privasi kami" },
    account: { title: "Pusat Akaun", subtitle: "Urus langganan dan pesanan anda", currentTier: "Tahap Semasa", status: "Status", expires: "Tamat", dailyLimit: "Had Harian", unlimited: "Tiada Had", active: "Aktif", expiring: "Hampir Tamat", expired: "Luput", renewReminder: "Sila perbaharui untuk mengelakkan gangguan perkhidmatan", noMembership: "Tiada langganan aktif", viewPlans: "Lihat Pelan", creditsBalance: "Baki Kredit", credits: "Kredit", creditsDesc: "Kredit digunakan untuk bacaan sekali", orderHistory: "Sejarah Pesanan", noOrders: "Tiada pesanan", amount: "Jumlah", date: "Tarikh", statusPaid: "Dibayar", statusPending: "Menunggu", statusRefunded: "Dipulangkan", requestRefund: "Mohon bayaran balik", confirmRefund: "Sahkan permintaan bayaran balik?", refundFailed: "Bayaran balik gagal", managePlan: "Urus Pelan", backHome: "Kembali ke Laman Utama" },
    features: 'Ciri-ciri', contact: 'Hubungi', login: 'Log masuk', start: 'Mula',
    chat: { inputPlaceholder: 'Tulis soalan anda...', send: 'Hantar', newChat: 'Cakap Baru', guessYouWant: 'Mungkin anda mahu bertanya', tryAsking: 'Cuba tanyakan:', loading: 'Merunding dengan roh...', selectModule: 'Pilih Fungsi', profile: 'Profil', uploadImage: 'Muat naik Gambar', voiceInput: 'Input Suara', copy: 'Salin', retry: 'Cuba Lagi', copied: 'Disalin', you: 'Anda' },
    export: {
      title: 'Eksport perbualan', close: 'Tutup',
      selectedCount: '{count} daripada {total} mesej dipilih',
      searchPlaceholder: 'Cari mesej...', clearSearch: 'Kosongkan carian',
      roleAll: 'Semua', roleUser: 'Saya', roleAi: 'AI',
      sortAsc: 'Terlama dahulu', sortDesc: 'Terbaharu dahulu', batch: 'Pukal',
      selectAll: 'Pilih semua', deselectAll: 'Batal pilih semua', invert: 'Ters songsang', clearSelection: 'Kosongkan',
      noMatch: 'Tiada mesej sepadan', noMessages: 'Tiada mesej untuk dieksport',
      format: 'Format', formatImage: 'Imej', formatText: 'Teks', includeMeta: 'Sertakan metadata',
      exporting: 'Sedanghasilkan...', exportButton: 'Eksport {count} mesej', selectFirst: 'Pilih mesej untuk dieksport',
      kbdHint: '⌘F cari · ⌘A pilih semua · Esc tutup',
      noSelection: 'Sila pilih mesej untuk dieksport', timeout: 'Hasil imej tamat masa, sila cuba lagi'
    },
    profile: { selectProfile: 'Pilih Profil', createProfile: 'Buat Profil', editProfile: 'Edit Profil', name: 'Nama', birthday: 'Tarikh Lahir', birthTime: 'Masa Lahir', gender: 'Jantina', male: 'Lelaki', female: 'Perempuan', save: 'Simpan', cancel: 'Batal', delete: 'Padam', confirmDelete: 'Adakah anda pasti mahu memadam profil ini?', create: 'Buat', selectAvatar: 'Pilih Avatar', required: '*', timePlaceholder: 'Pilih Masa Lahir' },
    imageUpload: { title: '📸 Muat naik Gambar', invalidType: 'Sila muat naik fail gambar (JPG, PNG, GIF, WebP)', fileTooLarge: 'Saiz gambar tidak boleh melebihi 5MB', notSupported: 'Modul semasa tidak menyokong muat naik gambar', supportedModules: 'Disokong: Ilmu Tapak, Tarot, Mimpi, Feng Shui, Zodiak', dropText: 'Klik atau seret gambar ke sini', dropHint: 'Menyokong JPG, PNG, GIF, WebP (maks 5MB)', tipPalm: '💡 Cadangan: Muat naik foto tapak tangan yang jelas', tipTarot: '💡 Cadangan: Pastikan imej Tarot jelas dan lengkap', tipDream: '💡 Cadangan: Anda boleh memuat naik gambar yang berkaitan dengan mimpi anda', tipGeneral: '💡 Cadangan: Muat naik gambar yang jelas untuk pembacaan yang lebih tepat', uploading: 'Muat naik...', analyze: 'Mula Pembacaan', failed: "Analisis imej gagal, sila cuba lagi kemudian" },
    home: { features: { title: 'Harmoni Ruang', desc: 'Melalui kebijaksanaan Feng Shui, buat hidup anda sumber harmoni dan kejayaan.', btn: 'Mula' }, bazi: { title: 'Edit Kod Bazi', desc: 'Buka kod kehidupan.', btn: 'Mula' }, palm: { title: 'Nasib dalam Garisan Tangan', desc: 'Ilmu tapak mengandungi pelan biru cerita hidup anda.', btn: 'Mula' }, dream: { title: 'Tukar Mimpi', desc: 'Setiap mimpi membawa mesej.', btn: 'Mula' }, community: 'Cerita Komuniti', askPlaceholder: 'Adakah masa yang sesuai untuk menukar kerja?', askBtn: 'Tanya' },
    language: { title: 'Pilih Bahasa', current: 'Bahasa Semasa', switch: 'Tukar Bahasa' },
    today: 'Hari Ini', yesterday: 'Semalam', back: 'Kembali', home: 'Laman Utama', loading: 'Memuat...', error: 'Maaf, berlaku ralat.', success: 'Berjaya',
    modules: { bazi: 'Bazi', baziDesc: 'Analisis Carta Kelahiran', fengshui: 'Feng Shui', fengshuiDesc: 'Konsultasi Feng Shui', tarot: 'Tarot', tarotDesc: 'Ramalan Tarot', palm: 'Ilmu Tapak', palmDesc: 'Pembacaan Tapak', dream: 'Mimpi', dreamDesc: 'Tafsiran Mimpi', zodiac: 'Zodiak', zodiacDesc: 'Horoskop', mbti: 'MBTI', mbtiDesc: 'Ujian Personaliti', draw: 'Undian', drawDesc: 'Ramalan', huangdi: 'Huangdi', huangdiDesc: 'Kebijaksanaan Wellness', lifenumber: 'Nombor Hayat', lifenumberDesc: 'Numerologi', ziwei: 'Ziwei', ziweiDesc: 'Astrologi Cina', zhouyi: 'Zhouyi', zhouyiDesc: 'I Ching', naming: 'Penamaan', namingDesc: 'Analisis Nama', marriage: 'Perkahwinan', marriageDesc: 'Keserasian', company: 'Nama Syarikat', companyDesc: 'Penamaan Perniagaan', luckyday: 'Hari Bertuah', luckydayDesc: 'Tarikh Menguntungkan', digital: 'Numerologi', digitalDesc: 'Analisis Nombor', daodejing: 'Tao Te Ching', daodejingDesc: 'Kebijaksanaan Klasik', question: 'Ramalan', questionDesc: 'Pembacaan I Ching' },
    upgrade: 'Naik taraf',
    chats: ' kali',
    privacyPolicy: 'Privasi',
    mbtiDiscover: 'Temui diri anda yang sebenar',
    mbtiPopupDesc: 'Ujian personaliti MBTI untuk memahami sifat anda dan menemui kekuatan tersembunyi',
    takeTestNow: 'Mulakan ujian',
    maybeLater: 'Nanti',
    wechatAddTitle: 'Tambah sokongan WeChat',
    wechatAddDesc: 'Imbas QR atau tambah WeChat untuk menghubungi, pindahkan untuk tambah nilai',
    wechatId: 'ID WeChat',
    notConfigured: 'Tidak dikonfigurasikan',
    wechatNote: 'Sertakan ID akaun anda dalam nota pemindahan',
    copyWechatId: 'Salin ID WeChat',
    searchPlaceholder: 'Cari...',
    gotIt: 'Faham',
  
    limitTitle: 'Had chat harian dicapai',
    limitDesc: 'Pengguna percuma telah menggunakan 10 perbualan harian.',
    limitScan: 'Imbas QR untuk tambah sokongan, tambah nilai untuk penggunaan tanpa had',
    viewUpgrade: 'Lihat pelan',
    maybeLaterBtn: 'Nanti',
  }
}

/**
 * 获取翻译
 * @param {string} key  点分路径，如 'export.title'
 * @param {string} lang 语言代码
 * @param {object} params 插值参数，如 { count: 3 }，替换文案中的 {count}
 */
export function t(key, lang = 'zh-CN', params = null) {
  const keys = key.split('.')

  // 尝试顺序：请求语言 → 简体中文 → 英文 → key 名
  const fallbackLangs = [lang, 'zh-CN', 'en']

  for (const langCode of fallbackLangs) {
    let value = translations[langCode]
    let found = true

    for (const k of keys) {
      if (value && value[k] !== undefined) {
        value = value[k]
      } else {
        found = false
        break
      }
    }

    if (found) return interpolate(value, params)
  }

  return key
}

/**
 * 插值：把 {name} 替换为 params.name
 * 非字符串值（对象/数组）直接返回，避免破坏 i18n 的既有结构化用法
 */
function interpolate(value, params) {
  if (!params || typeof value !== 'string') return value
  return value.replace(/\{(\w+)\}/g, (match, name) =>
    params[name] !== undefined ? String(params[name]) : match
  )
}

// 语言 Store
import { defineStore } from 'pinia'

export const useLanguageStore = defineStore('language', () => {
  // 始终检测系统语言作为默认值，然后检查localStorage是否有用户手动设置的语言
  const systemLang = detectSystemLanguage()
  const storedLang = (() => {
    try {
      const stored = localStorage.getItem('zhiJi_language')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })()
  
  // 如果用户没有手动设置过语言，则使用系统语言；否则使用用户选择的语言
  const currentLanguage = ref(storedLang || systemLang)
  
  function loadFromStorage(key, defaultValue) {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : defaultValue
    } catch {
      return defaultValue
    }
  }
  
  function saveToStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (e) {
      console.warn('Failed to save to localStorage:', e)
    }
  }
  
  function setLanguage(lang) {
    currentLanguage.value = lang
    saveToStorage('zhiJi_language', lang)
    
    // 更新页面方向（RTL支持）
    const langInfo = getLanguageByCode(lang)
    document.documentElement.dir = langInfo.dir
    document.documentElement.lang = lang
    
    // 保存语言到服务器（可选）
  }
  
  function getCurrentLanguage() {
    return currentLanguage.value
  }
  
  // 初始化时设置页面方向
  const langInfo = getLanguageByCode(currentLanguage.value)
  if (typeof document !== 'undefined') {
    document.documentElement.dir = langInfo.dir
    document.documentElement.lang = currentLanguage.value
  }
  
  return {
    currentLanguage,
    setLanguage,
    getCurrentLanguage,
    t: (key, params = null) => t(key, currentLanguage.value, params)
  }
})
