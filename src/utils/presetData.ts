import {
  SmartBadgeDevice,
  Speaker,
  MeetingRecord,
  VideoPromptConfig,
  ReportTemplate,
  EinkCardData,
  ChapterItem,
  ViewpointNode,
  VideoGlanceRecord,
} from "../types";

export const initialDevice: SmartBadgeDevice = {
  id: "badge-device-8821",
  name: "小跟班 Pro (001)",
  serialNumber: "SN-AI-2026-X8821",
  batteryLevel: 88,
  isCharging: false,
  isConnected: true,
  connectionType: "bluetooth",
  signalStrengthDbm: -48,
  isMicActive: true,
  isCameraActive: true,
  micGainLevel: 75,
  cameraResolution: "1080p",
  storageUsedMb: 342,
  storageTotalMb: 8192,
  einkScreen: {
    width: 400,
    height: 240,
    dpi: 212,
    screenType: "monochrome",
    currentImage: "",
    lastPushedAt: "2026-11-24 16:35",
    isRefreshing: false,
    currentLayoutTitle: "走廊碰头 · 固件低功耗与按键防抖快速对齐",
  },
};

export const defaultSpeakers: Speaker[] = [
  {
    id: "spk-wangqi",
    name: "王奇",
    role: "技术总监 / 主持人",
    color: "#2563EB",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces",
    voiceprintScore: 0.98,
  },
  {
    id: "spk-haicheng",
    name: "海程",
    role: "研发工程师",
    color: "#0284C7",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces",
    voiceprintScore: 0.94,
  },
  {
    id: "spk-xuxiangzheng",
    name: "许向征",
    role: "硬件品质专家",
    color: "#059669",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces",
    voiceprintScore: 0.95,
  },
  {
    id: "spk-xingkong",
    name: "行空",
    role: "系统架构师",
    color: "#7C3AED",
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&h=100&fit=crop&crop=faces",
    voiceprintScore: 0.92,
  },
  {
    id: "spk-benjing",
    name: "本经",
    role: "产品经理",
    color: "#D97706",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=faces",
    voiceprintScore: 0.91,
  },
  {
    id: "spk-zhangkai",
    name: "张凯",
    role: "移动端研发",
    color: "#4F46E5",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces",
    voiceprintScore: 0.93,
  },
];

export const defaultVideoPrompts: VideoPromptConfig[] = [
  {
    id: "vp-1",
    name: "白板与系统架构图抓拍",
    category: "whiteboard",
    promptText: "当检测到演讲者在白板前画图、写公式或投影白板图表时，自动触发清晰帧快照并提取文字与连线结构。",
    triggerMode: "interval",
    intervalSeconds: 60,
    motionSensitivity: "high",
    isEnabled: true,
    aiRuleDescription: "每隔60秒或检测到白板笔迹显著增加时，抓拍高清图并关联至当前发言段落。",
  },
  {
    id: "vp-2",
    name: "PPT 关键幻灯页与表格截屏",
    category: "slide",
    promptText: "识别投影屏幕或大屏 PPT 翻页动作，对包含核心数据表格、架构图的幻灯片进行几何矫正截屏。",
    triggerMode: "ai_event",
    intervalSeconds: 45,
    motionSensitivity: "medium",
    isEnabled: true,
    aiRuleDescription: "AI 视觉事件触发：当大屏画面发生翻页且停留超过5秒时，自动截屏并生成 OCR 摘要。",
  },
  {
    id: "vp-3",
    name: "决议与举手共识抓拍",
    category: "gesture",
    promptText: "检测到参会者举手、起立或就某一方案达成表决共识时，拍摄现场全景快照记录决议瞬间。",
    triggerMode: "voice_cue",
    intervalSeconds: 120,
    motionSensitivity: "medium",
    isEnabled: true,
    aiRuleDescription: "当语音中识别到'大家同意吗'、'举手表决'或'一致通过'等关键词时自动触发拍照。",
  },
  {
    id: "vp-4",
    name: "硬件样品与实物特写",
    category: "custom",
    promptText: "特写拍摄工牌样机、PCB 板、墨水屏显示效果等实物演示细节。",
    triggerMode: "manual",
    intervalSeconds: 90,
    motionSensitivity: "low",
    isEnabled: false,
    aiRuleDescription: "手动触发或根据语音指令'记录样品细节'触发微距对焦拍摄。",
  },
];

export const defaultReportTemplates: ReportTemplate[] = [
  {
    id: "standard_business",
    name: "标准商务会议纪要",
    description: "适用于日常项目周会、跨部门沟通与高管汇报，突出执行摘要与决议清单。",
    badgeTag: "高管/商务推荐",
    category: "business",
    sections: [
      { id: "s-summary", title: "一、执行摘要 (Executive Summary)", enabled: true, type: "summary" },
      { id: "s-decisions", title: "二、核心决议事项 (Decisions)", enabled: true, type: "decisions" },
      { id: "s-actions", title: "三、待办任务分派 (Action Matrix)", enabled: true, type: "action_matrix" },
      { id: "s-graphic", title: "四、图文纪要与白板快照", enabled: true, type: "graphic_notes" },
      { id: "s-timeline", title: "五、会议讨论脉络 (Timeline)", enabled: false, type: "timeline" },
    ],
    customPromptInstruction: "强调商务严谨性，输出重点决议与带责任人、截止日期的待办清单。",
  },
  {
    id: "tech_architecture",
    name: "技术架构评审报告",
    description: "专注于系统设计、协议制定、硬件功耗与算法性能指标评审。",
    badgeTag: "研发/架构专用",
    category: "technical",
    sections: [
      { id: "s-summary", title: "一、架构目标与背景", enabled: true, type: "summary" },
      { id: "s-graphic", title: "二、白板架构图与数据流分析", enabled: true, type: "graphic_notes" },
      { id: "s-decisions", title: "三、技术栈选型与协议定案", enabled: true, type: "decisions" },
      { id: "s-actions", title: "四、研发排期与风险规避项", enabled: true, type: "action_matrix" },
      { id: "s-timeline", title: "五、分模块研讨记录", enabled: true, type: "timeline" },
    ],
    customPromptInstruction: "突出技术术语准确性、数据流图解析与接口约束条件。",
  },
  {
    id: "agile_standup",
    name: "敏捷站会与任务看板",
    description: "简练明快，围绕'昨天做了什么/今天做什么/阻碍风险'生成任务卡片。",
    badgeTag: "敏捷迭代",
    category: "agile",
    sections: [
      { id: "s-summary", title: "一、站会速览", enabled: true, type: "summary" },
      { id: "s-actions", title: "二、今日重点跟进 (To-Do Matrix)", enabled: true, type: "action_matrix" },
      { id: "s-decisions", title: "三、风险与阻塞点 (Blockers)", enabled: true, type: "decisions" },
    ],
    customPromptInstruction: "字数紧凑，重点标注阻碍项与今日交付物。",
  },
  {
    id: "multilingual_memo",
    name: "涉外双语交付备忘录",
    description: "中英双语对齐，适合跨国协作、外企客户沟通与跨时区同步。",
    badgeTag: "中英双语",
    category: "multilingual",
    sections: [
      { id: "s-summary", title: "Executive Summary / 执行摘要", enabled: true, type: "summary" },
      { id: "s-decisions", title: "Key Agreements / 核心共识", enabled: true, type: "decisions" },
      { id: "s-actions", title: "Action Plan & Next Steps / 行动计划", enabled: true, type: "action_matrix" },
      { id: "s-graphic", title: "Visual Assets / 图文资料", enabled: true, type: "graphic_notes" },
    ],
    customPromptInstruction: "提供中英文对照版本，格式整齐，术语国际化。",
  },
];

// Screenshot 3 Infographic SVG Generator
const hardwareQualityInfographicSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="780" viewBox="0 0 600 780" fill="none">
  <rect width="600" height="780" rx="16" fill="%23ffffff" stroke="%23e2e8f0" stroke-width="2"/>
  <rect x="0" y="0" width="600" height="80" rx="16" fill="%23f8fafc"/>
  <text x="30" y="42" fill="%230f172a" font-family="sans-serif" font-weight="bold" font-size="20">硬件质量与AI研发进展</text>
  <text x="30" y="65" fill="%2364748b" font-family="sans-serif" font-size="12">聚焦Flash失效风险规避、BOM规范重构及Agent数据打通策略规整</text>
  
  <!-- Section 01 -->
  <rect x="25" y="95" width="550" height="24" rx="4" fill="%23fef3c7"/>
  <text x="35" y="112" fill="%23b45309" font-family="sans-serif" font-weight="bold" font-size="12">01 / 硬件质量与研发</text>
  
  <rect x="25" y="125" width="175" height="150" rx="8" fill="%23fffbeb" stroke="%23fde68a"/>
  <text x="35" y="145" fill="%23d97706" font-family="sans-serif" font-weight="bold" font-size="11">▲ 恒硕Flash失效风险</text>
  <text x="35" y="165" fill="%2378350f" font-family="sans-serif" font-size="9.5">• 1GB/2GB/4GB全容量均出现40台读写失效异常，涉及多物料代码</text>
  <text x="35" y="195" fill="%2378350f" font-family="sans-serif" font-size="9.5">• 正在排查全波段产线1万台，开启近三批抽检（内含8-96批）不良排查</text>
  <text x="35" y="230" fill="%2378350f" font-family="sans-serif" font-size="9.5">• 评估安排今天内进行抗干扰强度及高温高湿测试（ORT）</text>

  <rect x="212" y="125" width="175" height="150" rx="8" fill="%23fffbeb" stroke="%23fde68a"/>
  <text x="222" y="145" fill="%23d97706" font-family="sans-serif" font-weight="bold" font-size="11">▲ 新品测试与问题</text>
  <text x="222" y="165" fill="%2378350f" font-family="sans-serif" font-size="9.5">• 523C Q扫描头装饰块模具修改，预计下周一上线新批次“经一审”走线</text>
  <text x="222" y="195" fill="%2378350f" font-family="sans-serif" font-size="9.5">• K50锁批次偶发无响应，板卡混发无外部版本显性标签</text>
  <text x="222" y="230" fill="%2378350f" font-family="sans-serif" font-size="9.5">• 强化K30高功耗自检优化机制与BOM图纸受控</text>

  <rect x="400" y="125" width="175" height="150" rx="8" fill="%23fffbeb" stroke="%23fde68a"/>
  <text x="410" y="145" fill="%23d97706" font-family="sans-serif" font-weight="bold" font-size="11">▲ BOM与文档规范</text>
  <text x="410" y="165" fill="%2378350f" font-family="sans-serif" font-size="9.5">• 部分项目配件更新内容与图纸不符，引发生产混乱</text>
  <text x="410" y="195" fill="%2378350f" font-family="sans-serif" font-size="9.5">• 明确规定：下周起全流程采用BOM规范版本，不带新版本号不允许打样</text>
  <text x="410" y="235" fill="%2378350f" font-family="sans-serif" font-size="9.5">• 建立严格的图纸一致性校验机制</text>

  <!-- Section 02 & 03 -->
  <rect x="25" y="285" width="265" height="24" rx="4" fill="%23dcfce7"/>
  <text x="35" y="302" fill="%2315803d" font-family="sans-serif" font-weight="bold" font-size="12">02 / 软件研发与Agent</text>

  <rect x="310" y="285" width="265" height="24" rx="4" fill="%23f3e8ff"/>
  <text x="320" y="302" fill="%237e22ce" font-family="sans-serif" font-weight="bold" font-size="12">03 / AI能力与新规划</text>

  <rect x="25" y="315" width="128" height="135" rx="8" fill="%23f0fdf4" stroke="%23bbf7d0"/>
  <text x="33" y="333" fill="%2316a34a" font-family="sans-serif" font-weight="bold" font-size="10.5">工牌与水牌测试</text>
  <text x="33" y="352" fill="%23166534" font-family="sans-serif" font-size="9">• 工牌二轮专项测试中</text>
  <text x="33" y="370" fill="%23166534" font-family="sans-serif" font-size="9">• 水牌演示已基本完成</text>
  <text x="33" y="390" fill="%23166534" font-family="sans-serif" font-size="9">• 联动延迟压降至300ms</text>

  <rect x="162" y="315" width="128" height="135" rx="8" fill="%23f0fdf4" stroke="%23bbf7d0"/>
  <text x="170" y="333" fill="%2316a34a" font-family="sans-serif" font-weight="bold" font-size="10.5">架构与通用版</text>
  <text x="170" y="352" fill="%23166534" font-family="sans-serif" font-size="9">• Agent跨端解耦重构</text>
  <text x="170" y="370" fill="%23166534" font-family="sans-serif" font-size="9">• 协同覆盖达80%场景</text>
  <text x="170" y="390" fill="%23166534" font-family="sans-serif" font-size="9">• 离线优先双向缓存机制</text>

  <rect x="310" y="315" width="128" height="135" rx="8" fill="%23faf5ff" stroke="%23e9d5ff"/>
  <text x="318" y="333" fill="%239333ea" font-family="sans-serif" font-weight="bold" font-size="10.5">Agent专属调整</text>
  <text x="318" y="352" fill="%23581c87" font-family="sans-serif" font-size="9">• 推进跨天跨场景感知</text>
  <text x="318" y="370" fill="%23581c87" font-family="sans-serif" font-size="9">• 统一空间看板交互规范</text>
  <text x="318" y="390" fill="%23581c87" font-family="sans-serif" font-size="9">• 双语即时字幕与声纹</text>

  <rect x="447" y="315" width="128" height="135" rx="8" fill="%23faf5ff" stroke="%23e9d5ff"/>
  <text x="455" y="333" fill="%239333ea" font-family="sans-serif" font-weight="bold" font-size="10.5">ev工具与国际化</text>
  <text x="455" y="352" fill="%23581c87" font-family="sans-serif" font-size="9">• 9月底平台控制完成</text>
  <text x="455" y="370" fill="%23581c87" font-family="sans-serif" font-size="9">• 国际化定于10月15日</text>
  <text x="455" y="390" fill="%23581c87" font-family="sans-serif" font-size="9">• 多时区多语言保障</text>

  <!-- Section 04 Action Table -->
  <rect x="25" y="460" width="550" height="24" rx="4" fill="%23e0f2fe"/>
  <text x="35" y="477" fill="%230369a1" font-family="sans-serif" font-weight="bold" font-size="12">04 / 关键行动项 (Action Matrix)</text>
  
  <rect x="25" y="490" width="550" height="150" rx="8" fill="%23f8fafc" stroke="%23cbd5e1"/>
  <line x1="25" y1="520" x2="575" y2="520" stroke="%23e2e8f0" stroke-width="1.5"/>
  <text x="40" y="510" fill="%23475569" font-family="sans-serif" font-weight="bold" font-size="10">行动项内容</text>
  <text x="310" y="510" fill="%23475569" font-family="sans-serif" font-weight="bold" font-size="10">负责人</text>
  <text x="410" y="510" fill="%23475569" font-family="sans-serif" font-weight="bold" font-size="10">时间节点</text>
  <text x="510" y="510" fill="%23475569" font-family="sans-serif" font-weight="bold" font-size="10">状态</text>

  <!-- Row 1 -->
  <text x="40" y="542" fill="%231e293b" font-family="sans-serif" font-size="10">恒硕Flash全产线增量10万次ON/OFF测试</text>
  <text x="310" y="542" fill="%23334155" font-family="sans-serif" font-size="10">许向征</text>
  <text x="410" y="542" fill="%23334155" font-family="sans-serif" font-size="10">今天内</text>
  <rect x="505" y="530" width="40" height="18" rx="4" fill="%23fee2e2"/>
  <text x="525" y="543" fill="%23dc2626" font-family="sans-serif" font-weight="bold" font-size="9" text-anchor="middle">紧迫</text>

  <!-- Row 2 -->
  <line x1="25" y1="558" x2="575" y2="558" stroke="%23f1f5f9"/>
  <text x="40" y="575" fill="%231e293b" font-family="sans-serif" font-size="10">明确BOM管理规范与全线受控流程</text>
  <text x="310" y="575" fill="%23334155" font-family="sans-serif" font-size="10">许向征/杨洋</text>
  <text x="410" y="575" fill="%23334155" font-family="sans-serif" font-size="10">下周</text>
  <rect x="505" y="563" width="40" height="18" rx="4" fill="%23fef3c7"/>
  <text x="525" y="576" fill="%23d97706" font-family="sans-serif" font-weight="bold" font-size="9" text-anchor="middle">待跟进</text>

  <!-- Row 3 -->
  <line x1="25" y1="591" x2="575" y2="591" stroke="%23f1f5f9"/>
  <text x="40" y="608" fill="%231e293b" font-family="sans-serif" font-size="10">发布新的工牌流程及办公室场景Demo</text>
  <text x="310" y="608" fill="%23334155" font-family="sans-serif" font-size="10">鲁超</text>
  <text x="410" y="608" fill="%23334155" font-family="sans-serif" font-size="10">下周</text>
  <rect x="505" y="596" width="40" height="18" rx="4" fill="%23dcfce7"/>
  <text x="525" y="609" fill="%2316a34a" font-family="sans-serif" font-weight="bold" font-size="9" text-anchor="middle">进行中</text>

  <!-- Row 4 -->
  <line x1="25" y1="624" x2="575" y2="624" stroke="%23f1f5f9"/>
  <text x="40" y="641" fill="%231e293b" font-family="sans-serif" font-size="10">解决新设备水牌物料呆滞及漏测风险</text>
  <text x="310" y="641" fill="%23334155" font-family="sans-serif" font-size="10">质量团队</text>
  <text x="410" y="641" fill="%23334155" font-family="sans-serif" font-size="10">下周</text>
  <rect x="505" y="629" width="40" height="18" rx="4" fill="%23f1f5f9"/>
  <text x="525" y="642" fill="%2364748b" font-family="sans-serif" font-size="9" text-anchor="middle">待排期</text>

  <!-- Section 05 Summary -->
  <rect x="25" y="655" width="550" height="24" rx="4" fill="%23fef3c7"/>
  <text x="35" y="672" fill="%23b45309" font-family="sans-serif" font-weight="bold" font-size="12">05 / 会议定论</text>
  <rect x="25" y="685" width="550" height="70" rx="8" fill="%23fffbeb" stroke="%23fde68a"/>
  <text x="38" y="715" fill="%2392400e" font-family="sans-serif" font-size="10.5">★ 全流程强化质量缺陷归零与ORT检验：严抓Flash物料与BOM受控；Agent架构按场景加速落地赋能。</text>
  <text x="38" y="738" fill="%23b45309" font-family="sans-serif" font-size="9.5">记录设备：小跟班 Pro · AI 会议纪要生成中心</text>
</svg>`;

export const sampleMeetingData: MeetingRecord = {
  id: "meeting-online-weekly",
  title: "线上周会",
  creatorName: "王奇",
  date: "11-24 14:30",
  durationSec: 3822,
  durationText: "01:03:42",
  expireTag: "3天后过期",
  category: "recent",
  status: "completed",
  speakers: defaultSpeakers,
  selectedTemplateId: "tech_architecture",
  syncStatus: "synced",
  lastModified: "2026-11-24 15:35:00",
  videoPrompts: defaultVideoPrompts,
  transcripts: [
    {
      id: "seg-h1",
      speakerId: "spk-haicheng",
      speakerName: "海程",
      timeSec: 158,
      timestamp: "02:38",
      rawText: "我，我知道好像有都都去。我放了五分钟。他们后面呢改成那一个张就是中间的电话，这些设备激活的部分。你好。所以就用的只有这个，没用C2000有点。这边需求咱们。你你有问题。没没没认出来，那个那个是那个是表管理的删掉。反正我也晚上有时间可以有时间关注。you.这是你颜色最基础的功能。你应该没看到。那没体验吧？一起。已完全。你你有没有？嗯有问题专门找到他们那个平台里去。",
      formattedText: "关于设备激活与功能调整：中间增加了电话确认环节。目前主要使用该模块，C2000相关部分暂未启用。表管理中冗余部分已剔除，后续会持续关注平台侧反馈并优化基础交互。",
      tag: "汇报",
      importance: "medium",
      translations: {
        en: "Regarding device activation and functional changes: A phone confirmation step was added. We are mainly using this module; C2000 parts are temporarily not enabled. Redundant table management has been removed.",
        ja: "デバイスのアクティベーションと機能調整について：途中に電話確認ステップが追加されました。冗長なテーブル管理は削除され、引き続き最適化を進めます。",
      },
    },
    {
      id: "seg-h2",
      speakerId: "spk-haicheng",
      speakerName: "海程",
      timeSec: 233,
      timestamp: "03:53",
      rawText: "嗯那节目问题错了吗？就是谁谁他们这边通过。East.好。maybe.啊。好，拜拜。",
      formattedText: "确认流程走通情况，相关接口已通过初步联调验证。",
      tag: "汇报",
      importance: "low",
      translations: {
        en: "Confirmed process flow; relevant interfaces have passed preliminary joint debugging.",
      },
    },
    {
      id: "seg-w1",
      speakerId: "spk-wangqi",
      speakerName: "王奇",
      timeSec: 317,
      timestamp: "05:17",
      rawText: "Oh.能不能？不是，但是我觉得我今天我觉得这个。噢行。我也觉得噢你噢你没得说你没得说你没得说。我后两天我跟我自己对话。前天晚上。开始吧。",
      formattedText: "好，大家先梳理各自重点。我们按顺序开始逐项对齐进度，先由品质和硬件开始汇报。",
      tag: "观点",
      importance: "medium",
      translations: {
        en: "Alright, let's align priorities in order. We will start with hardware and quality reports.",
      },
    },
    {
      id: "seg-x1",
      speakerId: "spk-xuxiangzheng",
      speakerName: "许向征",
      timeSec: 353,
      timestamp: "05:53",
      rawText: "啊，七哥，要不我先吧。",
      formattedText: "王总，那我先汇报硬件品质与生产批次问题。",
      tag: "观点",
      importance: "low",
      translations: {
        en: "Mr. Wang, let me report on hardware quality and production batch issues first.",
      },
    },
    {
      id: "seg-w2",
      speakerId: "spk-wangqi",
      speakerName: "王奇",
      timeSec: 356,
      timestamp: "05:56",
      rawText: "嗯。",
      formattedText: "好的，请讲。",
      tag: "观点",
      importance: "low",
    },
    {
      id: "seg-x2",
      speakerId: "spk-xuxiangzheng",
      speakerName: "许向征",
      timeSec: 375,
      timestamp: "06:15",
      rawText: "523C Q新产品扫描头装饰块修改及上线计划已经敲定；K30锁功耗需要做专项自检调整；特别注意K50梅花批次板子版本混淆，王总要求加强整机压测，梳理BOM和图纸管理规范。",
      formattedText: "汇报重点：1. 523C Q新产品扫描头装饰块修改预计下周一上线新批次；2. K30锁功耗需优化；3. K50批次混发问题必须彻底排查，下周起全面推行受控BOM版本号管理，无版本号严禁打样。",
      tag: "汇报",
      importance: "high",
      translations: {
        en: "Key highlights: 1. 523C Q scanner trim modification scheduled for next Monday; 2. K30 lock power optimization; 3. Thoroughly resolve K50 batch confusion, implement controlled BOM version management next week.",
      },
      linkedImageId: "img-weekly-1",
    },
    {
      id: "seg-w3",
      speakerId: "spk-wangqi",
      speakerName: "王奇",
      timeSec: 742,
      timestamp: "12:22",
      rawText: "恒硕Flash在1GB/2GB/4GB容量下的读取失败问题，分析失效机理与高温高湿测试ORT规范，必须今天内全产线加测10万次ON/OFF，物料来料检验标准必须全覆盖。",
      formattedText: "关于恒硕Flash读取失效风险：已发现跨容量40台异常，责成品质团队今天内落实全产线10万次ON/OFF压测与ORT高温高湿验证，彻底杜绝隐患！",
      tag: "决议",
      importance: "high",
      translations: {
        en: "Regarding Flash read failure risk: 40 anomaly units detected. The QA team is tasked to execute 100k ON/OFF cycles and ORT environmental testing today.",
      },
    },
    {
      id: "seg-xk1",
      speakerId: "spk-xingkong",
      speakerName: "行空",
      timeSec: 1720,
      timestamp: "28:40",
      rawText: "软件与Agent架构方面，水牌与工牌协同已优化至300ms以内，完成多场景解耦与空间看板适配，ev工具9月底实现平台控制，国际化版本定于10月15日交付。",
      formattedText: "软件与AI进展：智能水牌与工牌端到端协同延迟压降至300ms；完成Agent架构解耦与多端感知；国际化版本定于10月15日正式交付，全面支持多语言即时字幕与声纹分轨。",
      tag: "汇报",
      importance: "high",
      translations: {
        en: "Software & AI update: Smart badge & display badge collaboration latency reduced to <300ms; Agent decoupled for multi-scenario perception; International release set for Oct 15.",
      },
    },
  ],
  images: [
    {
      id: "img-weekly-1",
      timeSec: 360,
      timestamp: "06:00",
      dataUrl: "/assets/whiteboard_snapshot.jpg",
      title: "硬件质量分析 · 现场白板实拍",
      promptTriggerName: "白板与系统架构图抓拍",
      ocrText: "【白板研讨】硬件质量分析\n• Flash 故障排查\n  - Failure 模式：读写错误率、纠错码\n  - Failure Flash：坏块管理\n  - Flash modes：坏块管理、纠错错误率 (ECC纠错)、读写错误率、纠错码\n• 故障链路: 坏块管理 -> 读写错误率 / 纠错码 -> ECC 纠错码管理\n【系统数据流转架构】\n  Hardware (MEA / NER / RVD) <-> Hardware (SIF) -> Data Flow\n  H.P.S (ECC, POM, MSRIO) -> GPR -> Flash Memory Block\n【Action Items 关键行动清单】\n  1. 任务：验证 B002 批次样品 | 负责人：张伟 | 截止日期：10月28日 | 状态：进行中",
      description: "工牌摄像头现场实拍白板讨论：聚焦 Flash 读写错误率、ECC 纠错机制与坏块管理排查，右侧同步记录批次样品验证等核心待办行动项。",
      tags: ["硬件质量分析", "Flash故障排查", "白板板书", "ECC纠错", "待办矩阵"],
      annotations: [
        {
          id: "ann-hw-1",
          type: "rect",
          color: "#EF4444",
          x: 200,
          y: 220,
          width: 320,
          height: 260,
        },
        {
          id: "ann-hw-2",
          type: "text",
          color: "#EF4444",
          x: 220,
          y: 200,
          text: "★ 重点分析：Flash 读写错误与ECC纠错",
        },
      ],
      linkedSegmentId: "seg-x2",
    },
  ],
  summary: {
    title: "硬件质量与AI研发进展",
    attendeesText: "本经, 行空, 张贵锋, 黄菲, 王宁, 鲁超, 张凯, 王奇, 刺魂, 许向征",
    executiveSummary: "本次会议主要同步硬件产品（工牌、门禁机、水牌）研发与量产质量进展，深入剖析恒硕Flash读写失效风险与K系列门锁功耗问题，明确BOM图纸管理规范与强化测试策略；同时审定多场景Agent架构解耦与国际化交付时间表。",
    keyPoints: [
      "【硬件质量与研发】恒硕Flash存在批次失效风险，严令工厂即日起开展10万次全检与ORT测试；K30锁功耗需优化。",
      "【软件研发与Agent】工牌二轮专项测试完成，水牌与工牌端到端协同延迟压降至300ms；完成Agent架构解耦与工作台适配。",
      "【AI能力与国际化】ev工具9月底实现平台控制，国际化版本定于10月15日交付，全流程支持中英日多语言转写与字幕。",
    ],
    actionItems: [
      {
        id: "act-hw-1",
        task: "恒硕Flash全产线增量10万次ON/OFF测试",
        assignee: "许向征",
        deadline: "今天内",
        priority: "high",
        completed: false,
      },
      {
        id: "act-hw-2",
        task: "明确BOM管理规范与全线受控流程",
        assignee: "许向征/杨洋",
        deadline: "下周",
        priority: "high",
        completed: false,
      },
      {
        id: "act-hw-3",
        task: "发布新的工牌流程及办公室场景Demo",
        assignee: "鲁超",
        deadline: "下周",
        priority: "medium",
        completed: true,
      },
      {
        id: "act-hw-4",
        task: "解决新设备水牌物料呆滞及漏测风险",
        assignee: "质量团队",
        deadline: "下周",
        priority: "medium",
        completed: false,
      },
    ],
    decisions: [
      "全流程强化质量缺陷归零与ORT检验：严抓Flash物料与BOM受控。",
      "Agent架构按场景加速解耦落地，全力保障10月15日国际化版本交付。",
    ],
    visualInsights: [
      "全景白板图已提取 5 大核心研讨模块，并同步生成 1-bit 墨水屏下发点阵卡片。",
      "行动矩阵涵盖 4 项关键责任人分派，已自动关联日程待办。",
    ],
    generatedAt: "2026-11-24 15:35",
  },
  chapters: [
    {
      id: "chap-1",
      title: "会议开场与设备激活讨论",
      timeSec: 2,
      timestamp: "00:00:02",
      summary: "会议开始，参会人员陆续进入。海程讨论了关于设备激活、C2000使用情况以及表管理删除等基础功能问题，确认了部分需求和技术细节。",
    },
    {
      id: "chap-2",
      title: "新产品进度与K系列门锁问题汇报",
      timeSec: 317,
      timestamp: "00:05:17",
      summary: "许向征汇报了523C Q新产品扫描头装饰块修改及上线计划；讨论了K30锁功耗需调整的问题；重点讨论了K50梅花生产批次的质量问题、板子版本混淆情况，王奇要求加强整机测试和压测验证，并梳理BOM和图纸管理规范。",
    },
    {
      id: "chap-3",
      title: "Flash存储故障与物料来料检验规范",
      timeSec: 742,
      timestamp: "00:12:22",
      summary: "深入讨论了恒硕Flash在1GB/2GB/4GB容量下的读取失败问题，分析失效机理与高温高湿测试（ORT）规范；同时讨论了物料来料检验标准的完善及文控受控流程。",
    },
    {
      id: "chap-4",
      title: "Agent能力演进与水牌工牌协同测试",
      timeSec: 1720,
      timestamp: "00:28:40",
      summary: "梳理Agent专属服务模式调整，推进跨天跨场景多设备感知能力；演示工牌二轮专项测试与水牌联动架构，协同响应耗时压缩至300ms以内。",
    },
    {
      id: "chap-5",
      title: "国际化多语言支持与行动项分派",
      timeSec: 2710,
      timestamp: "00:45:10",
      summary: "评审中英日韩等外语转写与即时字幕规范，确定下周四交付全功能体验版，各项决议与负责人责任到人。",
    },
  ],
  viewpointTree: [
    {
      id: "vp-root-1",
      title: "硬件质量与研发保障",
      importance: "high",
      children: [
        {
          id: "vp-c1-1",
          title: "恒硕Flash读写失效风险（全产线10万次ON/OFF加测）",
          speakerName: "许向征 / 王奇",
          timestamp: "12:22",
          timeSec: 742,
          importance: "high",
        },
        {
          id: "vp-c1-2",
          title: "K50/K30门锁批次混淆与功耗优化",
          speakerName: "许向征",
          timestamp: "06:15",
          timeSec: 375,
          importance: "medium",
        },
        {
          id: "vp-c1-3",
          title: "推行BOM规范版本号受控机制",
          speakerName: "王奇",
          timestamp: "08:30",
          timeSec: 510,
          importance: "high",
        },
      ],
    },
    {
      id: "vp-root-2",
      title: "软件研发与Agent协同架构",
      importance: "high",
      children: [
        {
          id: "vp-c2-1",
          title: "工牌与水牌端到端协同延迟优化（<300ms）",
          speakerName: "行空",
          timestamp: "28:40",
          timeSec: 1720,
          importance: "high",
        },
        {
          id: "vp-c2-2",
          title: "跨天跨场景多端感知与离线优先缓存",
          speakerName: "张凯",
          timestamp: "32:15",
          timeSec: 1935,
          importance: "medium",
        },
      ],
    },
    {
      id: "vp-root-3",
      title: "国际化交付与多语言AI能力",
      importance: "medium",
      children: [
        {
          id: "vp-c3-1",
          title: "多语言双语字幕与实时翻译引擎集成",
          speakerName: "行空",
          timestamp: "45:10",
          timeSec: 2710,
          importance: "medium",
        },
        {
          id: "vp-c3-2",
          title: "10月15日国际化版本全量交付",
          speakerName: "王奇",
          timestamp: "52:00",
          timeSec: 3120,
          importance: "high",
        },
      ],
    },
  ],
};

export const corridorQuickSyncMeeting: MeetingRecord = {
  id: "rec-corridor-quick-sync",
  title: "走廊碰头 · 固件低功耗与按键防抖快速对齐",
  creatorName: "海程",
  date: "11-24 16:30",
  durationSec: 245,
  durationText: "04:05",
  expireTag: "7天后过期",
  category: "recent",
  status: "completed",
  speakers: defaultSpeakers,
  selectedTemplateId: "standard_business",
  syncStatus: "synced",
  lastModified: "2026-11-24 16:35:00",
  videoPrompts: defaultVideoPrompts,
  transcripts: [
    {
      id: "seg-corr-1",
      speakerId: "spk-haicheng",
      speakerName: "海程",
      timeSec: 8,
      timestamp: "00:08",
      rawText: "王总，正巧走廊碰见！刚才测试工牌在离线走路状态下，弱信号重连导致缓存队列容易丢包，咱们那个 5MB 离线队列的丢弃策略是不是得定一下？",
      formattedText: "走廊移动场景弱信号排查：工牌离线移动时重连偶发丢包，需明确 5MB 离线缓存队列的溢出覆盖机制。",
      tag: "疑问",
      importance: "high",
      translations: {
        en: "Hallway sync: In offline walking state, weak signal reconnection causes packet drops. We need to confirm the overflow drop policy for the 5MB queue.",
      },
    },
    {
      id: "seg-corr-2",
      speakerId: "spk-wangqi",
      speakerName: "王奇",
      timeSec: 36,
      timestamp: "00:36",
      rawText: "走廊和电梯间弱网是典型痛点。策略直接定死：离线队列采用 FIFO 环形覆盖，优先保最新语音；另外走动时加速度传感器被触发，墨水屏不要频繁全刷，做 30 秒防抖和局部差量刷新，省电最关键。",
      formattedText: "决议明确：离线队列采用 FIFO 环形缓冲区覆盖旧包，优先保留最新语音段；墨水屏在检测到走动时禁止全刷，执行 30 秒移动防抖与局部差量刷新以保证续航。",
      tag: "决议",
      importance: "high",
      translations: {
        en: "Decision: Buffer uses FIFO circular overwrite prioritizing latest audio; E-ink forbids full refresh during walking with 30s debounce and partial diff update.",
      },
    },
    {
      id: "seg-corr-3",
      speakerId: "spk-zhangkai",
      speakerName: "张凯",
      timeSec: 88,
      timestamp: "01:28",
      rawText: "移动端 App 这边我刚才看了，断网重连的时候增加了一个状态角标。如果工牌在走廊断开，回到工位蓝牙恢复会自动静默增量同步，不会弹窗打扰用户。",
      formattedText: "移动端同步优化：App 已增加离线状态角标，走出弱网区域回到工位自动触发静默增量同步，无需人工介入。",
      tag: "汇报",
      importance: "medium",
      translations: {
        en: "Mobile app update: Status badge added; silent incremental sync triggers automatically upon returning to desk bluetooth range.",
      },
    },
    {
      id: "seg-corr-4",
      speakerId: "spk-haicheng",
      speakerName: "海程",
      timeSec: 142,
      timestamp: "02:22",
      rawText: "行，那我今天下午 6 点前把 30 秒防抖和局刷的固件测试包打出来，给凯哥联调一下。",
      formattedText: "进度承诺：下午 18:00 前输出带 30 秒防抖与局部刷新的固件联调包供移动端测试。",
      tag: "待办",
      importance: "high",
      translations: {
        en: "Deliverable: Will compile firmware test package with 30s debounce and partial refresh before 18:00 for mobile joint test.",
      },
    },
    {
      id: "seg-corr-5",
      speakerId: "spk-wangqi",
      speakerName: "王奇",
      timeSec: 195,
      timestamp: "03:15",
      rawText: "好，走廊碰头搞定，大家抓紧推进，争取明天上午过产线实测。",
      formattedText: "总结收敛：走廊即时沟通完毕，今日下班前发固件联调，明日上午推进产线实机测试。",
      tag: "观点",
      importance: "low",
      translations: {
        en: "Wrap up: Hallway catchup concluded; proceed with joint test today and production line test tomorrow.",
      },
    },
  ],
  images: [],
  summary: {
    title: "走廊碰头 · 固件低功耗与按键防抖快速对齐 纪要",
    executiveSummary: "研发区走廊即时碰头沟通，王奇、海程与张凯针对工牌在走动弱网环境下的低功耗、离线缓存和墨水屏防抖策略达成快速共识。明确 5MB 离线缓存采用 FIFO 循环覆盖机制优先保障最新语音，走动检测触发 30 秒防抖并改用局部刷新以节省功耗。海程今日 18:00 前交付固件测试包，张凯验证移动端离线静默增量同步。",
    keyPoints: [
      "走廊/移动弱网场景下离线缓存采用 FIFO 环形缓冲区，避免内存溢出与死机",
      "墨水屏增加 30 秒移动防抖，禁止频繁全屏黑白闪烁，大幅降低工牌日常走动功耗",
      "移动端 App 适配静默增量同步，回到工位蓝牙恢复后自动断点续传",
    ],
    decisions: [
      "【决议】离线数据缓存队列上限固定为 5MB，溢出时环形覆盖旧数据，优先保障最新对话",
      "【决议】走动感应期间严禁墨水屏全屏刷新，切换至 30 秒防抖局部差量刷新模式",
    ],
    actionItems: [
      { id: "act-c-1", task: "修改固件 5MB 离线队列 FIFO 覆盖及 30s 局刷防抖逻辑，输出测试包", assignee: "海程", deadline: "今日 18:00", priority: "high", completed: false },
      { id: "act-c-2", task: "移动端验证蓝牙重连后静默增量拉取与本地缓存校验", assignee: "张凯", deadline: "明日 10:00", priority: "medium", completed: false },
    ],
    visualInsights: [
      "日常走廊短碰头自动识别对话说话人，已有效滤除走廊背景杂音与环境混响",
    ],
    generatedAt: "2026-11-24 16:35",
    attendeesText: "王奇, 海程, 张凯",
  },
  chapters: [
    { id: "ch-c-1", title: "走廊偶遇与弱网丢包排查", timeSec: 8, timestamp: "00:08", summary: "海程向王奇反映工牌在走廊离线状态下的弱信号丢包现状。" },
    { id: "ch-c-2", title: "低功耗局刷与FIFO覆盖决策", timeSec: 36, timestamp: "00:36", summary: "王奇敲定离线缓存采用环形覆盖，墨水屏增加 30 秒走动防抖与局部刷新。" },
    { id: "ch-c-3", title: "移动端静默同步与发版承诺", timeSec: 88, timestamp: "01:28", summary: "张凯介绍静默增量同步机制，海程承诺今日 18:00 前输出测试包。" },
  ],
  viewpointTree: [
    {
      id: "vpt-c-1",
      title: "走廊即时沟通决议",
      importance: "high",
      children: [
        { id: "vpt-c-1-1", title: "5MB 离线缓存队列 FIFO 环形覆盖", speakerName: "王奇 / 海程", timestamp: "00:36", timeSec: 36, importance: "high" },
        { id: "vpt-c-1-2", title: "墨水屏 30 秒走动防抖与局部刷新节能", speakerName: "王奇", timestamp: "01:05", timeSec: 65, importance: "high" },
        { id: "vpt-c-1-3", title: "移动端静默增量断点续传", speakerName: "张凯", timestamp: "01:28", timeSec: 88, importance: "medium" },
      ],
    },
  ],
};

export const pantryQuickChatMeeting: MeetingRecord = {
  id: "rec-pantry-quick-chat",
  title: "茶水间碰头 · 墨水屏样机外壳与佩戴手感反馈",
  creatorName: "许向征",
  date: "11-24 11:20",
  durationSec: 165,
  durationText: "02:45",
  expireTag: "6天后过期",
  category: "recent",
  status: "completed",
  speakers: defaultSpeakers,
  selectedTemplateId: "standard_business",
  syncStatus: "synced",
  lastModified: "2026-11-24 11:25:00",
  videoPrompts: defaultVideoPrompts,
  transcripts: [
    {
      id: "seg-pan-1",
      speakerId: "spk-xuxiangzheng",
      speakerName: "许向征",
      timeSec: 5,
      timestamp: "00:05",
      rawText: "本经，泡咖啡正好碰见，昨天那两套加厚夹子的工牌手板样机，你试戴了一天感觉沉不沉？",
      formattedText: "手板样机佩戴手感调研：询问加厚夹子款样机经过全天佩戴后的重量感与舒适度。",
      tag: "疑问",
      importance: "medium",
    },
    {
      id: "seg-pan-2",
      speakerId: "spk-benjing",
      speakerName: "本经",
      timeSec: 32,
      timestamp: "00:32",
      rawText: "重量控制在 35 克以内挺好的，夏天夹在衬衫领口上基本不垂。但那个侧边快捷录音按键，盲操按压反馈稍微偏硬，建议行程加长 0.2 毫米。",
      formattedText: "产品佩戴体验反馈：35g 整体配重轻盈合适，衬衫领口不垂；但侧边录音按键手感偏硬，建议行程延长 0.2mm 以优化盲操确认感。",
      tag: "观点",
      importance: "high",
    },
    {
      id: "seg-pan-3",
      speakerId: "spk-xuxiangzheng",
      speakerName: "许向征",
      timeSec: 75,
      timestamp: "01:15",
      rawText: "收到，我跟结构工程师说下，模具顶针位置微调一下，下周打样试一下软胶手感。",
      formattedText: "结构优化跟进：通知模具厂微调按键行程与软胶按压手感，下周提供新批次试戴。",
      tag: "待办",
      importance: "medium",
    },
  ],
  images: [],
  summary: {
    title: "茶水间碰头 · 墨水屏样机外壳与佩戴手感反馈 纪要",
    executiveSummary: "茶水间日常快速交流，硬件品质专家许向征与产品经理本经沟通了工牌手板样机的实际佩戴体验。确认 35g 配重佩戴舒适不垂领，针对侧边按键手感偏硬问题，敲定结构模具微调按键行程增加 0.2mm，下周验证改良软胶手感。",
    keyPoints: [
      "工牌整机控制在 35g 黄金佩戴重量，衬衫领口与口袋夹持平稳",
      "侧键盲操手感反馈偏硬，结构模具将微调增加 0.2mm 按压行程",
    ],
    decisions: [
      "【决议】保持 35g 轻量化外壳标准不变",
      "【决议】微调侧边按键顶针位置，提升盲操手感",
    ],
    actionItems: [
      { id: "act-pan-1", task: "通知结构工程师微调工牌侧键按压行程与软胶手感", assignee: "许向征", deadline: "11-26 12:00", priority: "medium", completed: false },
    ],
    generatedAt: "2026-11-24 11:25",
    attendeesText: "许向征, 本经",
  },
  chapters: [
    { id: "ch-pan-1", title: "茶水间偶遇与重量佩戴反馈", timeSec: 5, timestamp: "00:05", summary: "本经确认 35g 佩戴轻盈舒适。" },
    { id: "ch-pan-2", title: "侧边按键手感改进建议", timeSec: 32, timestamp: "00:32", summary: "许向征跟进模具行程微调方案。" },
  ],
};

export const presetMeetingsList: MeetingRecord[] = [
  corridorQuickSyncMeeting,
  sampleMeetingData,
  pantryQuickChatMeeting,
  {
    id: "rec-20261124-1001",
    title: "2026-11-24 10:01 录音",
    creatorName: "张凯",
    date: "11-24 10:02",
    durationSec: 11,
    durationText: "00:11",
    category: "recent",
    status: "completed",
    speakers: defaultSpeakers,
    selectedTemplateId: "agile_standup",
    syncStatus: "synced",
    lastModified: "2026-11-24 10:02:15",
    videoPrompts: defaultVideoPrompts,
    transcripts: [
      {
        id: "seg-rec-1",
        speakerId: "spk-zhangkai",
        speakerName: "张凯",
        timeSec: 2,
        timestamp: "00:02",
        rawText: "工牌录音测试，麦克风阵列降噪正常，墨水屏通信链路畅通。",
        formattedText: "工牌录音测试：麦克风阵列降噪正常，墨水屏通信链路畅通。",
        tag: "观点",
      },
    ],
    images: [],
  },
  {
    id: "rec-bv-daily",
    title: "Bv移动端日会",
    creatorName: "张凯",
    date: "11-23 16:48",
    durationSec: 580,
    durationText: "09:40",
    expireTag: "5天后过期",
    category: "recent",
    status: "completed",
    speakers: defaultSpeakers,
    selectedTemplateId: "agile_standup",
    syncStatus: "synced",
    lastModified: "2026-11-23 17:00:00",
    videoPrompts: defaultVideoPrompts,
    transcripts: [
      {
        id: "seg-bv-1",
        speakerId: "spk-zhangkai",
        speakerName: "张凯",
        timeSec: 10,
        timestamp: "00:10",
        rawText: "今天同步移动端离线数据流转与页面交互规范。",
        formattedText: "今天同步移动端离线数据流转与页面交互规范。",
        tag: "汇报",
      },
    ],
    images: [],
  },
  {
    id: "rec-morning-standup",
    title: "早会",
    creatorName: "张凯",
    date: "11-23 10:00",
    durationSec: 2944,
    durationText: "49:04",
    expireTag: "5天后过期",
    category: "recent",
    status: "completed",
    speakers: defaultSpeakers,
    selectedTemplateId: "agile_standup",
    syncStatus: "synced",
    lastModified: "2026-11-23 10:50:00",
    videoPrompts: defaultVideoPrompts,
    transcripts: [],
    images: [],
  },
  {
    id: "rec-call-luchao",
    title: "与鲁超的语音通话_1122",
    creatorName: "张凯",
    date: "11-22 14:03",
    durationSec: 374,
    durationText: "06:14",
    category: "recent",
    status: "completed",
    speakers: defaultSpeakers,
    selectedTemplateId: "standard_business",
    syncStatus: "synced",
    lastModified: "2026-11-22 14:10:00",
    videoPrompts: defaultVideoPrompts,
    transcripts: [],
    images: [],
  },
  {
    id: "rec-bv-badge-daily",
    title: "Bv工牌日会",
    creatorName: "子飞",
    date: "11-21 20:34",
    durationSec: 2242,
    durationText: "37:22",
    category: "my",
    status: "completed",
    speakers: defaultSpeakers,
    selectedTemplateId: "standard_business",
    syncStatus: "synced",
    lastModified: "2026-11-21 21:15:00",
    videoPrompts: defaultVideoPrompts,
    transcripts: [],
    images: [],
  },
  {
    id: "rec-call-fangweijun",
    title: "与方炜俊的语音通话_1121",
    creatorName: "张凯",
    date: "11-21 15:23",
    durationSec: 82,
    durationText: "01:22",
    category: "my",
    status: "completed",
    speakers: defaultSpeakers,
    selectedTemplateId: "standard_business",
    syncStatus: "synced",
    lastModified: "2026-11-21 15:25:00",
    videoPrompts: defaultVideoPrompts,
    transcripts: [],
    images: [],
  },
  {
    id: "rec-call-huimu",
    title: "与卉木的语音通话_1120",
    creatorName: "张凯",
    date: "11-20 17:31",
    durationSec: 25,
    durationText: "00:25",
    category: "my",
    status: "completed",
    speakers: defaultSpeakers,
    selectedTemplateId: "standard_business",
    syncStatus: "synced",
    lastModified: "2026-11-20 17:32:00",
    videoPrompts: defaultVideoPrompts,
    transcripts: [],
    images: [],
  },
  {
    id: "rec-video-duyouquan",
    title: "杜有权发起的视频会议",
    creatorName: "杜有权",
    date: "11-19 18:58",
    durationSec: 315,
    durationText: "05:15",
    expireTag: "已过期",
    category: "shared",
    status: "completed",
    speakers: defaultSpeakers,
    selectedTemplateId: "standard_business",
    syncStatus: "synced",
    lastModified: "2026-11-19 19:05:00",
    videoPrompts: defaultVideoPrompts,
    transcripts: [],
    images: [],
  },
];

export const presetEinkCards: EinkCardData[] = [
  {
    id: "eink-1",
    title: "线上周会核心纪要与待办",
    type: "agenda",
    header: "周会速览 · 硬件与AI",
    subHeader: "2026-11-24 16:30",
    badgeStatus: "已定案",
    mainText: "1. 恒硕Flash 10万次压测 2. BOM规范受控 3. 工牌水牌300ms协同",
    secondaryText: "紧急待办: 许向征(今天内ORT加测) / 鲁超(下周Demo)",
    footer: "SMART BADGE PRO · 周会纪要",
    qrCodeText: "https://smartbadge.ai/meeting/online-weekly",
    ditherAlgorithm: "floyd-steinberg",
    contrastLevel: 55,
    timestamp: "16:35",
  },
  {
    id: "eink-2",
    title: "智能名片与参会状态",
    type: "namecard",
    header: "王奇 · 技术总监",
    subHeader: "AI 智能硬件研发部",
    badgeStatus: "会议研讨中",
    mainText: "当前议题：硬件质量与AI研发进展评审",
    secondaryText: "下个行程: 19:30 跨端系统联调",
    footer: "SMART BADGE PRO · ID: #8821",
    qrCodeText: "https://smartbadge.ai/card/wangqi",
    ditherAlgorithm: "floyd-steinberg",
    contrastLevel: 50,
    timestamp: "18:00",
  },
  {
    id: "eink-3",
    title: "会议重要决议速显",
    type: "decision_card",
    header: "重要决议定案",
    subHeader: "技术委员会",
    badgeStatus: "全员通过",
    mainText: "决议：全面推进质量缺陷归零，10月15日保质交付国际化版本！",
    secondaryText: "表决结果: 10/10 赞成",
    footer: "SMART BADGE · DECISION LOG",
    qrCodeText: "https://smartbadge.ai/decision/v1",
    ditherAlgorithm: "threshold",
    contrastLevel: 60,
    timestamp: "19:10",
  },
];

export const presetVideoGlanceList: VideoGlanceRecord[] = [
  {
    id: "video-pantry-daily",
    title: "茶水间与办公区日常记录",
    thumbnailUrl: "/assets/video_thumb_pantry.jpg",
    uploadTime: "2026-11-24 14:10",
    durationSec: 200,
    durationText: "03:20",
    uploader: "张凯",
    category: "办公日常",
    tags: ["茶水间", "行为识别", "情绪检测", "日常记录"],
    aiEventAnchors: [
      {
        id: "v-ev-1",
        timestamp: "14:15:20",
        timeSec: 35,
        title: "🥤 饮水动作 & 😂 欢快大笑检测",
        confidence: "置信度 99.2%",
        description: "CV模型在茶水区检测到拿起水杯饮水，声学模型捕获峰值 72dB 欢快笑声",
        tags: ["饮水", "大笑"],
        detectedCategory: "action",
      },
      {
        id: "v-ev-2",
        timestamp: "14:18:10",
        timeSec: 75,
        title: "🥣 进食与姿态静止休息",
        confidence: "置信度 94.5%",
        description: "休息区检测到静止进食取用动作，工牌加速度计显示人体姿态平缓静止 10 秒",
        tags: ["进食", "休息"],
        detectedCategory: "action",
      },
      {
        id: "v-ev-3",
        timestamp: "14:22:45",
        timeSec: 125,
        title: "🎴 门禁安全通行卡片核验通过",
        confidence: "置信度 98%",
        description: "门禁控制区域卡片核验通过，自动触发安全通行打卡与状态变更",
        tags: ["通行记录", "身份识别"],
        detectedCategory: "behavior",
      },
      {
        id: "v-ev-4",
        timestamp: "14:25:30",
        timeSec: 165,
        title: "👥 走廊偶遇技术对齐与手势比划",
        confidence: "置信度 96.8%",
        description: "双人站立讨论，视觉捕获肢体手势与工牌双麦立体拾音交互",
        tags: ["技术对齐", "手势比划"],
        detectedCategory: "behavior",
      },
      {
        id: "v-ev-5",
        timestamp: "14:28:10",
        timeSec: 190,
        title: "💻 工位终端代码提交与测试通过",
        confidence: "置信度 99.0%",
        description: "检测到IDE界面与终端测试通过提示，工牌记录任务阶段完成",
        tags: ["开发提交", "工作态"],
        detectedCategory: "behavior",
      },
    ],
  },
  {
    id: "video-workshop-assembly",
    title: "工位硬件 S02 扫描头组装与测试记录",
    thumbnailUrl: "/assets/video_thumb_workshop.jpg",
    uploadTime: "2026-11-24 11:30",
    durationSec: 525,
    durationText: "08:45",
    uploader: "许向征",
    category: "工作实操",
    tags: ["硬件装配", "测试记录", "防静电", "组装实操"],
    aiEventAnchors: [
      {
        id: "v-ev-w1",
        timestamp: "11:32:15",
        timeSec: 65,
        title: "🧤 防静电手环与护目镜佩戴记录",
        confidence: "置信度 99.7%",
        description: "视觉模型识别操作人员防静电手环穿戴完好，自动记录准备就绪状态",
        tags: ["安全防护", "准备就绪"],
        detectedCategory: "safety",
      },
      {
        id: "v-ev-w2",
        timestamp: "11:35:40",
        timeSec: 190,
        title: "🔩 523C 扫描头螺丝扭力定标校验",
        confidence: "置信度 98.4%",
        description: "扭力枪数显屏读数 1.2N·m 自动识别记录，打点记录组装参数",
        tags: ["扭力校验", "关键记录"],
        detectedCategory: "action",
      },
      {
        id: "v-ev-w3",
        timestamp: "11:38:20",
        timeSec: 320,
        title: "⚠️ 工作台杂物提示",
        confidence: "置信度 97.6%",
        description: "检测到测试台表面微小杂质反光，已触发工牌轻微震动提醒",
        tags: ["环境提示", "台面整理"],
        detectedCategory: "safety",
      },
    ],
  },
  {
    id: "video-whiteboard-discuss",
    title: "硬件质量分析与架构全景实拍",
    thumbnailUrl: "/assets/whiteboard_snapshot.jpg",
    uploadTime: "2026-11-23 18:05",
    durationSec: 390,
    durationText: "06:30",
    uploader: "王奇",
    category: "会议看板",
    tags: ["Flash排查", "白板研讨", "架构", "行动项"],
    aiEventAnchors: [
      {
        id: "v-ev-b1",
        timestamp: "18:06:15",
        timeSec: 60,
        title: "📝 许向征白板绘制 Flash 故障链路",
        confidence: "置信度 98.2%",
        description: "视觉 OCR 自动捕获 ECC 纠错与读写错误率结构框图",
        tags: ["Flash失效", "架构框图"],
        detectedCategory: "whiteboard",
      },
      {
        id: "v-ev-b2",
        timestamp: "18:12:22",
        timeSec: 240,
        title: "📊 王奇定案今天内加测 10 万次 ON/OFF",
        confidence: "置信度 99.5%",
        description: "结合语音声纹与板书，自动锁定最高优先级决议锚点",
        tags: ["核心决议", "ORT测试"],
        detectedCategory: "whiteboard",
      },
    ],
  },
];

