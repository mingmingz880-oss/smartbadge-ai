import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Search,
  Plus,
  ChevronLeft,
  Share2,
  Download,
  MoreHorizontal,
  Clock,
  Tag,
  Sparkles,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  Smile,
  Coffee,
  ShieldCheck,
  Code2,
  Users,
  Video,
  Upload,
  Filter,
  Maximize2,
  Volume2,
  VolumeX,
  FileCode,
} from "lucide-react";
import { VideoGlanceRecord, VideoEventAnchor, SmartBadgeDevice } from "../types";
import { presetVideoGlanceList } from "../utils/presetData";

interface VideoGlanceViewProps {
  device: SmartBadgeDevice;
  onOpenSyncModal?: () => void;
}

export const VideoGlanceView: React.FC<VideoGlanceViewProps> = ({
  device,
  onOpenSyncModal,
}) => {
  const [videos, setVideos] = useState<VideoGlanceRecord[]>(presetVideoGlanceList);
  const [activeVideo, setActiveVideo] = useState<VideoGlanceRecord>(presetVideoGlanceList[0]);
  const [viewMode, setViewMode] = useState<"list" | "detail">("list");

  // Video Player Simulation State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(35); // default at first anchor
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedAnchorId, setSelectedAnchorId] = useState<string>("v-ev-1");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showAddAnchorModal, setShowAddAnchorModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Anchor Form
  const [newAnchorTitle, setNewAnchorTitle] = useState("");
  const [newAnchorDesc, setNewAnchorDesc] = useState("");
  const [newAnchorTags, setNewAnchorTags] = useState("");

  const playerIntervalRef = useRef<any>(null);

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Playback timer simulation
  useEffect(() => {
    if (isPlaying) {
      playerIntervalRef.current = setInterval(() => {
        setCurrentTimeSec((prev) => {
          if (prev >= activeVideo.durationSec) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000 / playbackSpeed);
    } else {
      clearInterval(playerIntervalRef.current);
    }
    return () => clearInterval(playerIntervalRef.current);
  }, [isPlaying, playbackSpeed, activeVideo.durationSec]);

  // Sync active anchor based on currentTimeSec
  useEffect(() => {
    const matched = activeVideo.aiEventAnchors.find(
      (a) => Math.abs(a.timeSec - currentTimeSec) <= 15
    );
    if (matched) {
      setSelectedAnchorId(matched.id);
    }
  }, [currentTimeSec, activeVideo.aiEventAnchors]);

  // Current active anchor
  const currentAnchor =
    activeVideo.aiEventAnchors.find((a) => a.id === selectedAnchorId) ||
    activeVideo.aiEventAnchors[0];

  // Jump to specific anchor
  const handleJumpToAnchor = (anchor: VideoEventAnchor) => {
    setSelectedAnchorId(anchor.id);
    setCurrentTimeSec(anchor.timeSec);
    setIsPlaying(true);
    setToastMessage(`📍 已定位至视频锚点: ${anchor.timestamp} · ${anchor.title}`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Handle Add custom anchor
  const handleCreateCustomAnchor = () => {
    if (!newAnchorTitle.trim()) return;
    const timeStr = new Date().toLocaleTimeString("zh-CN", { hour12: false });
    const newAnchor: VideoEventAnchor = {
      id: "v-ev-custom-" + Date.now(),
      timestamp: timeStr,
      timeSec: currentTimeSec,
      title: "📌 " + newAnchorTitle.trim(),
      confidence: "人工打点 100%",
      description: newAnchorDesc.trim() || "用户在随看视频播放时手动标记的关键事件。",
      tags: newAnchorTags.split(/[,，\s]+/).filter(Boolean),
      detectedCategory: "action",
    };

    const updatedAnchors = [...activeVideo.aiEventAnchors, newAnchor].sort(
      (a, b) => a.timeSec - b.timeSec
    );

    const updatedVideo = { ...activeVideo, aiEventAnchors: updatedAnchors };
    setActiveVideo(updatedVideo);
    setVideos((prev) => prev.map((v) => (v.id === updatedVideo.id ? updatedVideo : v)));
    setSelectedAnchorId(newAnchor.id);
    setShowAddAnchorModal(false);
    setNewAnchorTitle("");
    setNewAnchorDesc("");
    setNewAnchorTags("");
    setToastMessage("✨ 自定义事件打点已成功添加！");
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Handle Download HTML Analysis Report
  const handleDownloadHtmlReport = (video: VideoGlanceRecord) => {
    const reportHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${video.title} - 小跟班 AI 多模态视频分析报告</title>
  <style>
    :root {
      --primary: #4f46e5;
      --primary-gradient: linear-gradient(135deg, #4338ca 0%, #6366f1 100%);
      --bg: #0f172a;
      --card-bg: #1e293b;
      --card-inner: #0f172a;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --border: #334155;
      --accent-green: #10b981;
      --accent-amber: #f59e0b;
      --accent-rose: #f43f5e;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      background: #090d16;
      color: var(--text);
      line-height: 1.6;
      padding: 36px 16px;
    }
    .container { max-width: 880px; margin: 0 auto; }
    .header-card {
      background: linear-gradient(135deg, #1e1b4b 0%, #1e293b 100%);
      border: 1px solid #4338ca;
      border-radius: 20px;
      padding: 32px;
      margin-bottom: 24px;
      box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.5);
      position: relative;
      overflow: hidden;
    }
    .header-card::after {
      content: "";
      position: absolute;
      top: 0; right: 0; width: 260px; height: 100%;
      background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.15), transparent 70%);
      pointer-events: none;
    }
    .badge-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 12px;
      border-radius: 999px;
      background: rgba(99, 102, 241, 0.2);
      color: #818cf8;
      border: 1px solid rgba(99, 102, 241, 0.4);
      margin-bottom: 12px;
    }
    h1 { font-size: 26px; font-weight: 800; color: #ffffff; margin-bottom: 6px; letter-spacing: -0.5px; }
    .subtitle { color: var(--text-muted); font-size: 13px; margin-bottom: 20px; }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px;
      padding-top: 18px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    .meta-item { font-size: 12px; color: var(--text-muted); }
    .meta-item strong { color: #e2e8f0; display: block; margin-top: 3px; font-size: 14px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    
    .section-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 26px;
      margin-bottom: 22px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    }
    .section-title {
      font-size: 16px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .section-title::before {
      content: "";
      width: 4px;
      height: 16px;
      background: #6366f1;
      border-radius: 2px;
    }
    .summary-box {
      background: #111827;
      border: 1px solid #374151;
      border-radius: 12px;
      padding: 16px;
      font-size: 13.5px;
      color: #cbd5e1;
      line-height: 1.7;
    }
    
    .timeline { position: relative; padding-left: 24px; border-left: 2px solid #334155; margin: 18px 0; }
    .timeline-item { position: relative; margin-bottom: 26px; }
    .timeline-item:last-child { margin-bottom: 0; }
    .timeline-dot {
      position: absolute;
      left: -31px;
      top: 6px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #6366f1;
      border: 3px solid #090d16;
      box-shadow: 0 0 0 2px #4f46e5;
    }
    .event-card {
      background: #111827;
      border: 1px solid #374151;
      border-radius: 14px;
      padding: 18px;
      transition: transform 0.2s ease;
    }
    .event-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      flex-wrap: wrap;
      gap: 8px;
    }
    .event-title { font-size: 15px; font-weight: 700; color: #ffffff; }
    .event-time {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12px;
      color: #e2e8f0;
      background: #1f2937;
      border: 1px solid #374151;
      padding: 2px 10px;
      border-radius: 8px;
    }
    .confidence-tag {
      font-size: 11px;
      color: var(--accent-green);
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.3);
      padding: 2px 8px;
      border-radius: 6px;
      font-family: ui-monospace, monospace;
    }
    .event-desc { font-size: 13px; color: #cbd5e1; line-height: 1.65; margin-bottom: 8px; }
    .tag-container { display: flex; flex-wrap: wrap; gap: 6px; }
    .tag-pill {
      font-size: 11px;
      background: #1e293b;
      color: #94a3b8;
      border: 1px solid #334155;
      padding: 2px 8px;
      border-radius: 6px;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-bottom: 20px;
    }
    .stat-card {
      background: #111827;
      border: 1px solid #374151;
      border-radius: 12px;
      padding: 14px;
      text-align: center;
    }
    .stat-value { font-size: 20px; font-weight: 800; color: #818cf8; font-family: monospace; }
    .stat-label { font-size: 11px; color: var(--text-muted); margin-top: 2px; }
    
    .footer {
      text-align: center;
      font-size: 12px;
      color: #64748b;
      margin-top: 36px;
      padding-top: 20px;
      border-top: 1px solid #1e293b;
    }
    @media print {
      body { background: #fff; color: #0f172a; padding: 0; }
      .header-card, .section-card, .event-card, .summary-box, .stat-card {
        background: #fff !important;
        color: #0f172a !important;
        border: 1px solid #cbd5e1 !important;
        box-shadow: none !important;
      }
      .meta-item strong, h1, .section-title, .event-title { color: #0f172a !important; }
      .event-desc, .summary-text { color: #334155 !important; }
      .timeline { border-left-color: #cbd5e1 !important; }
      .timeline-dot { background: #4f46e5 !important; border-color: #fff !important; }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header Banner -->
    <div class="header-card">
      <div class="badge-pill">✨ 小跟班 PRO · AI 多模态视觉报告</div>
      <h1>${video.title}</h1>
      <p class="subtitle">第一人称视角胸前佩戴「小跟班」· 计算机视觉与声学多模态综合研判</p>
      
      <div class="meta-grid">
        <div class="meta-item">
          上传/采集时间
          <strong>${video.uploadTime}</strong>
        </div>
        <div class="meta-item">
          采集人员
          <strong>${video.uploader}</strong>
        </div>
        <div class="meta-item">
          视频时长
          <strong>${video.durationText}</strong>
        </div>
        <div class="meta-item">
          所属业务分类
          <strong>${video.category}</strong>
        </div>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">${video.aiEventAnchors.length} 个</div>
        <div class="stat-label">AI 多模态事件锚点</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color: #10b981;">98.6%</div>
        <div class="stat-label">平均模型置信度</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color: #10b981;">记录就绪</div>
        <div class="stat-label">多模态记录状态</div>
      </div>
    </div>

    <!-- Executive Summary Section -->
    <div class="section-card">
      <div class="section-title">AI 多模态综合研判结论</div>
      <div class="summary-box">
        本段视频由「小跟班」智能工牌（SmartBadge Pro）摄像头与双麦克风阵列全程自动捕获。
        AI 视觉与声学模型在 <strong>${video.durationText}</strong> 采样流中，共精准定位到 <strong>${video.aiEventAnchors.length} 项关键事件锚点</strong>。
        涵盖人员操作细节、环境声纹捕获、设备仪表读数及白板研讨记录，整体行为流转连贯，详实沉淀工作与生活多模态数据。
      </div>
    </div>

    <!-- Event Anchors Timeline -->
    <div class="section-card">
      <div class="section-title">AI 多模态检索事件打点证据链</div>
      <div class="timeline">
        ${video.aiEventAnchors
          .map(
            (anchor) => `
          <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="event-card">
              <div class="event-header">
                <div class="event-title">${anchor.title}</div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="event-time">🕒 ${anchor.timestamp}</span>
                  <span class="confidence-tag">${anchor.confidence}</span>
                </div>
              </div>
              <div class="event-desc">${anchor.description}</div>
              <div class="tag-container">
                ${anchor.tags.map((t) => `<span class="tag-pill"># ${t}</span>`).join("")}
              </div>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    </div>

    <!-- Recommendations / Action Points -->
    <div class="section-card">
      <div class="section-title">工作与生活记录沉淀建议</div>
      <div class="summary-box" style="background: #1e1b4b; border-color: #4338ca;">
        <ul style="padding-left: 18px; line-height: 1.8;">
          <li>1. 对高置信度操作与生活节点（如设备调试、交流讨论）实施数字档案沉淀与自动归档；</li>
          <li>2. 保持工牌每日定时 BLE 5.3 离线日志增量同步与 3.7" 竖向墨水屏状态刷新；</li>
          <li>3. 结合本次多模态研判结果，支持一键分发至个人或团队协同知识库。</li>
        </ul>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p>报告生成中心：小跟班智能工牌移动助手 · Gemini 3.7 Flash 多模态视觉引擎</p>
      <p style="margin-top: 4px; font-family: monospace; font-size: 11px;">REPORT-ID: XGB-REP-${Date.now()} · 生成时间: ${new Date().toLocaleString("zh-CN")}</p>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([reportHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${video.title}_AI分析报告.html`;
    a.click();
    URL.revokeObjectURL(url);

    setToastMessage(`📥 已成功生成并下载《${video.title}》HTML 格式 AI 分析报告！`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filtered anchors in detail view
  const filteredAnchors = activeVideo.aiEventAnchors.filter((a) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.title.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  // Filtered videos in list view
  const filteredVideos = videos.filter((v) => {
    if (selectedCategory !== "all" && v.category !== selectedCategory) return false;
    return true;
  });

  return (
    <div className="h-full flex flex-col bg-slate-950 text-white relative overflow-hidden select-none">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="absolute top-3 left-4 right-4 z-50 bg-indigo-900/90 backdrop-blur-md text-white text-xs px-3.5 py-2.5 rounded-xl shadow-xl flex items-center space-x-2 border border-indigo-500 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="flex-1 font-medium">{toastMessage}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 1: VIDEO LIST VIEW (随看列表) */}
      {/* ========================================================================= */}
      {viewMode === "list" && (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 text-slate-800">
          {/* Header */}
          <div className="px-4 pt-3 pb-2 flex items-center justify-between border-b border-slate-100 bg-white shadow-2xs">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-xs text-white">
                <Video className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900">小跟班随看</h1>
                <p className="text-[10px] text-slate-500">第一人称视角 · AI 多模态视频检索与关注</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  setToastMessage("📸 小跟班摄像头已开启第一人称视角即时录制");
                  setTimeout(() => setToastMessage(null), 2500);
                }}
                className="flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded-full text-xs font-medium transition shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>新建录制</span>
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="px-4 py-2 flex items-center space-x-2 overflow-x-auto text-xs bg-white border-b border-slate-100">
            {["all", "办公日常", "工作实操", "会议看板"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition shrink-0 ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white font-semibold shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200/60"
                }`}
              >
                {cat === "all" ? "全部随看" : cat}
              </button>
            ))}
          </div>

          {/* Video Cards Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
            {filteredVideos.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  setActiveVideo(item);
                  setCurrentTimeSec(item.aiEventAnchors[0]?.timeSec || 0);
                  setSelectedAnchorId(item.aiEventAnchors[0]?.id || "");
                  setViewMode("detail");
                }}
                className="bg-white hover:bg-slate-50/90 rounded-2xl overflow-hidden border border-slate-200/90 transition cursor-pointer shadow-2xs hover:shadow-xs group"
              >
                {/* Keyframe Thumbnail Container */}
                <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

                  {/* Top Category Badge */}
                  <div className="absolute top-2.5 left-2.5 flex items-center space-x-1.5">
                    <span className="text-[10px] bg-blue-600/95 backdrop-blur-xs text-white px-2 py-0.5 rounded-md font-medium shadow-xs">
                      {item.category}
                    </span>
                    <span className="text-[10px] bg-white/95 backdrop-blur-xs text-blue-700 px-2 py-0.5 rounded-md font-mono font-bold border border-blue-200 shadow-2xs">
                      ✨ {item.aiEventAnchors.length} 个 AI 锚点
                    </span>
                  </div>

                  {/* Center Play Icon Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-11 h-11 rounded-full bg-blue-600/90 backdrop-blur-xs group-hover:bg-blue-600 group-hover:scale-110 flex items-center justify-center text-white shadow-xl transition">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </div>
                  </div>

                  {/* Bottom Duration Badge */}
                  <div className="absolute bottom-2.5 right-2.5 font-mono text-[11px] bg-black/80 backdrop-blur-xs text-white px-2 py-0.5 rounded-md">
                    {item.durationText}
                  </div>
                </div>

                {/* Video Info Details */}
                <div className="p-3.5 space-y-2">
                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition">
                    {item.title}
                  </h3>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center space-x-2">
                      <span className="text-slate-600">上传人: {item.uploader}</span>
                      <span>•</span>
                      <span className="font-mono text-[11px]">{item.uploadTime}</span>
                    </div>

                    <div className="flex items-center space-x-1 text-blue-600 text-[11px] font-medium">
                      <span>查看打点</span>
                      <ChevronLeft className="w-3.5 h-3.5 rotate-180" />
                    </div>
                  </div>

                  {/* Preview of Top AI Anchors */}
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {item.aiEventAnchors.slice(0, 3).map((a) => (
                      <span
                        key={a.id}
                        className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-100 font-medium"
                      >
                        {a.title.split(" ")[0]} {a.timestamp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: VIDEO DETAIL & AI EVENT ANCHORS (随看播放与事件打点) */}
      {/* ========================================================================= */}
      {viewMode === "detail" && (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 text-slate-800">
          {/* Top Nav Header */}
          <div className="px-3 pt-2.5 pb-2 flex items-center justify-between border-b border-slate-100 bg-white z-10 shrink-0 shadow-2xs">
            <button
              onClick={() => setViewMode("list")}
              className="p-1.5 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              title="返回随看列表"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex-1 px-2 text-center min-w-0">
              <h2 className="font-bold text-sm text-slate-900 truncate">{activeVideo.title}</h2>
              <p className="text-[10px] text-slate-500">
                上传人: {activeVideo.uploader} · {activeVideo.uploadTime}
              </p>
            </div>

            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                onClick={() => setShowAddAnchorModal(true)}
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                title="添加打点"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* Video Player Container */}
          {/* ===================================================================== */}
          <div className="relative bg-slate-950 w-full aspect-[16/10] shrink-0 overflow-hidden flex flex-col justify-between p-3 border-b border-slate-200">
            {/* Background Keyframe / Simulation Screen */}
            <div className="absolute inset-0 z-0">
              <img
                src={activeVideo.thumbnailUrl}
                alt="player preview"
                className="w-full h-full object-cover opacity-60 filter brightness-90"
              />
              <div className="absolute inset-0 bg-black/40" />
            </div>

            {/* Top Left: 定位时间点 Badge */}
            <div className="relative z-10">
              <div className="inline-flex items-center space-x-1.5 bg-slate-900/80 backdrop-blur-md text-slate-200 border border-blue-500/30 px-3 py-1 rounded-lg text-xs font-mono shadow-lg">
                <span className="text-slate-400">定位时间点:</span>
                <span className="text-blue-400 font-bold tracking-wide">
                  {currentAnchor ? currentAnchor.timestamp : "14:15:20"}
                </span>
              </div>
            </div>

            {/* Center: Blue Tech Play Button */}
            <div className="relative z-10 flex items-center justify-center my-auto">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-14 h-14 rounded-full bg-blue-600/90 hover:bg-blue-500 active:scale-95 text-white flex items-center justify-center shadow-2xl shadow-blue-600/50 transition border border-blue-400/40"
                title={isPlaying ? "暂停" : "播放"}
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 fill-white" />
                ) : (
                  <Play className="w-6 h-6 fill-white ml-1" />
                )}
              </button>
            </div>

            {/* Bottom Controls: Timeline & Keyframe Dots */}
            <div className="relative z-10 space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center space-x-1 font-mono text-slate-300">
                  <span className="text-white font-semibold">{formatTime(currentTimeSec)}</span>
                  <span>/</span>
                  <span>{activeVideo.durationText}</span>
                  <span className="text-[10px] text-slate-400 font-sans">(采样缩略流)</span>
                </div>
                <span className="text-[10px] text-slate-400">点击下方事件节点直接跳转视频锚点</span>
              </div>

              {/* Progress Slider Track with Anchor Dots */}
              <div className="relative py-1 flex items-center">
                <input
                  type="range"
                  min={0}
                  max={activeVideo.durationSec}
                  value={currentTimeSec}
                  onChange={(e) => setCurrentTimeSec(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-700/80 rounded-lg appearance-none cursor-pointer accent-blue-500 z-10"
                />

                {/* Event Marker Dots along the track */}
                <div className="absolute inset-x-0 h-1.5 flex items-center pointer-events-none z-0">
                  {activeVideo.aiEventAnchors.map((a) => {
                    const percent = (a.timeSec / activeVideo.durationSec) * 100;
                    const isCurrent = Math.abs(a.timeSec - currentTimeSec) <= 10;
                    return (
                      <div
                        key={a.id}
                        style={{ left: `${percent}%` }}
                        className={`absolute w-3 h-3 -ml-1.5 rounded-full border-2 transition ${
                          isCurrent
                            ? "bg-blue-400 border-white scale-125 shadow-lg shadow-blue-400/50"
                            : "bg-blue-600 border-slate-900"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* AI 多模态检索事件打点列表 */}
          {/* ===================================================================== */}
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
            {/* Section Title & Sub-header */}
            <div className="px-4 pt-3 pb-2 flex items-center justify-between border-b border-slate-100 bg-white shrink-0 gap-2">
              <div className="flex items-center space-x-1.5 text-blue-600 font-bold text-xs min-w-0">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-slate-900 truncate">
                  AI 多模态检索事件打点列表 ({activeVideo.aiEventAnchors.length} 个锚点)
                </span>
              </div>
              <span className="text-[10px] text-slate-500 shrink-0 whitespace-nowrap">
                点击卡片同步视频锚点
              </span>
            </div>

            {/* Prominent Download HTML Report Entry Banner */}
            <div className="px-4 pt-2.5 pb-1 shrink-0">
              <button
                id="btn-download-html-report-banner"
                onClick={() => handleDownloadHtmlReport(activeVideo)}
                className="w-full py-2 px-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 flex items-center justify-between transition active:scale-98"
              >
                <div className="flex items-center space-x-2">
                  <FileCode className="w-4 h-4 text-amber-300" />
                  <span>下载 AI 多模态视频分析报告</span>
                </div>
                <span className="bg-white/20 hover:bg-white/30 text-[10px] px-2 py-0.5 rounded-full font-mono font-medium flex items-center space-x-1">
                  <Download className="w-3 h-3" />
                  <span>.HTML 格式 ▾</span>
                </span>
              </button>
            </div>

            {/* In-Video Search Box */}
            <div className="px-4 py-2 border-b border-slate-100 bg-white shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="自然语言搜索视频中发生的动作、人物或关键事件..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Event Anchor Cards List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-20">
              {filteredAnchors.length === 0 ? (
                <div className="text-center py-10 text-slate-500 text-xs">
                  未检索到匹配的事件打点
                </div>
              ) : (
                filteredAnchors.map((anchor) => {
                  const isSelected = anchor.id === selectedAnchorId;
                  return (
                    <div
                      key={anchor.id}
                      onClick={() => handleJumpToAnchor(anchor)}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer space-y-2 ${
                        isSelected
                          ? "bg-blue-50/90 border-blue-500 shadow-xs ring-1 ring-blue-500"
                          : "bg-white hover:bg-slate-50/90 border-slate-200 shadow-2xs"
                      }`}
                    >
                      {/* Top Row: Timestamp Pill + Event Title */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center space-x-2 min-w-0">
                          {/* Clock Timestamp Pill */}
                          <div className="flex items-center space-x-1 bg-blue-50 text-blue-700 font-mono text-[11px] px-2 py-0.5 rounded-lg border border-blue-100 shrink-0 font-semibold">
                            <Clock className="w-3 h-3 text-blue-600" />
                            <span>{anchor.timestamp}</span>
                          </div>

                          {/* Event Title */}
                          <h4 className="font-bold text-xs text-slate-900 truncate">
                            {anchor.title}
                          </h4>
                        </div>
                      </div>

                      {/* Multi-modal AI Description */}
                      <p className="text-xs text-slate-600 leading-relaxed pl-1 font-sans">
                        {anchor.description}
                      </p>

                      {/* Tag Badges Row */}
                      <div className="flex items-center space-x-1.5 pt-0.5 overflow-x-auto">
                        {anchor.tags.map((t, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-md font-medium shrink-0 flex items-center space-x-1"
                          >
                            <Tag className="w-2.5 h-2.5 text-blue-500" />
                            <span>{t}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD CUSTOM ANCHOR MODAL */}
      {/* ========================================================================= */}
      {showAddAnchorModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 space-y-3 text-xs text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>人工事件打点标记</span>
              </h3>
              <button
                onClick={() => setShowAddAnchorModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-medium">当前打点时间</label>
              <div className="font-mono bg-blue-50 p-2 rounded-lg text-blue-700 border border-blue-100 font-bold">
                {formatTime(currentTimeSec)} (秒: {currentTimeSec}s)
              </div>
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-medium">事件名称</label>
              <input
                type="text"
                value={newAnchorTitle}
                onChange={(e) => setNewAnchorTitle(e.target.value)}
                placeholder="例如: ⚠️ 状态提示 / 📋 关键步骤"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-medium">多模态语义描述</label>
              <textarea
                rows={3}
                value={newAnchorDesc}
                onChange={(e) => setNewAnchorDesc(e.target.value)}
                placeholder="详细记录事件发生经过或现场细节..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-medium">标签 (以逗号分隔)</label>
              <input
                type="text"
                value={newAnchorTags}
                onChange={(e) => setNewAnchorTags(e.target.value)}
                placeholder="工作实操, 日常记录, 关键动作"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="pt-2 flex justify-end space-x-2">
              <button
                onClick={() => setShowAddAnchorModal(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                取消
              </button>
              <button
                onClick={handleCreateCustomAnchor}
                className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-xs"
              >
                保存打点
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
