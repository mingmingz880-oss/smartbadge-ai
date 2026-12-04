import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Sparkles,
  Languages,
  Plus,
  Edit2,
  Trash2,
  Download,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Volume2,
  Tag,
  ArrowRight,
  CheckCircle2,
  Layers,
  Search,
  Share2,
  MoreHorizontal,
  SlidersHorizontal,
  RotateCcw,
  RotateCw,
  Play,
  Pause,
  Filter,
  Grid,
  List,
  Clock,
  Send,
  X,
  FileText,
  HelpCircle,
  Moon,
  Smartphone,
  CheckSquare,
  Square,
  Upload,
  Headphones,
  Maximize2,
  FileSearch,
  ArrowLeftRight,
  Loader2,
} from "lucide-react";
import {
  MeetingRecord,
  TranscriptSegment,
  CapturedImage,
  MeetingSummary,
  ActionItem,
  Speaker,
  SmartBadgeDevice,
  EinkCardData,
} from "../types";

interface HearingUnifiedViewProps {
  meetings: MeetingRecord[];
  activeMeeting: MeetingRecord;
  device: SmartBadgeDevice;
  isRecording: boolean;
  recordingSeconds: number;
  onSelectMeeting: (meetingId: string) => void;
  onCreateMeeting: (title?: string) => void;
  onDeleteMeeting: (meetingId: string) => void;
  onToggleRecording: () => void;
  onUpdateMeeting: (updater: (prev: MeetingRecord) => MeetingRecord) => void;
  onTakeSnapshot: () => Promise<CapturedImage | null>;
  onOpenAnnotateImage: (image: CapturedImage) => void;
  onPushToBadge: (card: EinkCardData, dataUrl: string) => Promise<void>;
  onOpenSyncModal: () => void;
}

const TRANSLATION_LANGUAGES = [
  { code: "zh", name: "中文", short: "中" },
  { code: "en", name: "英语", short: "英" },
  { code: "ja", name: "日语", short: "日" },
  { code: "ko", name: "韩语", short: "韩" },
  { code: "de", name: "德语", short: "德" },
  { code: "fr", name: "法语", short: "法" },
  { code: "es", name: "西语", short: "西" },
  { code: "ru", name: "俄语", short: "俄" },
];

const SOURCE_LANGUAGES = [
  { code: "auto", name: "自动检测", short: "自动" },
  ...TRANSLATION_LANGUAGES,
];

function getLangName(code: string): string {
  return SOURCE_LANGUAGES.find((l) => l.code === code)?.name || code.toUpperCase();
}

function getLangShort(code: string): string {
  return SOURCE_LANGUAGES.find((l) => l.code === code)?.short || code.toUpperCase();
}

type DownloadType = "audio" | "minutes" | "transcript";

function createSampleWavBlob(durationHintSec?: number): Blob {
  const sampleRate = 8000;
  const durationSec = durationHintSec && durationHintSec > 0 ? Math.min(3, Math.max(1, Math.round(durationHintSec / 60) || 1)) : 1;
  const numSamples = sampleRate * durationSec;
  const dataByteLength = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF chunk descriptor
  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataByteLength, true);
  writeString(8, "WAVE");
  // fmt sub-chunk
  writeString(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  // data sub-chunk
  writeString(36, "data");
  view.setUint32(40, dataByteLength, true);

  // Fill with subtle soft audio samples (silent after brief fade-out)
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const envelope = Math.max(0, 1 - t / durationSec) * 0.15;
    const sample = Math.sin(2 * Math.PI * 440 * t) * 32767 * envelope * (t < 0.25 ? 1 : 0);
    view.setInt16(44 + i * 2, Math.round(sample), true);
  }

  return new Blob([buffer], { type: "audio/wav" });
}

export const HearingUnifiedView: React.FC<HearingUnifiedViewProps> = ({
  meetings,
  activeMeeting,
  device,
  isRecording,
  recordingSeconds,
  onSelectMeeting,
  onCreateMeeting,
  onDeleteMeeting,
  onToggleRecording,
  onUpdateMeeting,
  onTakeSnapshot,
  onOpenAnnotateImage,
  onPushToBadge,
  onOpenSyncModal,
}) => {
  // Page mode: "list" vs "detail" vs "translate"
  const [viewMode, setViewMode] = useState<"list" | "detail" | "translate">("list");

  // List view filters
  const [listCategory, setListCategory] = useState<"recent" | "my" | "shared" | "favorite">("recent");
  const [searchQuery, setSearchQuery] = useState("");
  const [isGridView, setIsGridView] = useState(false);

  // Detail sub-tabs: only "transcripts" (转写) & "ai_minutes" (AI 纪要)
  const [detailSubTab, setDetailSubTab] = useState<"transcripts" | "ai_minutes">("transcripts");

  // Audio Player State
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [currentPlaySec, setCurrentPlaySec] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const audioIntervalRef = useRef<any>(null);

  // Translation State (dedicated translation page)
  const [sourceLang, setSourceLang] = useState<string>("zh");
  const [targetLang, setTargetLang] = useState<string>("en");
  const [isRealtimeTranslateEnabled, setIsRealtimeTranslateEnabled] = useState<boolean>(true);
  const [translationDisplayMode, setTranslationDisplayMode] = useState<"bilingual" | "target_only">("bilingual");
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [showLangSettings, setShowLangSettings] = useState<boolean>(false);
  const lastTranslateKeyRef = useRef<string>("");

  // Modals
  const [showAiQaModal, setShowAiQaModal] = useState(false);
  const [showManualEditMinutesModal, setShowManualEditMinutesModal] = useState(false);
  const [showEditSegmentModal, setShowEditSegmentModal] = useState(false);
  const [editingSegment, setEditingSegment] = useState<TranscriptSegment | null>(null);
  const [showNewPlusModal, setShowNewPlusModal] = useState(false);
  const [showDeviceInfoModal, setShowDeviceInfoModal] = useState(false);
  const [pushStatusToast, setPushStatusToast] = useState<string | null>(null);
  const [openDownloadMenuId, setOpenDownloadMenuId] = useState<string | null>(null);
  const toastTimerRef = useRef<any>(null);

  // Close download dropdown when clicking outside
  useEffect(() => {
    if (!openDownloadMenuId) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || !target.closest("[data-download-menu]")) {
        setOpenDownloadMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openDownloadMenuId]);

  // Close download dropdown & language sheet when switching views
  useEffect(() => {
    setOpenDownloadMenuId(null);
    setShowLangSettings(false);
  }, [viewMode]);

  // AI Q&A State
  const [qaInput, setQaInput] = useState("");
  const [qaMessages, setQaMessages] = useState<{ sender: "user" | "ai"; text: string; time?: string }[]>([
    {
      sender: "ai",
      text: "您好！我是智能「小跟班」AI 助手。您可以向我提问本次会议中的任何细节，例如【Flash失效应对措施】、【待办事项与负责人】或【架构改动】。",
    },
  ]);
  const [isAnsweringQa, setIsAnsweringQa] = useState(false);

  // Total seconds for active meeting
  const totalDurationSec = activeMeeting.durationSec || 3822;

  // Format seconds to mm:ss or hh:mm:ss
  const formatTime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = Math.floor(secs % 60);
    if (hours > 0) {
      return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Audio simulation timer
  useEffect(() => {
    if (isPlayingAudio) {
      audioIntervalRef.current = setInterval(() => {
        setCurrentPlaySec((prev) => {
          if (prev >= totalDurationSec) {
            setIsPlayingAudio(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000 / playbackSpeed);
    } else {
      clearInterval(audioIntervalRef.current);
    }
    return () => clearInterval(audioIntervalRef.current);
  }, [isPlayingAudio, playbackSpeed, totalDurationSec]);

  // Reset playback state when switching meetings
  useEffect(() => {
    setCurrentPlaySec(0);
    setIsPlayingAudio(false);
  }, [activeMeeting.id]);

  const progressPercent =
    totalDurationSec > 0
      ? Math.min(100, Math.max(0, (currentPlaySec / totalDurationSec) * 100))
      : 0;

  // Handle Play/Pause
  const togglePlayAudio = () => {
    setIsPlayingAudio((prev) => !prev);
  };

  // Seek audio
  const handleSeek = (sec: number) => {
    setCurrentPlaySec(Math.min(Math.max(0, sec), totalDurationSec));
  };

  const handleRewind15 = () => {
    setCurrentPlaySec((prev) => Math.max(0, prev - 15));
  };

  const handleForward15 = () => {
    setCurrentPlaySec((prev) => Math.min(totalDurationSec, prev + 15));
  };

  const cyclePlaybackSpeed = () => {
    const speeds = [0.75, 1.0, 1.25, 1.5, 2.0];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    setPlaybackSpeed(nextSpeed);
  };

  // Filtered meetings list
  const filteredMeetings = meetings.filter((m) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        m.title.toLowerCase().includes(q) ||
        (m.creatorName && m.creatorName.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setPushStatusToast(msg);
    toastTimerRef.current = setTimeout(() => setPushStatusToast(null), 2500);
  };

  // Trigger file download helper
  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Handle download meeting (原录音 / AI 纪要 / 转写文本)
  const handleDownloadMeeting = (item: MeetingRecord, type: DownloadType) => {
    setOpenDownloadMenuId(null);
    const recordDate = item.date || "2026-11-24";
    const creator = item.creatorName || "张凯";
    const duration = item.durationText || formatTime(item.durationSec);

    if (type === "audio") {
      const wavBlob = createSampleWavBlob(item.durationSec);
      triggerBlobDownload(wavBlob, `${item.title}_原录音.wav`);
      showToast(`🎵 已下载《${item.title}》原录音 (WAV)`);
      return;
    }

    if (type === "minutes") {
      const attendeesLine = item.summary?.attendeesText
        ? `**参会人员**: ${item.summary.attendeesText}\n`
        : "";
      const keyPointsSection =
        item.summary?.keyPoints && item.summary.keyPoints.length > 0
          ? `## 二、核心要点\n${item.summary.keyPoints.map((p) => `- ${p}`).join("\n")}\n\n`
          : "";
      const chaptersSection =
        item.chapters && item.chapters.length > 0
          ? `## 五、章节脉络\n${item.chapters.map((c) => `- **[${c.timestamp}] ${c.title}**：${c.summary}`).join("\n")}\n`
          : "";

      const content = `# ${item.title} · AI 会议纪要\n\n**记录日期**: ${recordDate}\n**创建人**: ${creator}\n**音频时长**: ${duration}\n${attendeesLine}\n## 一、执行摘要\n${item.summary?.executiveSummary || "暂无 AI 纪要摘要，可在详情页点击「重新生成纪要」生成。"}\n\n${keyPointsSection}## 三、核心决议\n${item.summary?.decisions?.length ? item.summary.decisions.map((d) => `- ${d}`).join("\n") : "无"}\n\n## 四、关键行动项\n${item.summary?.actionItems?.length ? item.summary.actionItems.map((a) => `- [${a.completed ? "x" : " "}] ${a.task} (负责人: ${a.assignee}, 截止: ${a.deadline}, 优先级: ${a.priority})`).join("\n") : "无"}\n\n${chaptersSection}`.trimEnd();

      const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
      triggerBlobDownload(blob, `${item.title}_AI纪要.md`);
      showToast(`📝 已下载《${item.title}》AI 纪要 (Markdown)`);
      return;
    }

    // type === "transcript"
    const header = `${item.title} · 语音转写文本\n记录日期：${recordDate}\n创建人：${creator}\n音频时长：${duration}\n${"=".repeat(36)}\n\n`;
    const body =
      item.transcripts.length > 0
        ? item.transcripts
            .map((t) => {
              const tagText = t.tag ? ` (${t.tag})` : "";
              const mainLine = `[${t.timestamp}] ${t.speakerName}${tagText}: ${t.formattedText || t.rawText}`;
              const transLines = t.translations
                ? Object.entries(t.translations)
                    .map(([lang, text]) => `    [${lang.toUpperCase()}] ${text}`)
                    .join("\n")
                : "";
              return transLines ? `${mainLine}\n${transLines}` : mainLine;
            })
            .join("\n\n")
        : "暂无转写记录";

    const blob = new Blob([header + body], { type: "text/plain;charset=utf-8" });
    triggerBlobDownload(blob, `${item.title}_语音转写.txt`);
    showToast(`📄 已下载《${item.title}》转写文本 (TXT)`);
  };

  // Reusable download dropdown menu
  const renderDownloadDropdown = (item: MeetingRecord, openUpward = false) => (
    <div
      data-download-menu="true"
      onClick={(e) => e.stopPropagation()}
      className={`absolute right-0 ${
        openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"
      } w-48 bg-white rounded-xl shadow-xl border border-slate-200/90 py-1.5 z-50 text-left`}
    >
      <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 tracking-wide">
        选择下载内容
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleDownloadMeeting(item, "audio");
        }}
        className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-blue-50/70 transition text-left"
      >
        <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Headphones className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-800">下载原录音</div>
          <div className="text-[10px] text-slate-400 truncate">
            WAV 音频 · {item.durationText || formatTime(item.durationSec)}
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleDownloadMeeting(item, "minutes");
        }}
        className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-blue-50/70 transition text-left"
      >
        <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
          <Sparkles className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-800">下载 AI 纪要</div>
          <div className="text-[10px] text-slate-400 truncate">Markdown 纪要</div>
        </div>
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleDownloadMeeting(item, "transcript");
        }}
        className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-blue-50/70 transition text-left"
      >
        <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <FileText className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-800">下载转写文本</div>
          <div className="text-[10px] text-slate-400 truncate">
            TXT 逐字稿 · {item.transcripts.length}段
          </div>
        </div>
      </button>
    </div>
  );

  // Handle delete meeting
  const handleDeleteMeetingClick = (item: MeetingRecord) => {
    if (confirm(`确定要删除《${item.title}》的随听记录吗？`)) {
      onDeleteMeeting(item.id);
      setPushStatusToast(`🗑️ 已删除《${item.title}》`);
      setTimeout(() => setPushStatusToast(null), 2500);
    }
  };

  // Handle AI translation for entire meeting transcripts
  const handleTranslateAllTranscripts = async (srcLang: string, tgtLang: string) => {
    const untranslated = activeMeeting.transcripts.filter(
      (t) => !t.translations || !t.translations[tgtLang]
    );
    if (untranslated.length === 0) {
      return;
    }

    setIsTranslating(true);
    try {
      const combinedText = untranslated
        .map((t, idx) => `[${idx}] ${t.formattedText || t.rawText}`)
        .join("\n");

      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: combinedText,
          sourceLanguage: srcLang,
          targetLanguage: tgtLang,
        }),
      });
      const data = await res.json();
      if (data.success && data.translatedText) {
        const lines = String(data.translatedText).split("\n");
        const translatedByIdx = new Map<number, string>();
        lines.forEach((line: string) => {
          const match = line.match(/^\[(\d+)\]\s*(.*)$/);
          if (match) {
            translatedByIdx.set(Number(match[1]), match[2]);
          }
        });

        const translatedById = new Map<string, string>();
        untranslated.forEach((seg, idx) => {
          const rawLine =
            translatedByIdx.get(idx) ??
            lines[idx]?.replace(/^\[\d+\]\s*/, "") ??
            `[${tgtLang.toUpperCase()}] ${seg.formattedText || seg.rawText}`;
          translatedById.set(seg.id, rawLine);
        });

        onUpdateMeeting((m) => ({
          ...m,
          transcripts: m.transcripts.map((seg) => {
            const nextText = translatedById.get(seg.id);
            if (!nextText) return seg;
            return {
              ...seg,
              translations: {
                ...(seg.translations || {}),
                [tgtLang]: seg.translations?.[tgtLang] || nextText,
              },
            };
          }),
        }));
      }
    } catch (err) {
      console.error("Translation error:", err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSourceLangChange = (nextSource: string) => {
    lastTranslateKeyRef.current = "";
    setSourceLang(nextSource);
    if (nextSource !== "auto" && nextSource === targetLang) {
      setTargetLang(nextSource === "zh" ? "en" : "zh");
    }
  };

  const handleTargetLangChange = (nextTarget: string) => {
    lastTranslateKeyRef.current = "";
    setTargetLang(nextTarget);
    if (nextTarget === sourceLang) {
      setSourceLang(nextTarget === "zh" ? "en" : "zh");
    }
  };

  const handleSwapLanguages = () => {
    lastTranslateKeyRef.current = "";
    if (sourceLang === "auto") {
      setSourceLang(targetLang);
      setTargetLang(targetLang === "zh" ? "en" : "zh");
      return;
    }
    const prevSource = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(prevSource);
  };

  // Auto-translate untranslated segments whenever on the translation page and active
  useEffect(() => {
    if (viewMode !== "translate" || !isRealtimeTranslateEnabled) {
      lastTranslateKeyRef.current = "";
      return;
    }
    const untranslated = activeMeeting.transcripts.filter(
      (t) => !t.translations || !t.translations[targetLang]
    );
    if (untranslated.length === 0) return;

    const reqKey = `${activeMeeting.id}:${sourceLang}:${targetLang}:${untranslated
      .map((t) => t.id)
      .join(",")}`;
    if (lastTranslateKeyRef.current === reqKey) return;
    lastTranslateKeyRef.current = reqKey;

    handleTranslateAllTranscripts(sourceLang, targetLang);
  }, [
    viewMode,
    isRealtimeTranslateEnabled,
    sourceLang,
    targetLang,
    activeMeeting.id,
    activeMeeting.transcripts.length,
  ]);

  // Export translated text (bilingual or target-only)
  const handleDownloadTranslatedText = () => {
    const header = `${activeMeeting.title} · 实时翻译 (${getLangName(sourceLang)} → ${getLangName(targetLang)})\n记录日期：${activeMeeting.date || "2026-11-24"}\n${"=".repeat(36)}\n\n`;
    const body =
      activeMeeting.transcripts.length > 0
        ? activeMeeting.transcripts
            .map((seg) => {
              const sourceText = seg.formattedText || seg.rawText;
              const translated = seg.translations?.[targetLang] || `[未翻译] ${sourceText}`;
              if (translationDisplayMode === "target_only") {
                return `[${seg.timestamp}] ${seg.speakerName}: ${translated}`;
              }
              return `[${seg.timestamp}] ${seg.speakerName}:\n原文：${sourceText}\n译文（${getLangName(targetLang)}）：${translated}`;
            })
            .join("\n\n")
        : "暂无翻译内容";

    const blob = new Blob([header + body], { type: "text/plain;charset=utf-8" });
    triggerBlobDownload(blob, `${activeMeeting.title}_${getLangName(targetLang)}译文.txt`);
    showToast(`🌐 已导出《${activeMeeting.title}》${getLangName(targetLang)}译文`);
  };

  // Determine the active segment for the live real-time translation display box
  const activeRealtimeSegment = (() => {
    const list = activeMeeting.transcripts;
    if (list.length === 0) return null;
    if (isRecording) return list[list.length - 1];
    if (isPlayingAudio || currentPlaySec > 0) {
      const matched = list.filter((s) => s.timeSec <= currentPlaySec);
      return matched.length > 0 ? matched[matched.length - 1] : list[0];
    }
    return list[0];
  })();

  // Reusable layered audio progress bar with visible fill, segment ticks, and thumb
  const renderAudioProgressBar = (inputId: string) => (
    <div className="px-1.5">
      <div className="relative w-full h-4 flex items-center">
        <div className="relative w-full h-1.5 rounded-full bg-slate-200 overflow-visible">
          {/* Played blue fill */}
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-[width] duration-150"
            style={{ width: `${progressPercent}%` }}
          />

          {/* Segment timeline ticks */}
          {totalDurationSec > 0 &&
            activeMeeting.transcripts.map((seg) => {
              const tickPct = Math.min(100, Math.max(0, (seg.timeSec / totalDurationSec) * 100));
              const isPlayedTick = tickPct <= progressPercent;
              return (
                <span
                  key={seg.id}
                  className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-1 h-1 rounded-full pointer-events-none ${
                    isPlayedTick ? "bg-white/90" : "bg-blue-300/80"
                  }`}
                  style={{ left: `${tickPct}%` }}
                />
              );
            })}

          {/* Visible playhead thumb */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-blue-600 shadow-sm pointer-events-none transition-[left] duration-150"
            style={{ left: `${progressPercent}%` }}
          />
        </div>

        {/* Interactive range overlay */}
        <input
          id={inputId}
          type="range"
          min={0}
          max={totalDurationSec}
          step={1}
          value={currentPlaySec}
          onChange={(e) => handleSeek(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          aria-label="音频播放进度"
        />
      </div>
    </div>
  );

  // Handle snapshot marker & image transcription integration
  const handleCapturePhotoMarker = async () => {
    setPushStatusToast("📸 正在拍照并执行 OCR 视觉转写...");
    const snap = await onTakeSnapshot();
    if (snap) {
      const currentSpeaker =
        activeMeeting.speakers.find((s) => s.id === "spk-xuxiangzheng") ||
        activeMeeting.speakers[0] || {
          id: "spk-wangqi",
          name: "王奇",
        };

      const timeStr = formatTime(currentPlaySec);

      // Create new transcript segment directly embedding this snapshot and its OCR transcription
      const newSeg: TranscriptSegment = {
        id: "seg-snap-" + Date.now(),
        speakerId: currentSpeaker.id,
        speakerName: currentSpeaker.name,
        timeSec: currentPlaySec,
        timestamp: timeStr,
        rawText: `[现场拍照标记] 抓拍现场白板与演示图：\n${snap.ocrText || snap.description}`,
        formattedText: `[现场拍照标记] ${snap.title || "现场板书与讨论图"}`,
        tag: "汇报",
        importance: "high",
        linkedImageId: snap.id,
      };

      onUpdateMeeting((m) => {
        const existingImages = m.images.filter((img) => img.id !== snap.id);
        return {
          ...m,
          images: [snap, ...existingImages],
          transcripts: [...m.transcripts, newSeg],
        };
      });

      setPushStatusToast("✨ 现场拍照原图与 OCR 图文转写已嵌入发言流！");
      setTimeout(() => setPushStatusToast(null), 3000);
    }
  };

  // Handle Action Item Toggle
  const handleToggleAction = (actionId: string) => {
    if (!activeMeeting.summary) return;
    const updated = activeMeeting.summary.actionItems.map((act) =>
      act.id === actionId ? { ...act, completed: !act.completed } : act
    );
    onUpdateMeeting((m) => ({
      ...m,
      summary: m.summary ? { ...m.summary, actionItems: updated } : undefined,
    }));
  };

  // Handle Push to SmartBadge
  const handleDirectPushToEink = async () => {
    const cardData: EinkCardData = {
      id: "eink-" + Date.now(),
      title: activeMeeting.title + " · 纪要",
      type: "agenda",
      header: activeMeeting.title,
      subHeader: activeMeeting.date || "2026-11-24",
      badgeStatus: "已定案",
      mainText:
        activeMeeting.summary?.decisions?.[0] ||
        "1. 恒硕Flash 10万次压测 2. BOM规范受控 3. 工牌水牌协同",
      secondaryText:
        activeMeeting.summary?.actionItems?.[0]
          ? `待办: ${activeMeeting.summary.actionItems[0].assignee}(${activeMeeting.summary.actionItems[0].task})`
          : "下个行程: 15:30 客户联调",
      footer: "SMART BADGE PRO · AI 纪要",
      qrCodeText: "https://smartbadge.ai/meeting/" + activeMeeting.id,
      ditherAlgorithm: "floyd-steinberg",
      contrastLevel: 55,
      timestamp: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
    };

    try {
      await onPushToBadge(cardData, cardData.renderedDataUrl || "");
      setPushStatusToast("✨ 已成功下发至小跟班 3.7寸 竖向墨水屏！局部刷新已完成");
      setTimeout(() => setPushStatusToast(null), 3000);
    } catch (err) {
      console.error("Push failed:", err);
    }
  };

  // Handle Ask AI Q&A
  const handleSendQa = async (questionText?: string) => {
    const query = questionText || qaInput.trim();
    if (!query) return;

    setQaMessages((prev) => [...prev, { sender: "user", text: query }]);
    setQaInput("");
    setIsAnsweringQa(true);

    try {
      const res = await fetch("/api/ai/ask-meeting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: query,
          transcripts: activeMeeting.transcripts,
          summary: activeMeeting.summary,
        }),
      });
      const data = await res.json();
      if (data.success && data.answer) {
        setQaMessages((prev) => [
          ...prev,
          { sender: "ai", text: data.answer, time: data.citedTimestamp },
        ]);
      } else {
        let answer = "根据会议记录：恒硕Flash在1G/2G/4G全容量上出现40台读写失效异常。许向征与王奇定案今天内对全产线加测10万次ON/OFF压测与ORT高温高湿验证，并下周起全流程推行BOM版本号受控。";
        if (query.includes("待办") || query.includes("行动")) {
          answer = "本次会议确定了4项关键待办：\n1. 许向征：恒硕Flash全产线增量10万次测试（今天内）\n2. 许向征/杨洋：明确BOM管理规范与受控流程（下周）\n3. 鲁超：发布新工牌流程及办公室Demo（下周，已完成）\n4. 质量团队：解决水牌物料呆滞漏测风险（下周）。";
        }
        setQaMessages((prev) => [
          ...prev,
          { sender: "ai", text: answer, time: "12:22" },
        ]);
      }
    } catch (err) {
      console.error("QA error:", err);
    } finally {
      setIsAnsweringQa(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 text-slate-800 relative overflow-hidden select-none">
      {/* Toast Notification */}
      {pushStatusToast && (
        <div className="absolute top-3 left-4 right-4 z-50 bg-slate-900/90 backdrop-blur-md text-white text-xs px-3.5 py-2.5 rounded-xl shadow-xl flex items-center space-x-2 border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="flex-1 font-medium">{pushStatusToast}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 1: LIST VIEW (AI 听记 - 列表页 · 对齐截图 1) */}
      {/* ========================================================================= */}
      {viewMode === "list" && (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
          {/* Header */}
          <div className="px-4 pt-3 pb-2 flex items-center justify-between border-b border-slate-100 bg-white">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">AI随听</h1>

            <div className="flex items-center space-x-2">
              <button
                id="btn-device-pill"
                onClick={() => setShowDeviceInfoModal(true)}
                className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-200 transition"
              >
                <Plus className="w-3 h-3 text-slate-500" />
                <span>设备</span>
              </button>
            </div>
          </div>

          {/* Secondary Sub-toolbar */}
          <div className="px-4 py-2 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center space-x-1.5 font-medium text-slate-700">
              <span>文件</span>
              <span className="text-[11px] text-slate-400">({filteredMeetings.length})</span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => {}}
                className="p-1 text-slate-500 hover:text-slate-800 transition"
                title="过滤筛选"
              >
                <Filter className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsGridView(!isGridView)}
                className="p-1 text-slate-500 hover:text-slate-800 transition"
                title="切换网格/列表"
              >
                {isGridView ? <List className="w-3.5 h-3.5" /> : <Grid className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Meeting Files List */}
          <div className="flex-1 overflow-y-auto px-4 pb-20 space-y-1">
            {filteredMeetings.map((item, idx) => {
              const isSelected = item.id === activeMeeting.id;
              const isDownloadOpen = openDownloadMenuId === item.id;
              const openUpward = filteredMeetings.length > 3 && idx >= filteredMeetings.length - 2;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectMeeting(item.id);
                    setViewMode("detail");
                  }}
                  className={`group relative flex items-center justify-between p-2.5 rounded-xl transition cursor-pointer border ${
                    isDownloadOpen ? "z-30" : ""
                  } ${
                    isSelected
                      ? "bg-blue-50/40 border-blue-100 hover:bg-blue-50/70"
                      : "bg-white border-transparent hover:bg-slate-50 hover:border-slate-100"
                  }`}
                >
                  {/* Left "听见" Voice Badge Icon */}
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white flex items-center justify-center p-2 shadow-xs shrink-0 relative overflow-hidden group-hover:scale-105 transition">
                      <div className="flex items-center space-x-0.5 h-4">
                        <span className="w-0.5 h-2 bg-white/80 rounded-full" />
                        <span className="w-0.5 h-3.5 bg-white rounded-full" />
                        <span className="w-0.5 h-4.5 bg-white rounded-full font-bold" />
                        <span className="w-0.5 h-2.5 bg-white/90 rounded-full" />
                        <span className="w-0.5 h-1.5 bg-white/70 rounded-full" />
                      </div>
                      <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-amber-400 rounded-full" />
                    </div>

                    {/* Middle Info */}
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-sm text-slate-800 truncate">
                          {item.title}
                        </span>
                        {item.expireTag && (
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium shrink-0 ${
                              item.expireTag === "已过期"
                                ? "bg-slate-100 text-slate-500"
                                : "bg-orange-50 text-orange-600 border border-orange-100"
                            }`}
                          >
                            {item.expireTag}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
                        <span>{item.creatorName || "张凯"}</span>
                        <span>{item.date || "11-24 16:30"}</span>
                        <span className="flex items-center space-x-0.5 text-slate-500 font-mono text-[11px]">
                          <span>▷</span>
                          <span>{item.durationText || formatTime(item.durationSec)}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions: 下载 and 删除 */}
                  <div
                    className="flex items-center space-x-1 shrink-0 ml-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="relative" data-download-menu="true">
                      <button
                        id={`btn-download-${item.id}`}
                        onClick={() =>
                          setOpenDownloadMenuId((prev) => (prev === item.id ? null : item.id))
                        }
                        className={`p-1.5 rounded-lg transition ${
                          isDownloadOpen
                            ? "bg-blue-50 text-blue-600"
                            : "text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                        }`}
                        title="下载选项"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      {isDownloadOpen && renderDownloadDropdown(item, openUpward)}
                    </div>

                    <button
                      id={`btn-delete-${item.id}`}
                      onClick={() => handleDeleteMeetingClick(item)}
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                      title="删除记录"
                    >
                      <Trash2 className="w-4 h-4 text-rose-500" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Floating Action Buttons */}
          <div className="absolute right-5 bottom-4 flex flex-col items-center space-y-3 z-20">
            {/* Top Plus Button */}
            <button
              id="btn-floating-plus"
              onClick={() => setShowNewPlusModal(true)}
              className="w-11 h-11 bg-white hover:bg-slate-50 text-slate-800 rounded-full shadow-lg border border-slate-200 flex items-center justify-center transition active:scale-95"
              title="新建或导入"
            >
              <Plus className="w-5 h-5 text-slate-700" />
            </button>

            {/* Bottom Microphone Button */}
            <button
              id="btn-floating-mic"
              onClick={() => {
                onToggleRecording();
                if (!isRecording) {
                  setViewMode("detail");
                  setDetailSubTab("transcripts");
                }
              }}
              className={`w-13 h-13 rounded-full shadow-xl flex items-center justify-center transition active:scale-95 ${
                isRecording
                  ? "bg-rose-500 text-white animate-pulse"
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30"
              }`}
              title={isRecording ? "停止录音" : "开始录音 / 小跟班同步"}
            >
              {isRecording ? <Square className="w-5 h-5" /> : <Mic className="w-6 h-6" />}
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: DETAIL VIEW (听见详情工作台 · 仅保留转写与AI纪要) */}
      {/* ========================================================================= */}
      {viewMode === "detail" && (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
          {/* Top Nav Bar (Screenshot 2 Top) */}
          <div className="px-3 pt-2.5 pb-2 flex items-center justify-between border-b border-slate-100 bg-white z-10 shrink-0">
            <button
              id="btn-back-to-list"
              onClick={() => setViewMode("list")}
              className="p-1.5 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              title="返回听记列表"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Centered Meeting Title */}
            <div className="flex-1 px-2 text-center min-w-0">
              <input
                type="text"
                value={activeMeeting.title}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateMeeting((m) => ({ ...m, title: val }));
                }}
                className="font-bold text-base text-slate-900 text-center bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none w-full truncate"
              />
            </div>

            {/* Right Icons */}
            <div className="flex items-center space-x-1">
              <button
                id="btn-detail-search"
                onClick={() => setShowAiQaModal(true)}
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                title="搜索与AI问答"
              >
                <Search className="w-4 h-4" />
              </button>
              <div className="relative" data-download-menu="true">
                <button
                  onClick={() =>
                    setOpenDownloadMenuId((prev) => (prev === "__detail__" ? null : "__detail__"))
                  }
                  className={`p-1.5 rounded-lg transition ${
                    openDownloadMenuId === "__detail__"
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                  title="下载选项"
                >
                  <Download className="w-4 h-4" />
                </button>

                {openDownloadMenuId === "__detail__" && renderDownloadDropdown(activeMeeting, false)}
              </div>
              <button
                onClick={() => setShowManualEditMinutesModal(true)}
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                title="手动编辑"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Compact Audio Player Card (Screenshot 2 Player Card) */}
          <div className="mx-3 mt-2 p-3 bg-slate-50/90 border border-slate-200/80 rounded-2xl shadow-xs shrink-0">
            {/* Progress Slider Bar */}
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-0.5">
              <span className="text-blue-600 font-semibold">{formatTime(currentPlaySec)}</span>
              <span>{activeMeeting.durationText || formatTime(totalDurationSec)}</span>
            </div>

            <div className="relative mb-1.5">
              {renderAudioProgressBar("slider-detail-progress")}
            </div>

            {/* Controls Row */}
            <div className="flex items-center justify-between px-2 pt-0.5">
              {/* Equalizer Icon */}
              <button
                onClick={() => {
                  setPushStatusToast("🎛️ AI 声纹降噪与人声增强已开启");
                  setTimeout(() => setPushStatusToast(null), 2000);
                }}
                className="p-1.5 text-slate-500 hover:text-slate-800 transition"
                title="人声增强与调音"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>

              {/* Rewind 15s */}
              <button
                onClick={handleRewind15}
                className="p-1.5 text-slate-600 hover:text-slate-900 active:scale-95 transition flex items-center space-x-0.5 text-xs font-mono"
                title="快退15秒"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="text-[10px]">15</span>
              </button>

              {/* Play / Pause Circle Button */}
              <button
                id="btn-audio-play-pause"
                onClick={togglePlayAudio}
                className="w-9 h-9 bg-blue-500 hover:bg-blue-600 active:scale-95 text-white rounded-full flex items-center justify-center shadow-md shadow-blue-500/20 transition"
                title={isPlayingAudio ? "暂停" : "播放"}
              >
                {isPlayingAudio ? (
                  <Pause className="w-4 h-4 fill-white" />
                ) : (
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                )}
              </button>

              {/* Forward 15s */}
              <button
                onClick={handleForward15}
                className="p-1.5 text-slate-600 hover:text-slate-900 active:scale-95 transition flex items-center space-x-0.5 text-xs font-mono"
                title="快进15秒"
              >
                <span className="text-[10px]">15</span>
                <RotateCw className="w-3.5 h-3.5" />
              </button>

              {/* Speed 1.0x */}
              <button
                onClick={cyclePlaybackSpeed}
                className="px-2 py-0.5 rounded-md text-xs font-mono font-medium text-slate-700 bg-slate-200/70 hover:bg-slate-300 transition"
                title="切换播放倍速"
              >
                {playbackSpeed.toFixed(1)}x
              </button>
            </div>
          </div>

          {/* Sub-Tabs Bar: 仅保留 转写 与 AI 纪要 */}
          <div className="px-4 mt-2 border-b border-slate-100 flex items-center space-x-8 text-sm shrink-0 bg-white">
            <button
              id="subtab-transcripts"
              onClick={() => setDetailSubTab("transcripts")}
              className={`py-2 relative font-medium transition ${
                detailSubTab === "transcripts"
                  ? "text-blue-600 font-bold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              转写
              {detailSubTab === "transcripts" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>

            <button
              id="subtab-ai-minutes"
              onClick={() => setDetailSubTab("ai_minutes")}
              className={`py-2 relative font-medium transition ${
                detailSubTab === "ai_minutes"
                  ? "text-blue-600 font-bold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              AI 纪要
              {detailSubTab === "ai_minutes" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
          </div>

          {/* Sub-Tab 1: 转写 (Transcription · 支持拍照原图直接嵌入与图像转写) */}
          {detailSubTab === "transcripts" && (
            <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-white">
              {/* Quick Action Toolbar: Real-time Translation Page Entry / Snapshot / Manual Edit */}
              <div className="px-3 py-1.5 bg-slate-50/90 border-b border-slate-200/70 flex items-center justify-between text-xs shrink-0 gap-1.5 overflow-x-auto select-none">
                <div className="flex items-center space-x-1.5 shrink-0">
                  {/* Real-time Translation Page Entry Button */}
                  <button
                    id="btn-realtime-translate"
                    onClick={() => {
                      setIsRealtimeTranslateEnabled(true);
                      setViewMode("translate");
                    }}
                    className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition border whitespace-nowrap shadow-2xs active:scale-95 bg-white text-slate-700 border-slate-200 hover:bg-blue-50/70 hover:border-blue-200 hover:text-blue-700"
                    title="进入独立实时翻译页面"
                  >
                    <Languages className="w-3.5 h-3.5 shrink-0 text-blue-600" />
                    <span className="whitespace-nowrap">实时翻译</span>
                    <span className="text-[10px] font-mono text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded">
                      {getLangShort(sourceLang)}→{getLangShort(targetLang)}
                    </span>
                    <ChevronRight className="w-3 h-3 shrink-0 text-slate-400" />
                  </button>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  {/* Snapshot marker button: 拍照并嵌入转写流 */}
                  <button
                    id="btn-photo-marker"
                    onClick={handleCapturePhotoMarker}
                    className="flex items-center space-x-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-2 py-1 rounded-lg text-[11px] font-medium transition whitespace-nowrap shadow-2xs active:scale-95"
                    title="拍照并执行图文转写"
                  >
                    <Camera className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="whitespace-nowrap">拍照标记</span>
                  </button>

                  {/* Add manual segment */}
                  <button
                    onClick={() => {
                      const newSeg: TranscriptSegment = {
                        id: "seg-manual-" + Date.now(),
                        speakerId: activeMeeting.speakers[0]?.id || "spk-wangqi",
                        speakerName: activeMeeting.speakers[0]?.name || "王奇",
                        timeSec: currentPlaySec,
                        timestamp: formatTime(currentPlaySec),
                        rawText: "",
                        formattedText: "在此输入补充发言内容...",
                        tag: "观点",
                      };
                      setEditingSegment(newSeg);
                      setShowEditSegmentModal(true);
                    }}
                    className="flex items-center space-x-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-2 py-1 rounded-lg text-[11px] font-medium transition whitespace-nowrap shadow-2xs active:scale-95"
                    title="手动添加发言"
                  >
                    <Plus className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    <span className="whitespace-nowrap">添加</span>
                  </button>
                </div>
              </div>

              {/* Transcripts Stream */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 pb-20">
                {activeMeeting.transcripts.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-sm">
                    暂无转写记录，点击下方麦克风开启录音
                  </div>
                ) : (
                  activeMeeting.transcripts.map((seg) => {
                    const speaker =
                      activeMeeting.speakers.find((s) => s.id === seg.speakerId) || {
                        name: seg.speakerName,
                        role: "发言人",
                        color: "#2563EB",
                      };

                    const isCurrentPlaying =
                      isPlayingAudio &&
                      currentPlaySec >= seg.timeSec &&
                      currentPlaySec < seg.timeSec + 30;

                    const linkedImage = activeMeeting.images.find(
                      (img) => img.id === seg.linkedImageId || img.linkedSegmentId === seg.id
                    );

                    return (
                      <div
                        key={seg.id}
                        className={`group transition rounded-xl p-2.5 -mx-2 ${
                          isCurrentPlaying ? "bg-blue-50/60" : "hover:bg-slate-50/80"
                        }`}
                      >
                        {/* Speaker & Timestamp Header */}
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center space-x-2">
                            {/* Avatar Badge */}
                            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-blue-200">
                              {speaker.avatar ? (
                                <img
                                  src={speaker.avatar}
                                  alt={speaker.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                speaker.name.substring(0, 2)
                              )}
                            </div>

                            <span className="font-semibold text-xs text-slate-800">
                              {speaker.name}
                            </span>
                            <button
                              onClick={() => handleSeek(seg.timeSec)}
                              className="font-mono text-xs text-slate-400 hover:text-blue-600 transition"
                            >
                              {seg.timestamp}
                            </button>
                          </div>

                          {/* Action Buttons on Hover */}
                          <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-1 transition">
                            <button
                              onClick={() => {
                                setEditingSegment(seg);
                                setShowEditSegmentModal(true);
                              }}
                              className="p-1 text-slate-400 hover:text-slate-800 rounded transition"
                              title="编辑本段"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Speech Text Content (Pure Transcription) */}
                        <p className="text-sm text-slate-800 leading-relaxed pl-8">
                          {seg.formattedText || seg.rawText}
                        </p>

                        {/* Direct Embedded Original Captured Image & Image Transcription Block */}
                        {linkedImage && (
                          <div className="pl-8 mt-3 space-y-2">
                            {/* 1. Original Image Card Embedded directly inline */}
                            <div className="relative rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-950/5 shadow-xs group/img">
                              {/* Top Image Banner Tag */}
                              <div className="bg-slate-900/80 backdrop-blur-xs text-white text-[11px] px-3 py-1.5 flex items-center justify-between">
                                <div className="flex items-center space-x-1.5">
                                  <Camera className="w-3.5 h-3.5 text-blue-400" />
                                  <span className="font-semibold">现场拍照原图 · {linkedImage.title}</span>
                                </div>
                                <span className="font-mono text-[10px] text-slate-300">
                                  ▶ {linkedImage.timestamp}
                                </span>
                              </div>

                              {/* Photo Image Display */}
                              <div
                                onClick={() => onOpenAnnotateImage(linkedImage)}
                                className="cursor-pointer relative overflow-hidden bg-slate-100 flex justify-center items-center"
                              >
                                <img
                                  src={linkedImage.dataUrl}
                                  alt={linkedImage.title}
                                  className="w-full max-h-72 object-contain rounded-b-xl hover:scale-[1.01] transition duration-200"
                                />

                                {/* Hover overlay button */}
                                <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover/img:opacity-100 transition flex items-center justify-center space-x-2">
                                  <button className="bg-white/95 text-slate-900 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center space-x-1 hover:bg-white transition">
                                    <Maximize2 className="w-3 h-3 text-blue-600" />
                                    <span>放大画板标注</span>
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* 2. Multimodal Image Content Transcription (针对这张图片的内容进行转写) */}
                            <div className="bg-blue-50/60 border border-blue-200/80 rounded-xl p-3 space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-1.5">
                                  <FileSearch className="w-4 h-4 text-blue-600" />
                                  <span className="font-bold text-xs text-blue-950">
                                    拍照内容多模态转写 & OCR识别
                                  </span>
                                </div>
                                <span className="text-[10px] bg-blue-100 text-blue-700 font-medium px-2 py-0.5 rounded-full">
                                  视觉 AI 已转写
                                </span>
                              </div>

                              {/* Extracted OCR Text Content */}
                              {linkedImage.ocrText && (
                                <div className="bg-white/90 p-2.5 rounded-lg border border-blue-100 text-xs text-slate-800 leading-relaxed font-sans space-y-1">
                                  <span className="text-[10px] text-blue-600 font-bold block mb-0.5">
                                    【板书/文字提取】
                                  </span>
                                  <p className="whitespace-pre-line text-slate-700">
                                    {linkedImage.ocrText}
                                  </p>
                                </div>
                              )}

                              {/* Semantic Description & Key Insights */}
                              {linkedImage.description && (
                                <div className="text-xs text-slate-600 leading-relaxed pt-0.5">
                                  <span className="font-semibold text-slate-800">【图文语义解读】: </span>
                                  <span>{linkedImage.description}</span>
                                </div>
                              )}

                              {/* Recognition Tags */}
                              {linkedImage.tags && linkedImage.tags.length > 0 && (
                                <div className="flex items-center space-x-1.5 pt-1 overflow-x-auto">
                                  {linkedImage.tags.map((t, idx) => (
                                    <span
                                      key={idx}
                                      className="text-[10px] bg-white text-slate-600 border border-slate-200 px-2 py-0.5 rounded-md font-medium shrink-0"
                                    >
                                      #{t}
                                    </span>
                                  ))}
                                </div>
                              )}

                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

            </div>
          )}

          {/* Sub-Tab 2: AI 纪要 (AI Minutes & Infographic Notes - Screenshot 3) */}
          {detailSubTab === "ai_minutes" && (
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 pb-20 bg-white">
              {/* Header Meta info (Screenshot 3) */}
              <div className="space-y-1 text-xs text-slate-600 border-b border-slate-100 pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="font-semibold text-sm text-slate-900">
                      主题: {activeMeeting.summary?.title || activeMeeting.title}
                    </p>
                    <p className="text-slate-500 font-mono">
                      时间: {activeMeeting.date?.includes(":") ? (activeMeeting.date.length <= 11 ? `2026-${activeMeeting.date}` : activeMeeting.date) : "2026-11-24 14:30:00"}
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      参与人: {activeMeeting.summary?.attendeesText || "本经, 行空, 张贵锋, 黄菲, 王宁, 鲁超, 张凯, 王奇, 刺魂, 许向征"}
                    </p>
                  </div>

                  <button
                    id="btn-edit-minutes"
                    onClick={() => setShowManualEditMinutesModal(true)}
                    className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-medium transition shrink-0"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-600" />
                    <span>手动编辑</span>
                  </button>
                </div>

              </div>

              {/* Executive Summary */}
              {activeMeeting.summary && (
                <div className="space-y-3">
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                    <h3 className="text-xs font-bold text-slate-900 mb-1.5 flex items-center space-x-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>会议核心概述</span>
                    </h3>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {activeMeeting.summary.executiveSummary}
                    </p>
                  </div>

                  {/* Decisions List */}
                  <div className="bg-amber-50/60 border border-amber-200/70 rounded-xl p-3">
                    <h3 className="text-xs font-bold text-amber-900 mb-1.5 flex items-center space-x-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                      <span>核心决议清单</span>
                    </h3>
                    <ul className="space-y-1 text-xs text-amber-950">
                      {activeMeeting.summary.decisions.map((d, i) => (
                        <li key={i} className="flex items-start space-x-1.5">
                          <span className="font-bold text-amber-600">•</span>
                          <span className="leading-relaxed">{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Items Matrix */}
                  <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                        <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                        <span>关键行动项 (Action Matrix)</span>
                      </h3>
                      <button
                        onClick={() => setShowManualEditMinutesModal(true)}
                        className="text-[11px] text-blue-600 font-medium hover:underline flex items-center space-x-0.5"
                      >
                        <Plus className="w-3 h-3" />
                        <span>新增待办</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {activeMeeting.summary.actionItems.map((act) => (
                        <div
                          key={act.id}
                          onClick={() => handleToggleAction(act.id)}
                          className="flex items-start justify-between p-2 rounded-lg bg-slate-50 hover:bg-slate-100/80 transition cursor-pointer border border-slate-100"
                        >
                          <div className="flex items-start space-x-2 min-w-0 pr-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleAction(act.id);
                              }}
                              className="mt-0.5 text-slate-400 hover:text-emerald-600 transition"
                            >
                              {act.completed ? (
                                <CheckSquare className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400" />
                              )}
                            </button>

                            <div className="min-w-0">
                              <p
                                className={`text-xs font-medium text-slate-800 ${
                                  act.completed ? "line-through text-slate-400" : ""
                                }`}
                              >
                                {act.task}
                              </p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                                负责人: {act.assignee} · 截止: {act.deadline}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${
                              act.priority === "high"
                                ? "bg-rose-50 text-rose-600"
                                : "bg-blue-50 text-blue-600"
                            }`}
                          >
                            {act.priority === "high" ? "紧迫" : "进行中"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 3: DEDICATED REAL-TIME TRANSLATION PAGE (独立实时翻译页面) */}
      {/* ========================================================================= */}
      {viewMode === "translate" && (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
          {/* Top Navigation Header */}
          <div className="px-3 py-2.5 flex items-center justify-between border-b border-slate-200/80 bg-white shrink-0">
            <button
              id="btn-translate-back"
              onClick={() => {
                setViewMode("detail");
                setDetailSubTab("transcripts");
              }}
              className="flex items-center space-x-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-2 py-1 -ml-1 rounded-lg text-xs font-medium transition shrink-0"
              title="返回转写页面"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>返回转写</span>
            </button>

            <div className="flex-1 px-2 text-center min-w-0">
              <div className="font-bold text-sm text-slate-900">实时翻译</div>
              <div className="text-[10px] text-slate-400 truncate">{activeMeeting.title}</div>
            </div>

            <button
              id="btn-export-translation"
              onClick={handleDownloadTranslatedText}
              className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition shrink-0"
              title="导出译文 (TXT)"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          {/* Compact Single-Row Control Strip */}
          <div
            id="panel-realtime-translate"
            className="px-3 py-2 bg-white border-b border-slate-100 flex items-center justify-between gap-2 shrink-0"
          >
            {/* Left: On-demand Language Pair Settings Entry */}
            <button
              id="btn-lang-settings"
              type="button"
              onClick={() => setShowLangSettings(true)}
              className="flex items-center space-x-1.5 bg-slate-50 hover:bg-blue-50/70 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-200 px-2.5 py-1 rounded-xl text-[11px] font-semibold transition min-w-0 active:scale-95"
              title="设置翻译源语言与目标语言"
            >
              <Languages className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="truncate">
                {getLangName(sourceLang)} → {getLangName(targetLang)}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
            </button>

            {/* Center: Display Mode Segmented Switch */}
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200/70 shrink-0">
              <button
                type="button"
                onClick={() => setTranslationDisplayMode("bilingual")}
                className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition ${
                  translationDisplayMode === "bilingual"
                    ? "bg-white text-blue-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                双语
              </button>
              <button
                type="button"
                onClick={() => setTranslationDisplayMode("target_only")}
                className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition ${
                  translationDisplayMode === "target_only"
                    ? "bg-white text-blue-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                仅译文
              </button>
            </div>

            {/* Right: Stop / Start Live Translation Status */}
            <button
              id="btn-toggle-realtime-translate"
              type="button"
              onClick={() => setIsRealtimeTranslateEnabled((prev) => !prev)}
              className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-semibold transition border shrink-0 active:scale-95 ${
                isRealtimeTranslateEnabled
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                  : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200/70"
              }`}
              title={isRealtimeTranslateEnabled ? "点击停止实时翻译" : "点击开始实时翻译"}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isRealtimeTranslateEnabled ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                }`}
              />
              <span>{isRealtimeTranslateEnabled ? "实时中" : "已停止"}</span>
            </button>
          </div>

          {/* Live Simultaneous Translation Spotlight Card */}
          <div
            id="realtime-translation-display"
            className="mx-3 mt-2.5 rounded-2xl bg-gradient-to-br from-blue-50 via-sky-50/80 to-indigo-50/60 text-slate-800 p-3 space-y-1.5 shadow-xs border border-blue-200/80 shrink-0"
          >
            <div className="flex items-center justify-between text-[10px]">
              <div className="flex items-center space-x-1.5 font-semibold">
                <span
                  className={`px-1.5 py-0.2 rounded font-mono ${
                    isRealtimeTranslateEnabled
                      ? "bg-blue-600 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {isRealtimeTranslateEnabled ? "LIVE" : "STOPPED"}
                </span>
                <button
                  type="button"
                  onClick={() => setShowLangSettings(true)}
                  className="text-blue-700 hover:text-blue-800 underline decoration-blue-300 underline-offset-2 transition"
                  title="点击切换翻译语言"
                >
                  {getLangName(sourceLang)} → {getLangName(targetLang)}
                </button>
              </div>
              {activeRealtimeSegment && (
                <span className="text-slate-400 font-mono">
                  {activeRealtimeSegment.speakerName} · {activeRealtimeSegment.timestamp}
                </span>
              )}
            </div>

            {!isRealtimeTranslateEnabled ? (
              <p className="text-xs text-slate-500 py-1">
                实时翻译已停止，点击底部「开始翻译」即可恢复同步译文显示
              </p>
            ) : activeRealtimeSegment ? (
              <div className="space-y-1">
                {translationDisplayMode === "bilingual" && (
                  <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                    {activeRealtimeSegment.formattedText || activeRealtimeSegment.rawText}
                  </p>
                )}
                <div className="text-sm font-semibold text-slate-900 leading-relaxed">
                  {isTranslating && !activeRealtimeSegment.translations?.[targetLang] ? (
                    <span className="inline-flex items-center space-x-1.5 text-blue-600 text-xs">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>正在实时翻译为{getLangName(targetLang)}...</span>
                    </span>
                  ) : (
                    activeRealtimeSegment.translations?.[targetLang] ||
                    `[${getLangName(targetLang)}] ${
                      activeRealtimeSegment.formattedText || activeRealtimeSegment.rawText
                    }`
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-1">
                等待语音输入，开启录音或播放后将在此实时显示{getLangName(targetLang)}译文
              </p>
            )}
          </div>

          {/* Translated Transcript Stream */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5 pb-4">
            {activeMeeting.transcripts.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-sm bg-white rounded-2xl border border-slate-100">
                暂无可翻译的发言内容，点击下方麦克风开始实时录音翻译
              </div>
            ) : (
              activeMeeting.transcripts.map((seg) => {
                const speaker =
                  activeMeeting.speakers.find((s) => s.id === seg.speakerId) || {
                    name: seg.speakerName,
                    role: "发言人",
                    color: "#2563EB",
                  };

                const isCurrentPlaying =
                  seg.id === activeRealtimeSegment?.id && (isPlayingAudio || currentPlaySec > 0);

                const translatedText = seg.translations?.[targetLang];

                return (
                  <div
                    key={seg.id}
                    onClick={() => handleSeek(seg.timeSec)}
                    className={`rounded-2xl p-3 border transition cursor-pointer ${
                      isCurrentPlaying
                        ? "bg-blue-50/70 border-blue-200 shadow-2xs"
                        : "bg-white border-slate-200/70 hover:border-blue-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center space-x-2">
                        <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px] shrink-0 overflow-hidden border border-blue-200">
                          {speaker.avatar ? (
                            <img
                              src={speaker.avatar}
                              alt={speaker.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            speaker.name.substring(0, 2)
                          )}
                        </div>
                        <span className="font-semibold text-xs text-slate-800">
                          {speaker.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {seg.timestamp}
                        </span>
                      </div>
                      <span className="text-[10px] font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                        {getLangName(targetLang)}
                      </span>
                    </div>

                    {translationDisplayMode === "target_only" ? (
                      translatedText ? (
                        <p className="text-sm text-slate-900 font-medium leading-relaxed">
                          {translatedText}
                        </p>
                      ) : (
                        <div className="space-y-1">
                          <p className="text-xs text-slate-400 leading-relaxed">
                            {seg.formattedText || seg.rawText}
                          </p>
                          {isTranslating && (
                            <span className="inline-flex items-center space-x-1 text-[11px] text-blue-500">
                              <Loader2 className="w-3 h-3 animate-spin" />
                              <span>正在翻译为{getLangName(targetLang)}...</span>
                            </span>
                          )}
                        </div>
                      )
                    ) : (
                      <div className="space-y-1.5">
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {seg.formattedText || seg.rawText}
                        </p>
                        <div className="pt-1.5 border-t border-slate-100">
                          {translatedText ? (
                            <p className="text-sm text-slate-900 font-medium leading-relaxed">
                              {translatedText}
                            </p>
                          ) : isTranslating ? (
                            <span className="inline-flex items-center space-x-1 text-[11px] text-blue-500">
                              <Loader2 className="w-3 h-3 animate-spin" />
                              <span>正在实时翻译...</span>
                            </span>
                          ) : (
                            <p className="text-xs text-slate-400 italic">
                              {isRealtimeTranslateEnabled ? "等待翻译..." : "翻译已停止"}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Stop / Start Translation Action Bar */}
          <div className="px-4 py-3 bg-white border-t border-slate-200/80 shrink-0">
            <button
              id="btn-bottom-toggle-translate"
              type="button"
              onClick={() => setIsRealtimeTranslateEnabled((prev) => !prev)}
              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition active:scale-[0.99] ${
                isRealtimeTranslateEnabled
                  ? "bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200"
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
              }`}
            >
              {isRealtimeTranslateEnabled ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-rose-600" />
                  <span>停止翻译</span>
                </>
              ) : (
                <>
                  <Languages className="w-4 h-4" />
                  <span>开始翻译</span>
                </>
              )}
            </button>
          </div>

          {/* On-Demand Language Settings Bottom Sheet */}
          {showLangSettings && (
            <div
              onClick={() => setShowLangSettings(false)}
              className="absolute inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center"
            >
              <div
                id="modal-lang-settings"
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-white rounded-t-3xl shadow-2xl p-4 space-y-4 border-t border-slate-100 animate-in slide-in-from-bottom duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Languages className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-sm text-slate-900">翻译语言设置</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLangSettings(false)}
                    className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
                    title="关闭"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Source & Target Language Selectors */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                    <div className="text-[10px] text-slate-400 font-medium mb-0.5">源语言</div>
                    <select
                      id="select-source-lang"
                      value={sourceLang}
                      onChange={(e) => handleSourceLangChange(e.target.value)}
                      className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                    >
                      {SOURCE_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    id="btn-swap-langs"
                    type="button"
                    onClick={handleSwapLanguages}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/50 transition shrink-0 active:scale-95"
                    title="互换源语言与目标语言"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                  </button>

                  <div className="flex-1 min-w-0 bg-blue-50/50 border border-blue-200 rounded-xl px-3 py-2">
                    <div className="text-[10px] text-blue-600 font-medium mb-0.5">目标语言</div>
                    <select
                      id="select-target-lang"
                      value={targetLang}
                      onChange={(e) => handleTargetLangChange(e.target.value)}
                      className="w-full bg-transparent text-xs font-semibold text-blue-700 focus:outline-none cursor-pointer"
                    >
                      {TRANSLATION_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Quick Common Language Pairs */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-medium text-slate-400">常用语言组合</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { src: "zh", tgt: "en", label: "中文 → 英语" },
                      { src: "en", tgt: "zh", label: "英语 → 中文" },
                      { src: "zh", tgt: "ja", label: "中文 → 日语" },
                      { src: "zh", tgt: "ko", label: "中文 → 韩语" },
                      { src: "auto", tgt: "en", label: "自动 → 英语" },
                    ].map((preset) => {
                      const isActive = sourceLang === preset.src && targetLang === preset.tgt;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            lastTranslateKeyRef.current = "";
                            setSourceLang(preset.src);
                            setTargetLang(preset.tgt);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                            isActive
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-blue-50/60 hover:text-blue-700"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  id="btn-lang-settings-done"
                  type="button"
                  onClick={() => setShowLangSettings(false)}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition active:scale-[0.99]"
                >
                  完成
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: AI Meeting Q&A Drawer */}
      {/* ========================================================================= */}
      {showAiQaModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center">
          <div className="w-full max-w-md bg-white rounded-t-3xl shadow-2xl flex flex-col h-[75vh] animate-in slide-in-from-bottom duration-200">
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-3xl">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">小跟班 · AI 问答助理</h3>
                  <p className="text-[10px] text-slate-500">基于小跟班会议转写与纪要知识库</p>
                </div>
              </div>

              <button
                onClick={() => setShowAiQaModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-800 rounded-full hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {qaMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-blue-600 text-white rounded-br-none"
                        : "bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200/70"
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    {msg.time && (
                      <button
                        onClick={() => {
                          const [m, s] = msg.time!.split(":").map(Number);
                          handleSeek((m || 0) * 60 + (s || 0));
                          setShowAiQaModal(false);
                        }}
                        className="mt-1.5 inline-flex items-center space-x-1 text-[10px] font-mono text-blue-600 bg-white px-2 py-0.5 rounded-full border border-blue-200"
                      >
                        <Play className="w-2.5 h-2.5 fill-blue-600" />
                        <span>跳转音频 ▶ {msg.time}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {isAnsweringQa && (
                <div className="flex items-center space-x-2 text-xs text-slate-500 italic">
                  <Sparkles className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  <span>AI 正在研读会议录音与白板板书...</span>
                </div>
              )}
            </div>

            {/* Quick Suggestions Chips */}
            <div className="px-4 py-1.5 bg-slate-50 border-t border-slate-100 flex items-center space-x-2 overflow-x-auto text-[11px]">
              <button
                onClick={() => handleSendQa("Flash读写失效的根本原因与应对措施？")}
                className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-blue-400 shrink-0"
              >
                Flash读写失效应对？
              </button>
              <button
                onClick={() => handleSendQa("本次周会都有哪些待办事项和负责人？")}
                className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-blue-400 shrink-0"
              >
                各负责人待办分派？
              </button>
              <button
                onClick={() => handleSendQa("水牌和工牌的协同测试延迟是多少？")}
                className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-blue-400 shrink-0"
              >
                水牌工牌协同延迟？
              </button>
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-white border-t border-slate-100 flex items-center space-x-2">
              <input
                type="text"
                value={qaInput}
                onChange={(e) => setQaInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendQa()}
                placeholder="向 AI 提问会议中任何细节..."
                className="flex-1 text-xs bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-500 text-slate-800"
              />
              <button
                onClick={() => handleSendQa()}
                className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: Manual Edit Minutes Modal */}
      {/* ========================================================================= */}
      {showManualEditMinutesModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-sm text-slate-900">手动编辑会议纪要</h3>
              <button
                onClick={() => setShowManualEditMinutesModal(false)}
                className="p-1 text-slate-400 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">会议主题</label>
                <input
                  type="text"
                  value={activeMeeting.summary?.title || activeMeeting.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdateMeeting((m) => ({
                      ...m,
                      title: val,
                      summary: m.summary ? { ...m.summary, title: val } : undefined,
                    }));
                  }}
                  className="w-full border border-slate-200 rounded-lg p-2 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">参会人员</label>
                <input
                  type="text"
                  value={activeMeeting.summary?.attendeesText || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdateMeeting((m) => ({
                      ...m,
                      summary: m.summary ? { ...m.summary, attendeesText: val } : undefined,
                    }));
                  }}
                  placeholder="本经, 行空, 张贵锋, 黄菲, 王宁..."
                  className="w-full border border-slate-200 rounded-lg p-2 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">核心概述</label>
                <textarea
                  rows={3}
                  value={activeMeeting.summary?.executiveSummary || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdateMeeting((m) => ({
                      ...m,
                      summary: m.summary ? { ...m.summary, executiveSummary: val } : undefined,
                    }));
                  }}
                  className="w-full border border-slate-200 rounded-lg p-2 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">添加新待办</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    id="input-new-act-task"
                    placeholder="输入待办任务内容..."
                    className="flex-1 border border-slate-200 rounded-lg p-1.5 focus:border-blue-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    id="input-new-act-assignee"
                    placeholder="负责人"
                    className="w-16 border border-slate-200 rounded-lg p-1.5 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      const tInput = document.getElementById(
                        "input-new-act-task"
                      ) as HTMLInputElement;
                      const aInput = document.getElementById(
                        "input-new-act-assignee"
                      ) as HTMLInputElement;
                      if (!tInput.value.trim()) return;

                      const newItem: ActionItem = {
                        id: "act-m-" + Date.now(),
                        task: tInput.value.trim(),
                        assignee: aInput.value.trim() || "待定",
                        deadline: "本周",
                        priority: "medium",
                        completed: false,
                      };

                      onUpdateMeeting((m) => ({
                        ...m,
                        summary: m.summary
                          ? { ...m.summary, actionItems: [...m.summary.actionItems, newItem] }
                          : undefined,
                      }));

                      tInput.value = "";
                      aInput.value = "";
                    }}
                    className="bg-blue-600 text-white px-2.5 py-1.5 rounded-lg font-medium"
                  >
                    添加
                  </button>
                </div>
              </div>
            </div>

            <div className="p-3 border-t border-slate-100 bg-slate-50 flex justify-end space-x-2">
              <button
                onClick={() => setShowManualEditMinutesModal(false)}
                className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold"
              >
                保存变更
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: Edit Transcript Segment Modal */}
      {/* ========================================================================= */}
      {showEditSegmentModal && editingSegment && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-4 space-y-3">
            <h3 className="font-bold text-sm text-slate-900">编辑发言段落</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">发言人</label>
              <select
                value={editingSegment.speakerId}
                onChange={(e) => {
                  const spk = activeMeeting.speakers.find((s) => s.id === e.target.value);
                  setEditingSegment({
                    ...editingSegment,
                    speakerId: e.target.value,
                    speakerName: spk?.name || editingSegment.speakerName,
                  });
                }}
                className="w-full border border-slate-200 rounded-lg p-2 text-xs"
              >
                {activeMeeting.speakers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">发言文本</label>
              <textarea
                rows={4}
                value={editingSegment.formattedText}
                onChange={(e) =>
                  setEditingSegment({ ...editingSegment, formattedText: e.target.value })
                }
                className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowEditSegmentModal(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600"
              >
                取消
              </button>
              <button
                onClick={() => {
                  const updated = activeMeeting.transcripts.map((s) =>
                    s.id === editingSegment.id ? editingSegment : s
                  );
                  if (!activeMeeting.transcripts.find((s) => s.id === editingSegment.id)) {
                    updated.push(editingSegment);
                  }
                  onUpdateMeeting((m) => ({ ...m, transcripts: updated }));
                  setShowEditSegmentModal(false);
                }}
                className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium"
              >
                确认保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: Floating Plus Modal */}
      {/* ========================================================================= */}
      {showNewPlusModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end justify-center">
          <div className="w-full max-w-md bg-white rounded-t-3xl shadow-2xl p-4 space-y-3 animate-in slide-in-from-bottom duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">快捷操作</h3>
              <button onClick={() => setShowNewPlusModal(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => {
                  onCreateMeeting();
                  setShowNewPlusModal(false);
                  setViewMode("detail");
                }}
                className="p-3 bg-blue-50 hover:bg-blue-100 rounded-xl flex items-center space-x-2 text-blue-800 transition"
              >
                <Mic className="w-4 h-4 text-blue-600" />
                <span className="font-medium">新建录音转写</span>
              </button>

              <button
                onClick={async () => {
                  setShowNewPlusModal(false);
                  const snap = await onTakeSnapshot();
                  if (snap) onOpenAnnotateImage(snap);
                }}
                className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl flex items-center space-x-2 text-slate-800 transition"
              >
                <Camera className="w-4 h-4 text-slate-600" />
                <span className="font-medium">拍摄现场白板</span>
              </button>

              <button
                onClick={() => {
                  setShowNewPlusModal(false);
                  onOpenSyncModal();
                }}
                className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl flex items-center space-x-2 text-slate-800 transition"
              >
                <Upload className="w-4 h-4 text-slate-600" />
                <span className="font-medium">云端与离线缓存</span>
              </button>

              <button
                onClick={() => {
                  setShowNewPlusModal(false);
                  handleDirectPushToEink();
                }}
                className="p-3 bg-amber-50 hover:bg-amber-100 rounded-xl flex items-center space-x-2 text-amber-800 transition"
              >
                <Smartphone className="w-4 h-4 text-amber-600" />
                <span className="font-medium">下发小跟班墨水屏</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 5: Device Quick Info Modal */}
      {/* ========================================================================= */}
      {showDeviceInfoModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center space-x-2">
                <Smartphone className="w-4 h-4 text-blue-600" />
                <span className="font-bold text-sm text-slate-900">{device.name}</span>
              </div>
              <button
                onClick={() => setShowDeviceInfoModal(false)}
                className="p-1 text-slate-400 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span>序列号</span>
                <span className="font-mono">{device.serialNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>连接模式</span>
                <span className="font-medium text-emerald-600">BLE 蓝牙 5.3 (已连接)</span>
              </div>
              <div className="flex justify-between">
                <span>小跟班剩余电量</span>
                <span className="font-bold text-slate-900">{device.batteryLevel}%</span>
              </div>
              <div className="flex justify-between">
                <span>墨水屏规格</span>
                <span>3.7英寸 480x720 竖向 (黑白红三色)</span>
              </div>
              <div className="flex justify-between">
                <span>存储使用</span>
                <span className="font-mono">
                  {device.storageUsedMb} MB / {device.storageTotalMb} MB
                </span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setShowDeviceInfoModal(false);
                  handleDirectPushToEink();
                }}
                className="w-full py-2 bg-blue-600 text-white rounded-xl font-medium"
              >
                下发当前会议卡片
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
