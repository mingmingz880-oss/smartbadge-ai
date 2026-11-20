export interface SmartBadgeDevice {
  id: string;
  name: string;
  serialNumber: string;
  batteryLevel: number; // 0 - 100
  isCharging: boolean;
  isConnected: boolean;
  connectionType: "bluetooth" | "wifi" | "usb" | "offline";
  signalStrengthDbm: number; // e.g. -45 dBm
  isMicActive: boolean;
  isCameraActive: boolean;
  micGainLevel: number; // 0 - 100
  cameraResolution: "1080p" | "720p" | "4k";
  storageUsedMb: number;
  storageTotalMb: number;
  einkScreen: {
    width: number;
    height: number;
    dpi: number;
    screenType: "monochrome" | "3-color-bwr" | "grayscale-4";
    currentImage: string; // Data URL or template id
    lastPushedAt?: string;
    isRefreshing: boolean;
    currentLayoutTitle: string;
  };
}

export interface Speaker {
  id: string;
  name: string;
  role: string;
  color: string;
  avatar?: string;
  voiceprintScore?: number; // 0.0 - 1.0 confidence
}

export interface TranscriptSegment {
  id: string;
  speakerId: string;
  speakerName: string;
  timeSec: number;
  timestamp: string; // e.g. "00:03:12"
  rawText: string;
  formattedText: string;
  tag?: "观点" | "决议" | "待办" | "疑问" | "汇报" | "讨论";
  importance?: "high" | "medium" | "low";
  translations?: Record<string, string>; // langCode -> translatedText
  linkedImageId?: string;
}

export interface ImageAnnotation {
  id: string;
  type: "pen" | "rect" | "arrow" | "text" | "highlighter";
  color: string;
  lineWidth?: number;
  points?: { x: number; y: number }[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  text?: string;
}

export interface CapturedImage {
  id: string;
  timeSec: number;
  timestamp: string;
  dataUrl: string;
  title: string;
  promptTriggerName?: string;
  ocrText?: string;
  description?: string;
  tags: string[];
  annotations?: ImageAnnotation[];
  annotatedDataUrl?: string;
  linkedSegmentId?: string;
}

export interface ActionItem {
  id: string;
  task: string;
  assignee: string;
  deadline: string;
  priority: "high" | "medium" | "low";
  completed: boolean;
}

export interface MeetingSummary {
  title: string;
  executiveSummary: string;
  keyPoints: string[];
  actionItems: ActionItem[];
  decisions: string[];
  visualInsights?: string[];
  generatedAt?: string;
  attendeesText?: string;
}

export interface ChapterItem {
  id: string;
  title: string;
  timeSec: number;
  timestamp: string; // e.g. "00:00:02"
  summary: string;
}

export interface ViewpointNode {
  id: string;
  title: string;
  tag?: string;
  speakerName?: string;
  timestamp?: string;
  timeSec?: number;
  importance?: "high" | "medium" | "low";
  children?: ViewpointNode[];
}

export interface VideoPromptConfig {
  id: string;
  name: string;
  category: "whiteboard" | "slide" | "speaker" | "gesture" | "custom";
  promptText: string;
  triggerMode: "interval" | "ai_event" | "manual" | "voice_cue";
  intervalSeconds: number; // e.g., every 60s
  motionSensitivity: "high" | "medium" | "low";
  isEnabled: boolean;
  aiRuleDescription: string;
}

export type ReportSectionFormatType =
  | "table_kv" // 键值/表格清单
  | "timeline" // 时间轴链式
  | "checklist" // 行动项清单
  | "rich_text" // 富文本段落
  | "visual_card" // 图文卡片
  | "kpi_metrics"; // 数据指标卡片

export interface ReportChapterConfig {
  id: string;
  order: number;
  title: string;
  description: string;
  enabled: boolean;
  formatType: ReportSectionFormatType;
  aiPromptInstruction: string;
  includeTimestamp: boolean;
  includeConfidence: boolean;
  includeSnapshotImage: boolean;
  isRequired: boolean;
  maxItems?: number;
}

export interface ReportTemplateConfig {
  id: string;
  name: string;
  description: string;
  badgeTag: string;
  category: "sop_patrol" | "executive_meeting" | "tech_review" | "safety_inspection" | "custom";
  chapters: ReportChapterConfig[];
  globalPromptPrefix?: string;
  defaultExportFormat: "html" | "markdown" | "pdf";
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  badgeTag: string;
  category: "business" | "technical" | "agile" | "multilingual" | "custom";
  sections: {
    id: string;
    title: string;
    enabled: boolean;
    type: "summary" | "timeline" | "graphic_notes" | "action_matrix" | "decisions" | "raw_asr";
  }[];
  customPromptInstruction: string;
}

export interface EinkCardData {
  id: string;
  title: string;
  type: "namecard" | "agenda" | "status" | "decision_card" | "custom_art" | "qr_pass";
  header: string;
  subHeader: string;
  badgeStatus: string;
  mainText: string;
  secondaryText: string;
  footer: string;
  qrCodeText?: string;
  ditherAlgorithm: "floyd-steinberg" | "threshold" | "bayer-ordered" | "clean-vector";
  contrastLevel: number; // 0 - 100
  renderedDataUrl?: string;
  timestamp: string;
}

export interface MeetingRecord {
  id: string;
  title: string;
  date: string;
  durationSec: number;
  durationText?: string; // e.g. "01:03:42" or "09:40"
  creatorName?: string; // e.g. "张凯", "王奇", "子飞"
  expireTag?: string; // e.g. "6天后过期", "3天后过期", "2天后过期", "已过期"
  category?: "recent" | "my" | "shared" | "favorite";
  status: "recording" | "completed" | "draft";
  speakers: Speaker[];
  transcripts: TranscriptSegment[];
  images: CapturedImage[];
  summary?: MeetingSummary;
  chapters?: ChapterItem[];
  viewpointTree?: ViewpointNode[];
  videoPrompts: VideoPromptConfig[];
  selectedTemplateId: string;
  customReportMarkdown?: string;
  pushedEinkData?: EinkCardData;
  syncStatus: "synced" | "pending" | "offline_cached";
  lastModified: string;
}

export interface VideoEventAnchor {
  id: string;
  timestamp: string; // e.g. "14:15:20"
  timeSec: number;
  title: string; // e.g. "🥤 饮水动作 & 😂 欢快大笑检测"
  confidence: string; // e.g. "置信度 99.2%"
  description: string;
  tags: string[];
  detectedCategory?: "action" | "emotion" | "sop" | "safety" | "object" | "behavior" | "whiteboard" | "custom";
}

export interface VideoGlanceRecord {
  id: string;
  title: string;
  thumbnailUrl: string;
  videoUrl?: string;
  uploadTime: string; // e.g. "2026-08-25 14:10"
  durationSec: number;
  durationText: string; // e.g. "03:20"
  uploader: string;
  uploaderAvatar?: string;
  category: string;
  tags: string[];
  aiEventAnchors: VideoEventAnchor[];
}

export interface ModelConfigState {
  selectedModel: string;
  apiKey: string;
  apiEndpoint?: string;
  temperature: number;
  maxTokens: number;
  multimodalResolution: "4k" | "1080p" | "720p";
  enableStreaming: boolean;
}

export interface TaskSubRule {
  id: string;
  name: string;
  instruction: string;
  enabled: boolean;
  confidenceThreshold?: number;
  tags?: string[];
}

export interface VideoAiTaskConfig {
  id: string;
  title: string;
  category: "sop" | "behavior" | "safety" | "whiteboard" | "custom";
  prompt?: string;
  enabled: boolean;
  triggerIntervalSec: number;
  confidenceThreshold: number; // 0 - 100
  subRules: TaskSubRule[];
}

export interface EinkAvatarConfig {
  avatarPrompt: string;
  selectedStyle: "pixel" | "woodcut" | "comic" | "cyberpunk" | "monochrome_sketch";
  ditherAlgorithm: "floyd-steinberg" | "atkinson" | "bayer" | "threshold";
  contrast: number; // 0 - 100
  brightness: number; // 0 - 100
  badgeName: string;
  badgeRole: string;
  badgeId: string;
  generatedImageUrl?: string;
  originalUploadedUrl?: string;
}

export interface SyncStats {
  lastSyncTime: string;
  pendingChangesCount: number;
  storageUsageBytes: number;
  isOnline: boolean;
  totalMeetingsCount: number;
}

