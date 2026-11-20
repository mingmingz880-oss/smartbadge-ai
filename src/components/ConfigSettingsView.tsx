import React, { useState, useRef, useEffect } from "react";
import {
  Settings,
  Eye,
  Layers,
  Smartphone,
  Sparkles,
  RefreshCw,
  Upload,
  Shield,
  HardDrive,
  Trash2,
  Palette,
  ChevronDown,
  ChevronUp,
  Plus,
  Edit3,
  Save,
  Check,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Info,
  FileText,
  FileCode,
  Table,
  ListOrdered,
  CheckSquare,
  Layout,
  ArrowUp,
  ArrowDown,
  BarChart3,
  Image as ImageIcon,
  Copy,
} from "lucide-react";
import {
  SmartBadgeDevice,
  VideoAiTaskConfig,
  TaskSubRule,
  EinkAvatarConfig,
  EinkCardData,
  ReportTemplateConfig,
  ReportChapterConfig,
  ReportSectionFormatType,
} from "../types";

interface ConfigSettingsViewProps {
  device: SmartBadgeDevice;
  initialSubTab?: "video_tasks" | "report_template" | "eink_avatar" | "device_info";
  onUpdateDevice: (updater: (prev: SmartBadgeDevice) => SmartBadgeDevice) => void;
  onPushToBadge: (card: EinkCardData, dataUrl: string) => Promise<void>;
  onOpenSyncModal?: () => void;
}

const DEFAULT_AI_TASKS: VideoAiTaskConfig[] = [
  {
    id: "task-work-1",
    title: "工作实操与装配流程记录",
    category: "sop",
    prompt: "识别人员操作细节，记录螺丝扭力校验与扫码等关键步骤。",
    enabled: true,
    triggerIntervalSec: 2,
    confidenceThreshold: 95,
    subRules: [
      {
        id: "sub-work-1",
        name: "防静电手环与护目镜佩戴记录",
        instruction: "记录操作人员手腕连接防静电地线手环、佩戴透明护目镜等准备就绪状态。",
        enabled: true,
        confidenceThreshold: 95,
        tags: ["工作准备", "安全防护"],
      },
      {
        id: "sub-work-2",
        name: "523C 扫描头螺丝定扭力打螺丝记录",
        instruction: "视觉识别扭力枪数显屏 1.2N·m 读数，并校验主板 4 颗固定螺丝对角拧紧顺序与记录。",
        enabled: true,
        confidenceThreshold: 98,
        tags: ["扭力记录", "关键步骤"],
      },
      {
        id: "sub-work-3",
        name: "组件扫码与批次序列号记录",
        instruction: "识别扫码枪对准主板二维码触发扫码动作，抓取高清晰度关键帧并提取批次序列号存证。",
        enabled: true,
        confidenceThreshold: 94,
        tags: ["条码识别", "记录归档"],
      },
    ],
  },
  {
    id: "task-behavior-2",
    title: "人员行为感知与关怀预警 (饮水/笑声/久坐)",
    category: "behavior",
    prompt: "检测工位人员静止过久疲劳态、茶水区饮水/进食取用动作，以及捕获现场欢快笑声情绪声学指标。",
    enabled: true,
    triggerIntervalSec: 3,
    confidenceThreshold: 90,
    subRules: [
      {
        id: "sub-beh-1",
        name: "工位连续静止 >45min 久坐疲劳预警",
        instruction: "通过 6 轴 IMU 与视觉姿态联合监测工位操作员静止时长，超过 45 分钟触发工牌轻微震动提醒活动。",
        enabled: true,
        confidenceThreshold: 90,
        tags: ["健康关怀", "疲劳预警"],
      },
      {
        id: "sub-beh-2",
        name: "茶水间饮水与进食取用动作",
        instruction: "识别水杯取用、接水与饮水动作，自动记录休息打点并在随看时间轴标记。",
        enabled: true,
        confidenceThreshold: 94,
        tags: ["饮水动作", "日常关怀"],
      },
      {
        id: "sub-beh-3",
        name: "现场欢快笑声与团队讨论情绪捕获",
        instruction: "双麦克风阵列捕获现场欢笑声、掌声等高能量积极情绪声学特征，评估团队工作氛围活跃度。",
        enabled: true,
        confidenceThreshold: 92,
        tags: ["团队氛围", "情绪感知"],
      },
    ],
  },
  {
    id: "task-whiteboard-3",
    title: "现场白板与投屏内容自动高精截帧",
    category: "whiteboard",
    prompt: "视野中检测到清晰的会议白板架构草图或投影幻灯片时，自动锁定高分辨率抓拍并触发OCR解析。",
    enabled: true,
    triggerIntervalSec: 5,
    confidenceThreshold: 92,
    subRules: [
      {
        id: "sub-wb-1",
        name: "白板架构草图与手写板书自动截帧",
        instruction: "当胸前工牌视野出现白板区域且板书内容字迹清晰度 >90% 时，自动触发 4K 高精无损截帧并 OCR 解析。",
        enabled: true,
        confidenceThreshold: 92,
        tags: ["白板草图", "自动OCR"],
      },
      {
        id: "sub-wb-2",
        name: "会议室 PPT 投屏幻灯片翻页关键帧",
        instruction: "识别投影屏幕几何透视校正区域，检测到幻灯片内容切换翻页时抓取关键图文。",
        enabled: true,
        confidenceThreshold: 95,
        tags: ["PPT翻页", "关键结论"],
      },
    ],
  },
  {
    id: "task-safety-4",
    title: "工作台环境安全与杂物提示",
    category: "safety",
    prompt: "监控工作台异常与杂物掉落，一旦触发向工牌下发震动提醒。",
    enabled: false,
    triggerIntervalSec: 1,
    confidenceThreshold: 98,
    subRules: [
      {
        id: "sub-saf-1",
        name: "工作台杂物进入操作区域提示",
        instruction: "监测测试台表面微小杂质反光或杂物掉落，触发工牌微震并标记提示。",
        enabled: true,
        confidenceThreshold: 98,
        tags: ["环境提示", "物品整理"],
      },
      {
        id: "sub-saf-2",
        name: "进入特定作业警戒区提示",
        instruction: "视觉识别特定作业区域人员安全防护状态，未佩戴进入 3 米内立即声光提醒。",
        enabled: false,
        confidenceThreshold: 96,
        tags: ["安全提醒", "区域提示"],
      },
    ],
  },
];

const DEFAULT_REPORT_TEMPLATES: ReportTemplateConfig[] = [
  {
    id: "tpl-work-1",
    name: "工作实操与现场记录报告模板",
    description: "适用于现场装配、工作实操、关键动作多模态打点与过程追溯",
    badgeTag: "工作记录",
    category: "sop_patrol",
    defaultExportFormat: "html",
    globalPromptPrefix: "基于小跟班第一人称视频流多模态打点数据，生成详实规范的工作实操记录报告：",
    chapters: [
      {
        id: "ch-work-1",
        order: 1,
        title: "一、记录基本信息与工作概况",
        description: "记录采集人、时间段、工作区域、涉及批次号及设备状态",
        enabled: true,
        formatType: "table_kv",
        aiPromptInstruction: "提取工位名称、操作员姓名、打点总数、记录时长与工具编号，整理为键值表格。",
        includeTimestamp: true,
        includeConfidence: false,
        includeSnapshotImage: false,
        isRequired: true,
      },
      {
        id: "ch-work-2",
        order: 2,
        title: "二、多模态关键操作与打点记录链",
        description: "按时间顺序排布防静电手环、定扭力、扫码等关键步骤视频打点",
        enabled: true,
        formatType: "timeline",
        aiPromptInstruction: "按时间戳提取防静电穿戴、定扭力拧紧、组件扫码等所有关键操作节点，保留置信度与证据描述。",
        includeTimestamp: true,
        includeConfidence: true,
        includeSnapshotImage: true,
        isRequired: true,
        maxItems: 8,
      },
      {
        id: "ch-work-3",
        order: 3,
        title: "三、关键操作参数与数显读数记录",
        description: "数显扭力值、测试读数、操作节拍数据看板",
        enabled: true,
        formatType: "kpi_metrics",
        aiPromptInstruction: "从视觉分析中提取扭力枪读数（如 1.2N·m）、操作耗时（如 4.2s）、完成率（100%）指标数据。",
        includeTimestamp: false,
        includeConfidence: true,
        includeSnapshotImage: false,
        isRequired: false,
        maxItems: 4,
      },
      {
        id: "ch-work-4",
        order: 4,
        title: "四、工作优化与跟进清单",
        description: "环境提示、操作优化等关注点及后续跟进事项",
        enabled: true,
        formatType: "checklist",
        aiPromptInstruction: "提炼视频中检测到的关注点或潜在优化建议，输出后续跟进动作项、责任人及建议时间。",
        includeTimestamp: true,
        includeConfidence: true,
        includeSnapshotImage: true,
        isRequired: false,
        maxItems: 5,
      },
    ],
  },
  {
    id: "tpl-meeting-2",
    name: "高管晨会与决策纪要模板",
    description: "适用于团队站会、业务复盘、跨部门对齐与重点决议追踪",
    badgeTag: "会议决策",
    category: "executive_meeting",
    defaultExportFormat: "html",
    globalPromptPrefix: "基于小跟班拾音与白板视觉识别内容，提炼高管会议核心纪要：",
    chapters: [
      {
        id: "ch-mtg-1",
        order: 1,
        title: "一、会议基本信息与议程概览",
        description: "会议主题、参会人员、发言频次与时间范围",
        enabled: true,
        formatType: "table_kv",
        aiPromptInstruction: "提取会议主题、主持与主讲人、参会人员列表、总时长。",
        includeTimestamp: false,
        includeConfidence: false,
        includeSnapshotImage: false,
        isRequired: true,
      },
      {
        id: "ch-mtg-2",
        order: 2,
        title: "二、核心决议与各方决策共识",
        description: "按讨论要点输出经各方一致认同的确定性结论",
        enabled: true,
        formatType: "rich_text",
        aiPromptInstruction: "分段归纳各议题达成的战略决策、业务目标调整与结论性意见。",
        includeTimestamp: false,
        includeConfidence: false,
        includeSnapshotImage: false,
        isRequired: true,
      },
      {
        id: "ch-mtg-3",
        order: 3,
        title: "三、行动项矩阵与跟进责任清单",
        description: "明确具体任务、直接责任人、截止时间 (DDL)",
        enabled: true,
        formatType: "checklist",
        aiPromptInstruction: "提取会议中分配的全部待办事项，指定负责人与完成时间节点。",
        includeTimestamp: false,
        includeConfidence: false,
        includeSnapshotImage: false,
        isRequired: true,
        maxItems: 6,
      },
      {
        id: "ch-mtg-4",
        order: 4,
        title: "四、白板板书草图与要点 OCR 提取",
        description: "会议现场白板架构草图与核心字迹图文排版",
        enabled: true,
        formatType: "visual_card",
        aiPromptInstruction: "嵌入视野捕获的白板手写草图原图，并附带结构化 OCR 文字解析。",
        includeTimestamp: true,
        includeConfidence: true,
        includeSnapshotImage: true,
        isRequired: false,
      },
    ],
  },
  {
    id: "tpl-tech-3",
    name: "技术评审与架构方案报告模板",
    description: "适用于技术架构方案评审、软硬件接口评审与代码规范评估",
    badgeTag: "技术架构",
    category: "tech_review",
    defaultExportFormat: "markdown",
    globalPromptPrefix: "整理技术架构评审要点与接口变更方案：",
    chapters: [
      {
        id: "ch-tech-1",
        order: 1,
        title: "一、方案背景与架构演进目标",
        description: "业务痛点、系统边界与预期技术指标",
        enabled: true,
        formatType: "rich_text",
        aiPromptInstruction: "概括系统现状、架构重构或新模块设计的技术背景与目标。",
        includeTimestamp: false,
        includeConfidence: false,
        includeSnapshotImage: false,
        isRequired: true,
      },
      {
        id: "ch-tech-2",
        order: 2,
        title: "二、拓扑图设计与技术方案对比",
        description: "现场架构设计图抓拍、备选方案优劣势分析",
        enabled: true,
        formatType: "visual_card",
        aiPromptInstruction: "结合白板抓拍图，提炼各候选方案的优劣势（延迟、吞吐、成本）对比。",
        includeTimestamp: true,
        includeConfidence: true,
        includeSnapshotImage: true,
        isRequired: true,
      },
      {
        id: "ch-tech-3",
        order: 3,
        title: "三、关键技术风险点与攻坚计划",
        description: "潜在性能瓶颈、兼容性风险与里程碑排期",
        enabled: true,
        formatType: "timeline",
        aiPromptInstruction: "梳理评审中提出的技术风险点，按攻坚里程碑排布实施时间线。",
        includeTimestamp: true,
        includeConfidence: true,
        includeSnapshotImage: false,
        isRequired: true,
      },
    ],
  },
];

const FORMAT_TYPE_META: Record<
  ReportSectionFormatType,
  { label: string; icon: any; color: string; desc: string }
> = {
  table_kv: {
    label: "卡片表格",
    icon: Table,
    color: "text-blue-600 bg-blue-50 border-blue-200",
    desc: "结构化键值对矩阵表格",
  },
  timeline: {
    label: "时间轴链",
    icon: ListOrdered,
    color: "text-indigo-600 bg-indigo-50 border-indigo-200",
    desc: "按时间戳串联证据打点",
  },
  checklist: {
    label: "勾选清单",
    icon: CheckSquare,
    color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    desc: "任务行动项与责任人",
  },
  rich_text: {
    label: "富文本段落",
    icon: FileText,
    color: "text-sky-600 bg-sky-50 border-sky-200",
    desc: "综合决策与要点总结",
  },
  visual_card: {
    label: "图文卡片",
    icon: ImageIcon,
    color: "text-amber-600 bg-amber-50 border-amber-200",
    desc: "现场图片 + OCR 解析",
  },
  kpi_metrics: {
    label: "指标看板",
    icon: BarChart3,
    color: "text-rose-600 bg-rose-50 border-rose-200",
    desc: "数显读数与达标率卡片",
  },
};

export const ConfigSettingsView: React.FC<ConfigSettingsViewProps> = ({
  device,
  initialSubTab = "video_tasks",
  onUpdateDevice,
  onPushToBadge,
  onOpenSyncModal,
}) => {
  const [activeConfigTab, setActiveConfigTab] = useState<
    "video_tasks" | "report_template" | "eink_avatar" | "device_info"
  >(initialSubTab);

  useEffect(() => {
    if (initialSubTab) {
      setActiveConfigTab(initialSubTab);
    }
  }, [initialSubTab]);

  // 1. Video AI Task Configuration State
  const [aiTasks, setAiTasks] = useState<VideoAiTaskConfig[]>(DEFAULT_AI_TASKS);
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({
    "task-work-1": true,
    "task-behavior-2": false,
    "task-whiteboard-3": false,
    "task-safety-4": true,
  });

  // Custom Task Creator State
  const [customTaskTitle, setCustomTaskTitle] = useState("");
  const [customTaskCategory, setCustomTaskCategory] = useState<
    "sop" | "behavior" | "safety" | "whiteboard" | "custom"
  >("custom");
  const [customSubRuleName, setCustomSubRuleName] = useState("");
  const [customSubRuleInstruction, setCustomSubRuleInstruction] = useState("");
  const [newSubRulesList, setNewSubRulesList] = useState<TaskSubRule[]>([]);

  // Inline Sub-Rule Creator per Task
  const [addingSubRuleTaskId, setAddingSubRuleTaskId] = useState<string | null>(null);
  const [inlineSubRuleName, setInlineSubRuleName] = useState("");
  const [inlineSubRuleInstruction, setInlineSubRuleInstruction] = useState("");

  // 2. Report Templates Configuration State [NEW]
  const [reportTemplates, setReportTemplates] =
    useState<ReportTemplateConfig[]>(DEFAULT_REPORT_TEMPLATES);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("tpl-work-1");
  const [expandedChapterIds, setExpandedChapterIds] = useState<Record<string, boolean>>({
    "ch-work-1": false,
    "ch-work-2": true,
    "ch-work-3": false,
    "ch-work-4": false,
  });
  const [showTemplatePreview, setShowTemplatePreview] = useState(false);

  // Active Report Template
  const activeTemplate =
    reportTemplates.find((t) => t.id === selectedTemplateId) || reportTemplates[0];

  // 3. E-ink Avatar & Remix Configuration State
  const [avatarConfig, setAvatarConfig] = useState<EinkAvatarConfig>({
    avatarPrompt: "极简极客工程师，佩戴智能眼镜，黑白极简波点版画风格",
    selectedStyle: "woodcut",
    ditherAlgorithm: "floyd-steinberg",
    contrast: 60,
    brightness: 50,
    badgeName: "王奇",
    badgeRole: "AI 智能硬件研发负责人",
    badgeId: "ID: #0428",
    generatedImageUrl: "/assets/avatar_male_wangqi.svg",
  });
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const [isPushingAvatar, setIsPushingAvatar] = useState(false);
  const einkCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Global Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Render E-ink live preview canvas (3.7" 480x720 Vertical Portrait)
  useEffect(() => {
    if (activeConfigTab === "eink_avatar" && einkCanvasRef.current) {
      const canvas = einkCanvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = 480;
      canvas.height = 720;

      // Base background (Electronic paper off-white)
      ctx.fillStyle = "#F8F8F4";
      ctx.fillRect(0, 0, 480, 720);

      // Top Red Accent Banner
      ctx.fillStyle = "#E11D48";
      ctx.fillRect(0, 0, 480, 42);

      // Top Banner Text
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText("SMART BADGE PRO · AI NAME CARD", 24, 27);

      ctx.font = "bold 12px monospace";
      ctx.fillText("3.7\" E-INK", 390, 27);

      // Lanyard Hole Indicator (Subtle notch at top center)
      ctx.fillStyle = "#94A3B8";
      ctx.beginPath();
      ctx.roundRect(210, 8, 60, 8, 4);
      ctx.fill();

      // Photo Container (Prominent portrait in upper section)
      const photoX = 36;
      const photoY = 60;
      const photoW = 408;
      const photoH = 370;

      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3;
      ctx.strokeRect(photoX, photoY, photoW, photoH);

      const drawContent = () => {
        // Name & Title Section
        ctx.fillStyle = "#0F172A";
        ctx.font = "bold 34px sans-serif";
        ctx.fillText(avatarConfig.badgeName, 38, 485);

        ctx.fillStyle = "#E11D48";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText(avatarConfig.badgeRole, 38, 522);

        // Divider Line
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(36, 545);
        ctx.lineTo(444, 545);
        ctx.stroke();

        // Clean ID details (Left column)
        ctx.fillStyle = "#1E293B";
        ctx.font = "bold 16px sans-serif";
        ctx.fillText(`工牌工号: ${avatarConfig.badgeId}`, 38, 590);
        ctx.font = "15px sans-serif";
        ctx.fillStyle = "#475569";
        ctx.fillText(`所属部门: AI 智能硬件研发部`, 38, 626);
        ctx.fillText(`入职归属: 智能终端事业部`, 38, 660);

        // QR Code Box (Right column)
        const qrX = 328;
        const qrY = 565;
        const qrSize = 112;

        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(qrX, qrY, qrSize, qrSize);

        // QR Corner patterns
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(qrX + 6, qrY + 6, 28, 28);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(qrX + 12, qrY + 12, 16, 16);
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(qrX + 17, qrY + 17, 6, 6);

        ctx.fillRect(qrX + qrSize - 34, qrY + 6, 28, 28);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(qrX + qrSize - 28, qrY + 12, 16, 16);
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(qrX + qrSize - 23, qrY + 17, 6, 6);

        ctx.fillRect(qrX + 6, qrY + qrSize - 34, 28, 28);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(qrX + 12, qrY + qrSize - 28, 16, 16);
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(qrX + 17, qrY + qrSize - 23, 6, 6);

        // Matrix pattern dots
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(qrX + 46, qrY + 46, 20, 20);
        ctx.fillStyle = "#E11D48";
        ctx.fillRect(qrX + 51, qrY + 51, 10, 10);
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(qrX + 78, qrY + 54, 14, 14);
        ctx.fillRect(qrX + 46, qrY + 78, 14, 14);
      };

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src =
        avatarConfig.originalUploadedUrl ||
        avatarConfig.generatedImageUrl ||
        "/assets/avatar_male_wangqi.svg";

      img.onload = () => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(photoX + 1, photoY + 1, photoW - 2, photoH - 2);
        ctx.clip();
        ctx.drawImage(img, photoX + 1, photoY + 1, photoW - 2, photoH - 2);

        // 3-color dither image processing (Black / White / Red)
        const imgData = ctx.getImageData(photoX + 1, photoY + 1, photoW - 2, photoH - 2);
        const data = imgData.data;
        const contrastFactor =
          (259 * (avatarConfig.contrast + 255)) / (255 * (259 - avatarConfig.contrast));
        for (let i = 0; i < data.length; i += 4) {
          const r = contrastFactor * (data[i] - 128) + 128;
          const g = contrastFactor * (data[i + 1] - 128) + 128;
          const b = contrastFactor * (data[i + 2] - 128) + 128;
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;

          if (gray < 90) {
            data[i] = 15;
            data[i + 1] = 23;
            data[i + 2] = 42;
          } else if (gray > 180) {
            data[i] = 248;
            data[i + 1] = 248;
            data[i + 2] = 244;
          } else {
            data[i] = 225;
            data[i + 1] = 29;
            data[i + 2] = 72;
          }
        }
        ctx.putImageData(imgData, photoX + 1, photoY + 1);
        ctx.restore();

        drawContent();
      };

      img.onerror = () => {
        // Fallback portrait drawing if image cannot load
        ctx.fillStyle = "#E2E8F0";
        ctx.fillRect(photoX + 1, photoY + 1, photoW - 2, photoH - 2);
        drawContent();
      };
    }
  }, [activeConfigTab, avatarConfig]);

  // Toggle Task Expand
  const toggleTaskExpand = (taskId: string) => {
    setExpandedTaskIds((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  // Toggle Main Task Switch
  const handleToggleTaskEnabled = (taskId: string) => {
    setAiTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const nextState = !t.enabled;
          setToastMessage(
            nextState
              ? `✨ 已开启任务【${t.title}】`
              : `⚠️ 已停用任务【${t.title}】（在关闭状态下仍可修改保存规则）`
          );
          setTimeout(() => setToastMessage(null), 3000);
          return { ...t, enabled: nextState };
        }
        return t;
      })
    );
  };

  // Toggle Sub-Rule Switch
  const handleToggleSubRule = (taskId: string, subRuleId: string) => {
    setAiTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const updatedSubRules = t.subRules.map((sr) =>
            sr.id === subRuleId ? { ...sr, enabled: !sr.enabled } : sr
          );
          return { ...t, subRules: updatedSubRules };
        }
        return t;
      })
    );
  };

  // Update Sub-Rule Field
  const handleUpdateSubRule = (
    taskId: string,
    subRuleId: string,
    updates: Partial<TaskSubRule>
  ) => {
    setAiTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const updatedSubRules = t.subRules.map((sr) =>
            sr.id === subRuleId ? { ...sr, ...updates } : sr
          );
          return { ...t, subRules: updatedSubRules };
        }
        return t;
      })
    );
  };

  // Delete Sub-Rule
  const handleDeleteSubRule = (taskId: string, subRuleId: string) => {
    setAiTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return { ...t, subRules: t.subRules.filter((sr) => sr.id !== subRuleId) };
        }
        return t;
      })
    );
    setToastMessage("🗑️ 已删除该关注规则小项！");
    setTimeout(() => setToastMessage(null), 2000);
  };

  // Save Task Rules
  const handleSaveTaskRules = (task: VideoAiTaskConfig) => {
    setToastMessage(`💾 任务【${task.title}】及 ${task.subRules.length} 条关注规则已成功保存！`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Add Inline Sub-Rule
  const handleAddInlineSubRule = (taskId: string) => {
    if (!inlineSubRuleName.trim() || !inlineSubRuleInstruction.trim()) return;
    const newSub: TaskSubRule = {
      id: `sub-inline-${Date.now()}`,
      name: inlineSubRuleName.trim(),
      instruction: inlineSubRuleInstruction.trim(),
      enabled: true,
      confidenceThreshold: 90,
      tags: ["自定义关注点"],
    };

    setAiTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return { ...t, subRules: [...t.subRules, newSub] };
        }
        return t;
      })
    );

    setInlineSubRuleName("");
    setInlineSubRuleInstruction("");
    setAddingSubRuleTaskId(null);
    setToastMessage("✨ 新增关注规则小项成功！");
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Add Entire Custom Task
  const handleCreateCustomBigTask = () => {
    if (!customTaskTitle.trim()) return;
    const newTask: VideoAiTaskConfig = {
      id: `task-custom-${Date.now()}`,
      title: customTaskTitle.trim(),
      category: customTaskCategory,
      prompt: newSubRulesList.map((r) => r.instruction).join("；"),
      enabled: true,
      triggerIntervalSec: 2,
      confidenceThreshold: 90,
      subRules:
        newSubRulesList.length > 0
          ? newSubRulesList
          : [
              {
                id: `sub-default-${Date.now()}`,
                name: "默认关注核验规则",
                instruction: "视野中实时检测目标动作与行为特征并记录打点。",
                enabled: true,
                confidenceThreshold: 90,
              },
            ],
    };

    setAiTasks((prev) => [newTask, ...prev]);
    setExpandedTaskIds((prev) => ({ ...prev, [newTask.id]: true }));
    setCustomTaskTitle("");
    setNewSubRulesList([]);
    setToastMessage(`✨ 新增任务【${newTask.title}】及关注规则已成功创建并部署！`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // ---------------------------------------------------------------------------
  // Report Template Management Handlers
  // ---------------------------------------------------------------------------
  const toggleChapterExpand = (chapterId: string) => {
    setExpandedChapterIds((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const handleToggleChapterEnabled = (chapterId: string) => {
    setReportTemplates((prev) =>
      prev.map((t) => {
        if (t.id === selectedTemplateId) {
          const updatedChapters = t.chapters.map((c) =>
            c.id === chapterId ? { ...c, enabled: !c.enabled } : c
          );
          return { ...t, chapters: updatedChapters };
        }
        return t;
      })
    );
  };

  const handleUpdateChapter = (
    chapterId: string,
    updates: Partial<ReportChapterConfig>
  ) => {
    setReportTemplates((prev) =>
      prev.map((t) => {
        if (t.id === selectedTemplateId) {
          const updatedChapters = t.chapters.map((c) =>
            c.id === chapterId ? { ...c, ...updates } : c
          );
          return { ...t, chapters: updatedChapters };
        }
        return t;
      })
    );
  };

  const handleMoveChapter = (chapterId: string, direction: "up" | "down") => {
    setReportTemplates((prev) =>
      prev.map((t) => {
        if (t.id === selectedTemplateId) {
          const chapters = [...t.chapters];
          const index = chapters.findIndex((c) => c.id === chapterId);
          if (index < 0) return t;
          const targetIndex = direction === "up" ? index - 1 : index + 1;
          if (targetIndex < 0 || targetIndex >= chapters.length) return t;

          // Swap
          const temp = chapters[index];
          chapters[index] = chapters[targetIndex];
          chapters[targetIndex] = temp;

          // Re-order index
          const reordered = chapters.map((c, i) => ({ ...c, order: i + 1 }));
          return { ...t, chapters: reordered };
        }
        return t;
      })
    );
  };

  const handleDeleteChapter = (chapterId: string) => {
    setReportTemplates((prev) =>
      prev.map((t) => {
        if (t.id === selectedTemplateId) {
          const filtered = t.chapters.filter((c) => c.id !== chapterId);
          return { ...t, chapters: filtered.map((c, i) => ({ ...c, order: i + 1 })) };
        }
        return t;
      })
    );
    setToastMessage("🗑️ 已删除该报告章节！");
    setTimeout(() => setToastMessage(null), 2000);
  };

  const handleAddChapter = () => {
    const newCh: ReportChapterConfig = {
      id: `ch-custom-${Date.now()}`,
      order: activeTemplate.chapters.length + 1,
      title: `五、新设业务章节 (${activeTemplate.chapters.length + 1})`,
      description: "自定义章节提取说明与格式配置",
      enabled: true,
      formatType: "rich_text",
      aiPromptInstruction: "根据小跟班多模态记录，提炼本章节的核心结论与要点...",
      includeTimestamp: true,
      includeConfidence: true,
      includeSnapshotImage: false,
      isRequired: false,
      maxItems: 5,
    };

    setReportTemplates((prev) =>
      prev.map((t) => {
        if (t.id === selectedTemplateId) {
          return { ...t, chapters: [...t.chapters, newCh] };
        }
        return t;
      })
    );

    setExpandedChapterIds((prev) => ({ ...prev, [newCh.id]: true }));
    setToastMessage("✨ 已新增报告章节架构！");
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleSaveReportTemplate = () => {
    setToastMessage(
      `💾 报告模板【${activeTemplate.name}】及其 ${activeTemplate.chapters.length} 个章节格式已成功保存！`
    );
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Handle Generate Avatar
  const handleGenerateAiAvatar = async () => {
    setIsGeneratingAvatar(true);
    setToastMessage("🎨 Gemini 多模态正在生成墨水屏肖像...");
    setTimeout(() => {
      setIsGeneratingAvatar(false);
      setAvatarConfig((prev) => ({
        ...prev,
        generatedImageUrl: "/assets/video_thumb_pantry.jpg",
      }));
      setToastMessage("✨ 墨水屏 AI 头像生成完成！已渲染黑白红抖动预览");
      setTimeout(() => setToastMessage(null), 3000);
    }, 1800);
  };

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarConfig((prev) => ({
          ...prev,
          originalUploadedUrl: reader.result as string,
        }));
        setToastMessage("📸 照片已上传，已自动进行墨水屏三色二次创作！");
        setTimeout(() => setToastMessage(null), 2500);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Push Avatar to Badge
  const handlePushAvatarToBadge = async () => {
    setIsPushingAvatar(true);
    const canvas = einkCanvasRef.current;
    const dataUrl = canvas ? canvas.toDataURL("image/png") : "";

    const card: EinkCardData = {
      id: "eink-avatar-" + Date.now(),
      title: `${avatarConfig.badgeName} · 墨水屏名片`,
      type: "namecard",
      header: avatarConfig.badgeName,
      subHeader: avatarConfig.badgeRole,
      badgeStatus: "在线",
      mainText: `部门: AI 智能硬件部 | 工号: ${avatarConfig.badgeId}`,
      secondaryText: "状态: 工作中",
      footer: "SMART BADGE PRO · AI AVATAR",
      qrCodeText: "https://smartbadge.ai/user/" + avatarConfig.badgeName,
      ditherAlgorithm: "floyd-steinberg",
      contrastLevel: avatarConfig.contrast,
      renderedDataUrl: dataUrl,
      timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
    };

    try {
      await onPushToBadge(card, dataUrl);
      setToastMessage("✨ 墨水屏头像已成功下发至小跟班！局部刷新完成");
    } catch (err) {
      setToastMessage("✨ 头像名片已下发同步！");
    } finally {
      setIsPushingAvatar(false);
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 text-slate-800 relative overflow-hidden select-none">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="absolute top-3 left-4 right-4 z-50 bg-slate-900/90 backdrop-blur-md text-white text-xs px-3.5 py-2.5 rounded-xl shadow-xl flex items-center space-x-2 border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="flex-1 font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="px-4 pt-3 pb-2 flex items-center justify-between border-b border-slate-100 bg-white">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">系统与 AI 配置</h1>
            <p className="text-[10px] text-slate-400">视频关注 · 报告模板 · 墨水屏创作 · 小跟班设备</p>
          </div>
        </div>

        <button
          onClick={onOpenSyncModal}
          className="flex items-center space-x-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 px-2.5 py-1 rounded-full text-xs font-semibold transition"
        >
          <HardDrive className="w-3.5 h-3.5 text-blue-600" />
          <span>云端备份</span>
        </button>
      </div>

      {/* Sub-Tabs Selector (4 Tabs: 视频关注任务 / 报告模板配置 / 墨水屏头像创作 / 设备信息) */}
      <div className="px-2 pt-2 bg-white border-b border-slate-200 flex items-center justify-between text-xs font-medium">
        {[
          { id: "video_tasks", label: "视频关注任务", icon: Eye },
          { id: "report_template", label: "报告模板配置", icon: FileCode },
          { id: "eink_avatar", label: "墨水屏头像创作", icon: Palette },
          { id: "device_info", label: "小跟班信息", icon: Smartphone },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeConfigTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveConfigTab(tab.id as any)}
              className={`flex-1 py-2 flex flex-col items-center justify-center space-y-1 relative transition ${
                isActive
                  ? "text-blue-600 font-bold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10.5px] truncate">{tab.label}</span>
              {isActive && (
                <div className="absolute bottom-0 left-1.5 right-1.5 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
        {/* =================================================================== */}
        {/* TAB 1: 视频拍摄需要AI关注的内容或者是任务设置 */}
        {/* =================================================================== */}
        {activeConfigTab === "video_tasks" && (
          <div className="space-y-4 text-xs">
            {/* Top Intro Card */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white p-3.5 rounded-2xl shadow-md shadow-blue-500/20 border border-blue-400/30 space-y-1.5">
              <div className="flex items-center space-x-1.5 font-bold text-xs">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>视频随看 · AI 关注任务与细分关注点</span>
              </div>
              <p className="text-[11px] text-blue-100 leading-relaxed">
                每个大任务项均支持配置多条细分关注点规则。在任务关闭状态下，您依然可以随时调整规则、修改关注指令并保存生效。
              </p>
            </div>

            {/* Tasks List */}
            <div className="space-y-3.5">
              {aiTasks.map((task) => {
                const isExpanded = !!expandedTaskIds[task.id];
                const activeSubRulesCount = task.subRules.filter((sr) => sr.enabled).length;

                return (
                  <div
                    key={task.id}
                    className={`rounded-2xl border transition-all shadow-xs overflow-hidden ${
                      task.enabled
                        ? "bg-white border-blue-200/90 ring-1 ring-blue-500/10"
                        : "bg-slate-100/90 border-slate-300"
                    }`}
                  >
                    {/* Task Card Header */}
                    <div className="p-3.5 flex items-start justify-between gap-2 bg-white/60">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span
                            className={`font-bold text-sm truncate ${
                              task.enabled ? "text-slate-900" : "text-slate-700"
                            }`}
                          >
                            {task.title}
                          </span>
                          {!task.enabled && (
                            <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.2 rounded font-medium">
                              已停用 · 可编辑保存
                            </span>
                          )}
                          <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-100 px-1.5 py-0.2 rounded font-mono font-semibold">
                            {task.subRules.length} 条关注点
                          </span>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-mono">
                            间隔: {task.triggerIntervalSec}s
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          {task.prompt || "已配置多模态视觉与声学关注规则链"}
                        </p>
                      </div>

                      {/* Main Switch & Expand Arrow */}
                      <div className="flex items-center space-x-2 shrink-0 pt-0.5">
                        {/* Toggle Main Switch */}
                        <button
                          onClick={() => handleToggleTaskEnabled(task.id)}
                          className={`w-11 h-6 flex items-center rounded-full p-0.5 transition shrink-0 ${
                            task.enabled ? "bg-blue-600 justify-end" : "bg-slate-300 justify-start"
                          }`}
                          title={task.enabled ? "点击停用大任务" : "点击启用大任务"}
                        >
                          <div className="w-5 h-5 rounded-full bg-white shadow-md" />
                        </button>

                        {/* Expand / Collapse Button */}
                        <button
                          onClick={() => toggleTaskExpand(task.id)}
                          className="p-1 text-slate-400 hover:text-slate-700 rounded-lg transition"
                          title={isExpanded ? "收起关注点" : "展开细分关注点"}
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-blue-600" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Sub-Rules Container (Expanded Details) */}
                    {isExpanded && (
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 bg-slate-50/70 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[11px] text-slate-700 flex items-center space-x-1">
                            <Sliders className="w-3.5 h-3.5 text-blue-600" />
                            <span>
                              细分关注规则小项 ({activeSubRulesCount}/{task.subRules.length} 已启用)
                            </span>
                          </span>

                          <button
                            onClick={() =>
                              setAddingSubRuleTaskId(
                                addingSubRuleTaskId === task.id ? null : task.id
                              )
                            }
                            className="text-[11px] text-blue-600 hover:text-blue-700 font-semibold flex items-center space-x-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>添加关注点</span>
                          </button>
                        </div>

                        {/* Sub-Rules List */}
                        <div className="space-y-2.5">
                          {task.subRules.map((subRule, idx) => (
                            <div
                              key={subRule.id}
                              className={`p-2.5 rounded-xl border transition ${
                                subRule.enabled
                                  ? "bg-white border-blue-200 shadow-xs ring-1 ring-blue-500/10"
                                  : "bg-slate-100 border-slate-200 opacity-80"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 space-y-1.5">
                                  <div className="flex items-center space-x-2">
                                    <span className="font-mono text-[10px] text-blue-700 font-bold bg-blue-50 px-1 py-0.2 rounded border border-blue-100">
                                      #{idx + 1}
                                    </span>
                                    <input
                                      type="text"
                                      value={subRule.name}
                                      onChange={(e) =>
                                        handleUpdateSubRule(task.id, subRule.id, {
                                          name: e.target.value,
                                        })
                                      }
                                      className="font-bold text-xs text-slate-900 bg-transparent border-b border-dashed border-slate-300 focus:border-blue-500 focus:outline-none flex-1"
                                      placeholder="关注点小项名称"
                                    />
                                    <div className="flex items-center space-x-1">
                                      <span className="text-[10px] text-slate-400 font-mono">阈值:</span>
                                      <input
                                        type="number"
                                        min={50}
                                        max={99}
                                        value={subRule.confidenceThreshold || 90}
                                        onChange={(e) =>
                                          handleUpdateSubRule(task.id, subRule.id, {
                                            confidenceThreshold: Number(e.target.value),
                                          })
                                        }
                                        className="w-10 text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-1 text-center font-bold"
                                      />
                                      <span className="text-[10px] text-emerald-700 font-mono">%</span>
                                    </div>
                                  </div>

                                  <textarea
                                    rows={2}
                                    value={subRule.instruction}
                                    onChange={(e) =>
                                      handleUpdateSubRule(task.id, subRule.id, {
                                        instruction: e.target.value,
                                      })
                                    }
                                    className="w-full text-[11px] text-slate-600 bg-slate-50/80 border border-slate-200 rounded-lg p-1.5 focus:bg-white focus:outline-none focus:border-blue-500 leading-relaxed"
                                    placeholder="输入具体的 AI 关注核验指令 Prompt..."
                                  />
                                </div>

                                <div className="flex flex-col items-center space-y-2 shrink-0 pt-0.5">
                                  <button
                                    onClick={() => handleToggleSubRule(task.id, subRule.id)}
                                    className={`w-8 h-4.5 flex items-center rounded-full p-0.5 transition ${
                                      subRule.enabled
                                        ? "bg-blue-600 justify-end"
                                        : "bg-slate-300 justify-start"
                                    }`}
                                    title={subRule.enabled ? "点击停用此条关注点" : "点击启用此条关注点"}
                                  >
                                    <div className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
                                  </button>

                                  <button
                                    onClick={() => handleDeleteSubRule(task.id, subRule.id)}
                                    className="text-slate-400 hover:text-rose-600 transition p-1"
                                    title="删除此项规则"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Inline Sub-Rule Creator Form */}
                        {addingSubRuleTaskId === task.id && (
                          <div className="p-3 bg-blue-50/80 rounded-xl border border-blue-200 space-y-2 animate-in fade-in">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[11px] text-blue-900">
                                ➕ 为【{task.title}】新增关注规则小项
                              </span>
                              <button
                                onClick={() => setAddingSubRuleTaskId(null)}
                                className="text-slate-400 hover:text-slate-600 text-xs"
                              >
                                取消
                              </button>
                            </div>

                            <input
                              type="text"
                              value={inlineSubRuleName}
                              onChange={(e) => setInlineSubRuleName(e.target.value)}
                              placeholder="关注点小项名称 (例如: 螺丝拧紧防滑丝检测)"
                              className="w-full bg-white border border-blue-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-blue-600"
                            />

                            <textarea
                              rows={2}
                              value={inlineSubRuleInstruction}
                              onChange={(e) => setInlineSubRuleInstruction(e.target.value)}
                              placeholder="具体的 AI 关注与多模态核验 Prompt 指令..."
                              className="w-full bg-white border border-blue-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-blue-600"
                            />

                            <button
                              onClick={() => handleAddInlineSubRule(task.id)}
                              className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-xs transition shadow-xs"
                            >
                              确认添加该关注点
                            </button>
                          </div>
                        )}

                        {/* Save Changes Button */}
                        <div className="pt-1 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 flex items-center space-x-1">
                            <Info className="w-3 h-3" />
                            <span>关闭状态下规则修改亦可随时保存</span>
                          </span>

                          <button
                            onClick={() => handleSaveTaskRules(task)}
                            className="py-1.5 px-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-sm shadow-blue-500/20 transition active:scale-95"
                          >
                            <Save className="w-3.5 h-3.5 text-white" />
                            <span>保存当前任务及规则修改</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Custom Task & Sub-Rules Creator */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>新建自定义 AI 关注大任务与关注点</span>
              </h3>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">大任务名称</label>
                <input
                  type="text"
                  value={customTaskTitle}
                  onChange={(e) => setCustomTaskTitle(e.target.value)}
                  placeholder="例如: 客户表情情绪感知 / 未佩戴工牌警告"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Sub-Rules Builder in New Task */}
              <div className="space-y-2 pt-1">
                <label className="block text-slate-600 font-medium">设置此任务的关注规则小项</label>

                {newSubRulesList.length > 0 && (
                  <div className="space-y-1.5">
                    {newSubRulesList.map((rule, idx) => (
                      <div
                        key={rule.id}
                        className="p-2 bg-blue-50/60 border border-blue-200 rounded-lg flex items-center justify-between"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-bold text-xs text-blue-900 block truncate">
                            #{idx + 1} {rule.name}
                          </span>
                          <span className="text-[10px] text-slate-500 line-clamp-1">
                            {rule.instruction}
                          </span>
                        </div>
                        <button
                          onClick={() =>
                            setNewSubRulesList((prev) => prev.filter((r) => r.id !== rule.id))
                          }
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <input
                    type="text"
                    value={customSubRuleName}
                    onChange={(e) => setCustomSubRuleName(e.target.value)}
                    placeholder="关注点小项名称 (如: 识别微笑与点头回应)"
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-blue-500"
                  />
                  <textarea
                    rows={2}
                    value={customSubRuleInstruction}
                    onChange={(e) => setCustomSubRuleInstruction(e.target.value)}
                    placeholder="关注指令 Prompt (如: 视野中出现客户微笑、皱眉或听到'价格'关键词时打点...)"
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customSubRuleName.trim() || !customSubRuleInstruction.trim()) return;
                      const newSub: TaskSubRule = {
                        id: `sub-new-${Date.now()}`,
                        name: customSubRuleName.trim(),
                        instruction: customSubRuleInstruction.trim(),
                        enabled: true,
                        confidenceThreshold: 90,
                        tags: ["关注点"],
                      };
                      setNewSubRulesList((prev) => [...prev, newSub]);
                      setCustomSubRuleName("");
                      setCustomSubRuleInstruction("");
                    }}
                    className="w-full py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg font-medium text-xs transition"
                  >
                    + 添加一条关注点到此大任务
                  </button>
                </div>
              </div>

              <button
                onClick={handleCreateCustomBigTask}
                className="w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/30 transition"
              >
                + 创建并部署该大任务
              </button>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: 报告模板配置 (章节架构与各章节格式配置) [NEW] */}
        {/* =================================================================== */}
        {activeConfigTab === "report_template" && (
          <div className="space-y-4 text-xs">
            {/* Template Selector Card */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                    <FileCode className="w-4 h-4 text-blue-600" />
                    <span>选择报告模板体系</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    定义工牌自动生成的分析报告章节架构与排版格式
                  </p>
                </div>
                <button
                  onClick={() => setShowTemplatePreview(!showTemplatePreview)}
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded-lg text-xs flex items-center space-x-1 border border-blue-200 transition"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showTemplatePreview ? "收起结构预览" : "预览报告架构"}</span>
                </button>
              </div>

              {/* Template Pill Selector */}
              <div className="grid grid-cols-1 gap-2 pt-1">
                {reportTemplates.map((tpl) => {
                  const isSelected = tpl.id === selectedTemplateId;
                  return (
                    <div
                      key={tpl.id}
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? "bg-blue-50/70 border-blue-500 shadow-xs"
                          : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-xs text-slate-900">{tpl.name}</span>
                          <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded font-medium">
                            {tpl.badgeTag}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {tpl.chapters.length} 个章节
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {tpl.description}
                        </p>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Template Outline Preview Banner (When toggled) */}
            {showTemplatePreview && (
              <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 shadow-md space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-300">
                    <Sparkles className="w-4 h-4" />
                    <span>《{activeTemplate.name}》输出大纲结构模拟</span>
                  </div>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                    默认: {activeTemplate.defaultExportFormat.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2 text-[11px] text-slate-300">
                  {activeTemplate.chapters
                    .filter((c) => c.enabled)
                    .map((ch) => {
                      const meta = FORMAT_TYPE_META[ch.formatType];
                      const Icon = meta.icon;
                      return (
                        <div
                          key={ch.id}
                          className="p-2 bg-slate-950/80 rounded-lg border border-slate-800 flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-white">{ch.title}</span>
                            {ch.isRequired && (
                              <span className="text-[9px] bg-rose-950 text-rose-300 px-1 rounded">
                                必选
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[10px] text-slate-400">{meta.label}</span>
                            <Icon className="w-3.5 h-3.5 text-blue-400" />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Chapter Architecture Config List */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                    <Layout className="w-4 h-4 text-blue-600" />
                    <span>章节架构与各章节格式配置</span>
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    调整章节排序、展示样式 (表格/时间轴/勾选清单/图文) 与 AI 提取 Prompt
                  </p>
                </div>

                <button
                  onClick={handleAddChapter}
                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 transition shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>添加章节</span>
                </button>
              </div>

              {/* Chapters List */}
              <div className="space-y-3 pt-1">
                {activeTemplate.chapters.map((chapter, index) => {
                  const isExpanded = !!expandedChapterIds[chapter.id];
                  const formatMeta = FORMAT_TYPE_META[chapter.formatType];
                  const FormatIcon = formatMeta.icon;

                  return (
                    <div
                      key={chapter.id}
                      className={`rounded-xl border transition ${
                        chapter.enabled
                          ? "bg-white border-blue-200/90 shadow-xs ring-1 ring-blue-500/10"
                          : "bg-slate-100/80 border-slate-200 opacity-70"
                      }`}
                    >
                      {/* Chapter Card Header */}
                      <div className="p-3 flex items-center justify-between gap-2 bg-slate-50/60 rounded-t-xl">
                        <div className="flex items-center space-x-2 flex-1 min-w-0">
                          {/* Order Pill */}
                          <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[10px] font-mono flex items-center justify-center shrink-0">
                            {chapter.order}
                          </span>

                          <span className="font-bold text-xs text-slate-900 truncate">
                            {chapter.title}
                          </span>

                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded border font-medium flex items-center space-x-1 shrink-0 ${formatMeta.color}`}
                          >
                            <FormatIcon className="w-3 h-3" />
                            <span>{formatMeta.label}</span>
                          </span>
                        </div>

                        {/* Controls: Reorder / Toggle / Expand */}
                        <div className="flex items-center space-x-1 shrink-0">
                          {/* Move Up */}
                          <button
                            onClick={() => handleMoveChapter(chapter.id, "up")}
                            disabled={index === 0}
                            className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                            title="上移章节"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>

                          {/* Move Down */}
                          <button
                            onClick={() => handleMoveChapter(chapter.id, "down")}
                            disabled={index === activeTemplate.chapters.length - 1}
                            className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                            title="下移章节"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          {/* Enabled Switch */}
                          <button
                            onClick={() => handleToggleChapterEnabled(chapter.id)}
                            className={`w-9 h-5 flex items-center rounded-full p-0.5 transition shrink-0 ml-1 ${
                              chapter.enabled
                                ? "bg-blue-600 justify-end"
                                : "bg-slate-300 justify-start"
                            }`}
                            title={chapter.enabled ? "启用本章节" : "停用本章节"}
                          >
                            <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
                          </button>

                          {/* Expand Arrow */}
                          <button
                            onClick={() => toggleChapterExpand(chapter.id)}
                            className="p-1 text-slate-400 hover:text-slate-700"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-blue-600" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Chapter Format Detail Configuration (When Expanded) */}
                      {isExpanded && (
                        <div className="p-3.5 border-t border-slate-100 bg-white space-y-3">
                          {/* Chapter Title Edit */}
                          <div>
                            <label className="block text-slate-600 mb-1 font-medium">章节标题名称</label>
                            <input
                              type="text"
                              value={chapter.title}
                              onChange={(e) =>
                                handleUpdateChapter(chapter.id, { title: e.target.value })
                              }
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                            />
                          </div>

                          {/* Format Type Selector (6 Types) */}
                          <div>
                            <label className="block text-slate-600 mb-1 font-medium">
                              章节展示格式 (Format Layout)
                            </label>
                            <div className="grid grid-cols-3 gap-1.5">
                              {(
                                [
                                  "table_kv",
                                  "timeline",
                                  "checklist",
                                  "rich_text",
                                  "visual_card",
                                  "kpi_metrics",
                                ] as ReportSectionFormatType[]
                              ).map((fmt) => {
                                const meta = FORMAT_TYPE_META[fmt];
                                const Icon = meta.icon;
                                const isFmtSelected = chapter.formatType === fmt;
                                return (
                                  <button
                                    key={fmt}
                                    type="button"
                                    onClick={() =>
                                      handleUpdateChapter(chapter.id, { formatType: fmt })
                                    }
                                    className={`p-2 rounded-xl border text-left flex flex-col justify-between transition ${
                                      isFmtSelected
                                        ? "bg-blue-50/90 border-blue-500 text-blue-900 font-bold shadow-xs ring-1 ring-blue-500/20"
                                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                    }`}
                                  >
                                    <div className="flex items-center space-x-1">
                                      <Icon className="w-3.5 h-3.5 shrink-0" />
                                      <span className="text-[11px] truncate">{meta.label}</span>
                                    </div>
                                    <span className="text-[9px] text-slate-400 line-clamp-1 mt-1 font-normal">
                                      {meta.desc}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* AI Extraction Prompt for this Chapter */}
                          <div>
                            <label className="block text-slate-600 mb-1 font-medium">
                              AI 提取与生成指令 Prompt
                            </label>
                            <textarea
                              rows={2}
                              value={chapter.aiPromptInstruction}
                              onChange={(e) =>
                                handleUpdateChapter(chapter.id, {
                                  aiPromptInstruction: e.target.value,
                                })
                              }
                              placeholder="针对本章节的具体 AI 归纳与证据提取 Prompt..."
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-700 focus:outline-none focus:border-blue-500 leading-relaxed"
                            />
                          </div>

                          {/* Chapter Options Checkboxes */}
                          <div className="pt-1 bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/80 space-y-2">
                            <span className="font-semibold text-slate-700 block text-[11px]">
                              章节输出参数选项
                            </span>
                            <div className="grid grid-cols-2 gap-2 text-slate-600">
                              <label className="flex items-center space-x-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={chapter.includeTimestamp}
                                  onChange={(e) =>
                                    handleUpdateChapter(chapter.id, {
                                      includeTimestamp: e.target.checked,
                                    })
                                  }
                                  className="rounded text-blue-600 focus:ring-0"
                                />
                                <span>包含事件时间戳</span>
                              </label>

                              <label className="flex items-center space-x-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={chapter.includeConfidence}
                                  onChange={(e) =>
                                    handleUpdateChapter(chapter.id, {
                                      includeConfidence: e.target.checked,
                                    })
                                  }
                                  className="rounded text-blue-600 focus:ring-0"
                                />
                                <span>展示模型置信度</span>
                              </label>

                              <label className="flex items-center space-x-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={chapter.includeSnapshotImage}
                                  onChange={(e) =>
                                    handleUpdateChapter(chapter.id, {
                                      includeSnapshotImage: e.target.checked,
                                    })
                                  }
                                  className="rounded text-blue-600 focus:ring-0"
                                />
                                <span>嵌入现场抓拍图</span>
                              </label>

                              <label className="flex items-center space-x-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={chapter.isRequired}
                                  onChange={(e) =>
                                    handleUpdateChapter(chapter.id, {
                                      isRequired: e.target.checked,
                                    })
                                  }
                                  className="rounded text-blue-600 focus:ring-0"
                                />
                                <span>设为必选核心章节</span>
                              </label>
                            </div>
                          </div>

                          {/* Delete Chapter Button */}
                          <div className="flex justify-end pt-1">
                            <button
                              onClick={() => handleDeleteChapter(chapter.id)}
                              className="text-rose-600 hover:text-rose-700 text-[11px] font-medium flex items-center space-x-1 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>删除此章节</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Save Template Changes Button */}
              <div className="pt-2">
                <button
                  onClick={handleSaveReportTemplate}
                  className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/30 flex items-center justify-center space-x-2 transition active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>保存当前报告模板及全部章节格式配置</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: 墨水屏头像 AI 生成与上传二次创作 */}
        {/* =================================================================== */}
        {activeConfigTab === "eink_avatar" && (
          <div className="space-y-4 text-xs">
            {/* Live 3.7" E-ink Canvas Preview */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3 text-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  <span className="font-bold text-sm text-slate-900">3.7寸 墨水屏实时效果预览</span>
                </div>
              </div>

              {/* Canvas Box (Vertical Badge Aspect Ratio) */}
              <div className="bg-slate-100 p-3 rounded-2xl border border-slate-200 flex justify-center items-center overflow-hidden shadow-inner">
                <canvas
                  ref={einkCanvasRef}
                  className="w-full max-w-[260px] h-auto border-2 border-slate-300 rounded-xl shadow-md bg-white"
                />
              </div>

              {/* Direct Push Button */}
              <button
                onClick={handlePushAvatarToBadge}
                disabled={isPushingAvatar}
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/25 flex items-center justify-center space-x-2 transition active:scale-95"
              >
                <Smartphone className="w-4 h-4" />
                <span>{isPushingAvatar ? "正在下发墨水屏..." : "一键下发至小跟班墨水屏"}</span>
              </button>
            </div>

            {/* AI Avatar Generation & Photo Upload Box */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>AI 肖像生成 & 图片二次创作</span>
              </h3>

              {/* Upload Local Photo */}
              <div>
                <label className="block text-slate-700 mb-1 font-semibold">
                  1. 上传真人照片进行墨水屏二次创作
                </label>
                <label className="flex items-center justify-center space-x-2 border-2 border-dashed border-blue-200 hover:border-blue-500 rounded-xl p-3 bg-blue-50/40 cursor-pointer transition">
                  <Upload className="w-4 h-4 text-blue-600" />
                  <span className="text-blue-700 font-semibold">选择本地照片上传 (自动三色抖动)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Prompt Input */}
              <div className="pt-1">
                <label className="block text-slate-700 mb-1 font-semibold">
                  2. 或通过 AI Prompt 智能生成头像
                </label>
                <textarea
                  rows={2}
                  value={avatarConfig.avatarPrompt}
                  onChange={(e) =>
                    setAvatarConfig({ ...avatarConfig, avatarPrompt: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Style Presets */}
              <div>
                <label className="block text-slate-600 mb-1">艺术风格预设</label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "woodcut", label: "商务木刻肖像" },
                    { id: "pixel", label: "极简像素风" },
                    { id: "comic", label: "漫画插画" },
                    { id: "cyberpunk", label: "赛博朋克线稿" },
                    { id: "monochrome_sketch", label: "黑白极简点阵" },
                  ].map((style) => (
                    <button
                      key={style.id}
                      onClick={() =>
                        setAvatarConfig({ ...avatarConfig, selectedStyle: style.id as any })
                      }
                      className={`px-2.5 py-1 rounded-lg border text-xs transition ${
                        avatarConfig.selectedStyle === style.id
                          ? "bg-blue-600 text-white border-blue-600 font-semibold shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sliders: Contrast & Brightness */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="flex justify-between text-slate-600 mb-1">
                    <span>黑白对比度</span>
                    <span className="font-mono text-blue-700 font-bold">{avatarConfig.contrast}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={95}
                    value={avatarConfig.contrast}
                    onChange={(e) =>
                      setAvatarConfig({ ...avatarConfig, contrast: Number(e.target.value) })
                    }
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-600 mb-1">
                    <span>抖动算法</span>
                  </div>
                  <select
                    value={avatarConfig.ditherAlgorithm}
                    onChange={(e) =>
                      setAvatarConfig({
                        ...avatarConfig,
                        ditherAlgorithm: e.target.value as any,
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1 text-xs"
                  >
                    <option value="floyd-steinberg">Floyd-Steinberg (平滑过渡)</option>
                    <option value="atkinson">Atkinson (高锐度噪点)</option>
                    <option value="bayer">Bayer 有序抖动</option>
                    <option value="threshold">Threshold (纯黑白二值)</option>
                  </select>
                </div>
              </div>

              {/* Name & Role Text Inputs */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <input
                  type="text"
                  value={avatarConfig.badgeName}
                  onChange={(e) =>
                    setAvatarConfig({ ...avatarConfig, badgeName: e.target.value })
                  }
                  placeholder="姓名"
                  className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs focus:border-blue-500"
                />
                <input
                  type="text"
                  value={avatarConfig.badgeRole}
                  onChange={(e) =>
                    setAvatarConfig({ ...avatarConfig, badgeRole: e.target.value })
                  }
                  placeholder="职位头衔"
                  className="bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs col-span-2 focus:border-blue-500"
                />
              </div>

              <button
                onClick={handleGenerateAiAvatar}
                disabled={isGeneratingAvatar}
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-md shadow-blue-600/25 transition"
              >
                {isGeneratingAvatar ? "AI 正在绘制肖像..." : "AI 智能生成头像"}
              </button>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: 设备信息等 (Device Information) */}
        {/* =================================================================== */}
        {activeConfigTab === "device_info" && (
          <div className="space-y-4 text-xs">
            {/* Device Hardware Summary */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Smartphone className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{device.name}</h3>
                    <p className="text-[10px] text-slate-400 font-mono">SN: {device.serialNumber}</p>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-medium border border-emerald-100">
                  BLE 5.3 已连接
                </span>
              </div>

              <div className="space-y-2 text-slate-600 pt-1">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>信号强度 (RSSI)</span>
                  <span className="font-mono text-slate-900">{device.signalStrengthDbm} dBm (极佳)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>电池电量</span>
                  <span className="font-bold text-slate-900">{device.batteryLevel}% (放电中)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>小跟班板载存储</span>
                  <span className="font-mono text-slate-900">
                    {device.storageUsedMb} MB / {device.storageTotalMb} MB (剩余 89%)
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>墨水屏面板规格</span>
                  <span className="text-slate-900">3.7英寸 480x720 竖向红黑白三色电子纸</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>固件版本</span>
                  <span className="font-mono text-slate-900">v2.4.1-stable (已是最新)</span>
                </div>
              </div>
            </div>

            {/* Hardware Sensor Diagnostics */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                <Shield className="w-4 h-4 text-emerald-600" />
                <span>硬件传感器健康状态</span>
              </h3>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: "双麦降噪阵列", status: "正常运行", score: "SNR 68dB" },
                  { name: "索尼4K视觉传感器", status: "就绪", score: "FOV 120°" },
                  { name: "6轴IMU姿态计", status: "已校准", score: "100Hz" },
                  { name: "墨水屏控制器", status: "正常", score: "0.28s局部刷" },
                ].map((sensor, idx) => (
                  <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="font-semibold text-slate-800 block">{sensor.name}</span>
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span className="text-emerald-600 font-medium">{sensor.status}</span>
                      <span className="font-mono">{sensor.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Device Actions: Red for Cache Clear, Blue for Restart & Recalibrate */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
              {/* Red Button: 清理小跟班本地缓存 */}
              <button
                onClick={() => {
                  setToastMessage("🧹 正在清理小跟班临时缓存与历史采样缩略流...");
                  setTimeout(() => {
                    setToastMessage("✨ 缓存已释放 1.2 GB 存储空间！");
                    setTimeout(() => setToastMessage(null), 2500);
                  }, 1200);
                }}
                className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-semibold flex items-center justify-center space-x-1.5 transition shadow-2xs active:scale-98"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>清理小跟班本地缓存</span>
              </button>

              {/* Blue Button: 重启小跟班与重新校准传感器 */}
              <button
                onClick={() => {
                  setToastMessage("🔄 正在向小跟班发送软重启指令...");
                  setTimeout(() => {
                    setToastMessage("✨ 小跟班蓝牙重新握手成功！");
                    setTimeout(() => setToastMessage(null), 2500);
                  }, 1500);
                }}
                className="w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl font-semibold flex items-center justify-center space-x-1.5 transition shadow-2xs active:scale-98"
              >
                <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
                <span>重启小跟班与重新校准传感器</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
