import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Layers,
  Video,
  FileCheck,
  Smartphone,
  CheckCircle2,
  Headphones,
  FileText,
  Mic,
  Settings,
  Eye,
  Home,
  LayoutGrid,
  Cpu,
  User,
  ChevronLeft,
  Sliders,
  HardDrive,
} from "lucide-react";
import {
  SmartBadgeDevice,
  MeetingRecord,
  TranscriptSegment,
  CapturedImage,
  MeetingSummary,
  VideoPromptConfig,
  EinkCardData,
  SyncStats,
} from "./types";
import {
  getStoredMeetings,
  saveStoredMeetings,
  getActiveMeeting,
  updateActiveMeeting,
  createNewMeeting,
  deleteMeeting,
  getDeviceState,
  saveDeviceState,
  getEinkCards,
  saveEinkCards,
  getSyncStats,
} from "./utils/storage";
import { captureBadgeSnapshot, BrowserSpeechManager } from "./utils/speechRecognition";
import { HearingUnifiedView } from "./components/HearingUnifiedView";
import { VideoGlanceView } from "./components/VideoGlanceView";
import { ConfigSettingsView } from "./components/ConfigSettingsView";
import { WorkbenchView } from "./components/WorkbenchView";
import { HomeDashboardView } from "./components/HomeDashboardView";
import { SmartScenariosView } from "./components/SmartScenariosView";
import { MineProfileView } from "./components/MineProfileView";
import { ImageAnnotatorModal } from "./components/ImageAnnotatorModal";
import { CloudSyncStatusModal } from "./components/CloudSyncStatusModal";

// Main App Tabs
type MainAppTab = "home" | "workbench" | "scenarios" | "mine";

// Sub Tabs inside XiaoGenBan
type BadgeTab = "hearing" | "glance" | "config";

export default function App() {
  // Main Navigation State: Start in "workbench" as per user screenshot
  const [currentMainTab, setCurrentMainTab] = useState<MainAppTab>("workbench");
  const [isInXiaoGenBan, setIsInXiaoGenBan] = useState<boolean>(false);
  const [activeBadgeTab, setActiveBadgeTab] = useState<BadgeTab>("hearing");
  const [activeConfigSubTab, setActiveConfigSubTab] = useState<
    "video_tasks" | "report_template" | "eink_avatar" | "device_info"
  >("video_tasks");

  // Device & Meeting State
  const [device, setDevice] = useState<SmartBadgeDevice>(getDeviceState());
  const [meeting, setMeeting] = useState<MeetingRecord>(getActiveMeeting());
  const [meetingsList, setMeetingsList] = useState<MeetingRecord[]>(getStoredMeetings());
  const [einkCards, setEinkCards] = useState<EinkCardData[]>(getEinkCards());
  const [syncStats, setSyncStats] = useState<SyncStats>(getSyncStats());

  // Recording timer
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(meeting.durationSec || 0);

  // Modals
  const [annotatingImage, setAnnotatingImage] = useState<CapturedImage | null>(null);
  const [showSyncModal, setShowSyncModal] = useState(false);

  // Speech manager ref
  const speechManagerRef = useRef<BrowserSpeechManager | null>(null);

  useEffect(() => {
    speechManagerRef.current = new BrowserSpeechManager();
  }, []);

  // Timer loop when recording
  useEffect(() => {
    let interval: any = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => {
          const next = prev + 1;
          // Periodically save duration
          if (next % 10 === 0) {
            updateActiveMeeting((m) => ({ ...m, durationSec: next }));
          }
          return next;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Sync state periodically
  useEffect(() => {
    const handleOnlineOffline = () => setSyncStats(getSyncStats());
    window.addEventListener("online", handleOnlineOffline);
    window.addEventListener("offline", handleOnlineOffline);
    return () => {
      window.removeEventListener("online", handleOnlineOffline);
      window.removeEventListener("offline", handleOnlineOffline);
    };
  }, []);

  // Handler to open XiaoGenBan from any entry in Workbench/Home
  const handleOpenXiaoGenBan = (
    tab: BadgeTab = "hearing",
    subFeature?: string
  ) => {
    setActiveBadgeTab(tab);
    if (
      subFeature === "eink_avatar" ||
      subFeature === "device_info" ||
      subFeature === "video_tasks" ||
      subFeature === "report_template"
    ) {
      setActiveConfigSubTab(subFeature);
    }
    setIsInXiaoGenBan(true);
  };

  const handleToggleRecording = () => {
    if (!isRecording) {
      // Start recording
      setIsRecording(true);
      if (speechManagerRef.current?.isSupported()) {
        speechManagerRef.current.start((text, isFinal) => {
          if (isFinal && text.trim()) {
            const mins = Math.floor(recordingSeconds / 60);
            const secs = recordingSeconds % 60;
            const timeStr = `${mins.toString().padStart(2, "0")}:${secs
              .toString()
              .padStart(2, "0")}`;

            const newSeg: TranscriptSegment = {
              id: "seg-asr-" + Date.now(),
              speakerId: meeting.speakers[0]?.id || "spk-wangqi",
              speakerName: meeting.speakers[0]?.name || "发言人",
              timeSec: recordingSeconds,
              timestamp: timeStr,
              rawText: text,
              formattedText: text,
              tag: "观点",
              importance: "medium",
            };

            const updatedTranscripts = [...meeting.transcripts, newSeg];
            handleUpdateTranscripts(updatedTranscripts);
          }
        });
      }
    } else {
      // Stop recording
      setIsRecording(false);
      speechManagerRef.current?.stop();
      updateActiveMeeting((m) => ({
        ...m,
        durationSec: recordingSeconds,
        status: "completed",
      }));
    }
  };

  const handleQuickSnapshot = async (): Promise<CapturedImage | null> => {
    try {
      const dataUrl = await captureBadgeSnapshot();
      if (!dataUrl) return null;

      const mins = Math.floor(recordingSeconds / 60);
      const secs = recordingSeconds % 60;
      const timeStr = `${mins.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;

      const newImage: CapturedImage = {
        id: "img-" + Date.now(),
        timeSec: recordingSeconds,
        timestamp: timeStr,
        dataUrl,
        title: "现场快照 " + timeStr,
        tags: ["现场抓拍", "自动打点"],
        ocrText: "正在分析白板/画面内容...",
        description: "工牌摄像头捕获画面",
      };

      // OCR & Vision analyze
      try {
        const response = await fetch("/api/ai/analyze-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: dataUrl }),
        });
        const result = await response.json();
        if (result.success && result.analysis) {
          newImage.title = result.analysis.title || newImage.title;
          newImage.ocrText = result.analysis.ocrText;
          newImage.description = result.analysis.description;
          newImage.tags = result.analysis.tags || newImage.tags;
        }
      } catch (err) {
        console.warn("AI OCR fallback:", err);
      }

      const updatedImages = [newImage, ...meeting.images];
      const updatedMeeting = updateActiveMeeting((m) => ({
        ...m,
        images: updatedImages,
      }));
      setMeeting(updatedMeeting);
      setMeetingsList(getStoredMeetings());
      return newImage;
    } catch (err) {
      console.error("Capture snapshot failed:", err);
      return null;
    }
  };

  const handleUpdateTranscripts = (transcripts: TranscriptSegment[]) => {
    const updated = updateActiveMeeting((m) => ({ ...m, transcripts }));
    setMeeting(updated);
    setMeetingsList(getStoredMeetings());
  };

  const handleUpdateSummary = (summary: MeetingSummary) => {
    const updated = updateActiveMeeting((m) => ({ ...m, summary }));
    setMeeting(updated);
    setMeetingsList(getStoredMeetings());
  };

  const handleUpdateVideoPrompts = (videoPrompts: VideoPromptConfig[]) => {
    const updated = updateActiveMeeting((m) => ({ ...m, videoPrompts }));
    setMeeting(updated);
    setMeetingsList(getStoredMeetings());
  };

  const handleUpdateReportMarkdown = (markdown: string) => {
    const updated = updateActiveMeeting((m) => ({
      ...m,
      customReportMarkdown: markdown,
    }));
    setMeeting(updated);
    setMeetingsList(getStoredMeetings());
  };

  const handleUpdateMeetingGeneric = (updater: (prev: MeetingRecord) => MeetingRecord) => {
    const updated = updateActiveMeeting(updater);
    setMeeting(updated);
    setMeetingsList(getStoredMeetings());
  };

  const handleSaveAnnotatedImage = (annotatedImage: CapturedImage) => {
    const existingIndex = meeting.images.findIndex((i) => i.id === annotatedImage.id);
    let updatedImages = [...meeting.images];
    if (existingIndex >= 0) {
      updatedImages[existingIndex] = annotatedImage;
    } else {
      updatedImages = [annotatedImage, ...updatedImages];
    }
    const updated = updateActiveMeeting((m) => ({ ...m, images: updatedImages }));
    setMeeting(updated);
    setMeetingsList(getStoredMeetings());
    setAnnotatingImage(null);
  };

  const handlePushToBadge = async (card: EinkCardData, dataUrl: string) => {
    setDevice((prev) => ({
      ...prev,
      einkScreen: {
        ...prev.einkScreen,
        isRefreshing: true,
      },
    }));

    try {
      const response = await fetch("/api/device/push-eink", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardData: card,
          imageDataUrl: dataUrl,
        }),
      });
      const result = await response.json();

      setDevice((prev) => {
        const next = {
          ...prev,
          einkScreen: {
            ...prev.einkScreen,
            currentImage: dataUrl,
            currentLayoutTitle: card.title,
            lastPushedAt: new Date().toLocaleTimeString("zh-CN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            isRefreshing: false,
          },
        };
        saveDeviceState(next);
        return next;
      });

      updateActiveMeeting((m) => ({ ...m, pushedEinkData: card }));
      setMeeting(getActiveMeeting());
    } catch (err) {
      console.error("Push to badge failed:", err);
      setDevice((prev) => ({
        ...prev,
        einkScreen: { ...prev.einkScreen, isRefreshing: false },
      }));
    }
  };

  const handleSaveEinkCard = (card: EinkCardData) => {
    const existing = einkCards.findIndex((c) => c.id === card.id);
    let nextCards = [...einkCards];
    if (existing >= 0) {
      nextCards[existing] = card;
    } else {
      nextCards = [card, ...nextCards];
    }
    setEinkCards(nextCards);
    saveEinkCards(nextCards);
  };

  const handleSelectMeeting = (meetingId: string) => {
    const stored = getStoredMeetings();
    const target = stored.find((m) => m.id === meetingId);
    if (target) {
      setMeeting(target);
      setRecordingSeconds(target.durationSec || 0);
      setIsRecording(target.status === "recording");
      localStorage.setItem("smartbadge_active_meeting_id_v3", target.id);
    }
  };

  const handleCreateMeeting = (title?: string) => {
    const newM = createNewMeeting(title || "新会议纪要 " + new Date().toLocaleDateString("zh-CN"));
    setMeeting(newM);
    setMeetingsList(getStoredMeetings());
    setRecordingSeconds(0);
    setIsRecording(false);
  };

  const handleDeleteMeeting = (meetingId: string) => {
    const nextMeetings = deleteMeeting(meetingId);
    setMeetingsList(nextMeetings);
    if (meeting.id === meetingId) {
      setMeeting(nextMeetings[0] || createNewMeeting());
    }
  };

  const handleForceSync = async () => {
    const stats = getSyncStats();
    setSyncStats(stats);
  };

  const handleRestoreBackup = (backupMeetings: MeetingRecord[]) => {
    saveStoredMeetings(backupMeetings);
    setMeetingsList(backupMeetings);
    if (backupMeetings.length > 0) {
      setMeeting(backupMeetings[0]);
    }
  };

  // Title name for corporate shell
  const getMainTabTitle = () => {
    switch (currentMainTab) {
      case "home":
        return "首页";
      case "workbench":
        return "工作台";
      case "scenarios":
        return "智能场景";
      case "mine":
        return "我的";
      default:
        return "工作台";
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-slate-100 via-blue-50/40 to-slate-200 p-0 sm:p-4 md:p-6 font-sans antialiased text-slate-900">
      {/* Mobile App Container (390x844 iPhone Standard Frame) */}
      <div className="w-full max-w-[430px] h-[100dvh] sm:h-[844px] bg-white sm:rounded-[40px] shadow-[0_20px_60px_-15px_rgba(37,99,235,0.15)] border border-slate-200 overflow-hidden flex flex-col relative">
        {/* Top iOS / Android Style Status Bar */}
        <div className="h-8 bg-white flex items-center justify-between px-5 shrink-0 z-30 select-none text-[11px] text-slate-800 font-semibold border-b border-slate-100">
          <span>20:51</span>
          <div className="flex items-center space-x-1 font-mono text-[10px] text-slate-700">
            <span className="text-slate-400">2.60 KB/s</span>
            <span className="text-blue-600 font-bold ml-1">5G</span>
            <span className="bg-slate-200 px-1 rounded text-[9px] font-bold">51</span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: 小跟班 (XiaoGenBan) 智能工牌详情应用界面 */}
        {/* ========================================================================= */}
        {isInXiaoGenBan ? (
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {/* Top Navigation Bar: Back to Workbench `< 工作台` + XiaoGenBan Branding */}
            <div className="h-11 bg-white px-3 border-b border-slate-200 flex items-center justify-between z-20 shrink-0 select-none">
              <button
                onClick={() => setIsInXiaoGenBan(false)}
                className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 font-semibold text-xs py-1 px-1.5 rounded-lg active:bg-blue-50 transition"
              >
                <ChevronLeft className="w-5 h-5 -ml-1" />
                <span>返回工作台</span>
              </button>

              <div className="flex items-center space-x-1.5">
                <div className="w-5 h-5 rounded-md bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-2xs">
                  <Sparkles className="w-3 h-3" />
                </div>
                <span className="font-bold text-xs text-slate-900">小跟班 · 移动助手</span>
              </div>

              <button
                onClick={() => setShowSyncModal(true)}
                className="p-1.5 text-blue-600 hover:text-blue-700 rounded-lg active:bg-blue-50 transition"
                title="云端备份"
              >
                <HardDrive className="w-4 h-4" />
              </button>
            </div>

            {/* Main XiaoGenBan View Area */}
            <main className="flex-1 overflow-hidden relative flex flex-col">
              {/* TAB 1: 随听 */}
              {activeBadgeTab === "hearing" && (
                <HearingUnifiedView
                  meetings={meetingsList}
                  activeMeeting={meeting}
                  device={device}
                  isRecording={isRecording}
                  recordingSeconds={recordingSeconds}
                  onSelectMeeting={handleSelectMeeting}
                  onCreateMeeting={handleCreateMeeting}
                  onDeleteMeeting={handleDeleteMeeting}
                  onToggleRecording={handleToggleRecording}
                  onUpdateMeeting={handleUpdateMeetingGeneric}
                  onTakeSnapshot={handleQuickSnapshot}
                  onOpenAnnotateImage={(img) => setAnnotatingImage(img)}
                  onPushToBadge={handlePushToBadge}
                  onOpenSyncModal={() => setShowSyncModal(true)}
                />
              )}

              {/* TAB 2: 随看 */}
              {activeBadgeTab === "glance" && (
                <VideoGlanceView
                  device={device}
                  onOpenSyncModal={() => setShowSyncModal(true)}
                />
              )}

              {/* TAB 3: 配置 */}
              {activeBadgeTab === "config" && (
                <ConfigSettingsView
                  device={device}
                  initialSubTab={activeConfigSubTab}
                  onUpdateDevice={(updater) => {
                    setDevice((prev) => {
                      const next = updater(prev);
                      saveDeviceState(next);
                      return next;
                    });
                  }}
                  onPushToBadge={handlePushToBadge}
                  onOpenSyncModal={() => setShowSyncModal(true)}
                />
              )}
            </main>

            {/* XiaoGenBan Bottom Sub-Navigation (随听 / 随看 / 配置) */}
            <nav className="bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-1.5 flex items-center justify-around z-30 shadow-sm shrink-0">
              <button
                id="nav-tab-hearing"
                onClick={() => setActiveBadgeTab("hearing")}
                className={`flex flex-col items-center justify-center py-1 px-5 rounded-xl transition ${
                  activeBadgeTab === "hearing"
                    ? "text-blue-600 bg-blue-50/90 font-bold border border-blue-100"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Headphones className="w-4 h-4 mb-0.5" />
                <span className="text-[10px]">随听</span>
              </button>

              <button
                id="nav-tab-glance"
                onClick={() => setActiveBadgeTab("glance")}
                className={`flex flex-col items-center justify-center py-1 px-5 rounded-xl transition ${
                  activeBadgeTab === "glance"
                    ? "text-blue-600 bg-blue-50/90 font-bold border border-blue-100"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Eye className="w-4 h-4 mb-0.5" />
                <span className="text-[10px]">随看</span>
              </button>

              <button
                id="nav-tab-config"
                onClick={() => setActiveBadgeTab("config")}
                className={`flex flex-col items-center justify-center py-1 px-5 rounded-xl transition ${
                  activeBadgeTab === "config"
                    ? "text-blue-600 bg-blue-50/90 font-bold border border-blue-100"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Settings className="w-4 h-4 mb-0.5" />
                <span className="text-[10px]">配置</span>
              </button>
            </nav>
          </div>
        ) : (
          /* ========================================================================= */
          /* VIEW 2: 企业工作台主壳 (Corporate App Shell with 4 Bottom Tabs) */
          /* ========================================================================= */
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {/* Top Corporate Navigation Header */}
            <div className="h-11 bg-white px-4 border-b border-slate-100 flex items-center justify-between z-20 shrink-0 select-none">
              <button
                onClick={() => setCurrentMainTab("workbench")}
                className="p-1 -ml-1 text-slate-800 hover:text-slate-900 transition"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <h1 className="text-base font-bold text-slate-900 tracking-tight">
                {getMainTabTitle()}
              </h1>

              <div className="w-6" />
            </div>

            {/* Main Tab Content */}
            <main className="flex-1 overflow-hidden relative flex flex-col">
              {/* TAB 1: 首页 (Home Dashboard with Key Metrics) */}
              {currentMainTab === "home" && (
                <HomeDashboardView
                  device={device}
                  meetings={meetingsList}
                  onOpenXiaoGenBan={handleOpenXiaoGenBan}
                />
              )}

              {/* TAB 2: 工作台 (Workbench with XiaoGenBan App Section) */}
              {currentMainTab === "workbench" && (
                <WorkbenchView
                  device={device}
                  onOpenXiaoGenBan={handleOpenXiaoGenBan}
                />
              )}

              {/* TAB 3: 智能场景 */}
              {currentMainTab === "scenarios" && (
                <SmartScenariosView
                  device={device}
                  onOpenXiaoGenBan={handleOpenXiaoGenBan}
                />
              )}

              {/* TAB 4: 我的 */}
              {currentMainTab === "mine" && (
                <MineProfileView
                  device={device}
                  onOpenXiaoGenBan={handleOpenXiaoGenBan}
                  onOpenSyncModal={() => setShowSyncModal(true)}
                />
              )}
            </main>

            {/* Corporate Shell Bottom Navigation Bar (4 Menus: 首页 / 工作台 / 智能场景 / 我的) */}
            <nav className="bg-white border-t border-slate-200 px-3 py-2 flex items-center justify-around z-30 shadow-md shrink-0 select-none">
              {/* 1. 首页 */}
              <button
                onClick={() => setCurrentMainTab("home")}
                className={`flex flex-col items-center justify-center py-0.5 px-3 transition ${
                  currentMainTab === "home"
                    ? "text-blue-600 font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Home className="w-5 h-5 mb-0.5" />
                <span className="text-[10px]">首页</span>
              </button>

              {/* 2. 工作台 */}
              <button
                onClick={() => setCurrentMainTab("workbench")}
                className={`flex flex-col items-center justify-center py-0.5 px-3 transition ${
                  currentMainTab === "workbench"
                    ? "text-blue-600 font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <LayoutGrid className="w-5 h-5 mb-0.5" />
                <span className="text-[10px]">工作台</span>
              </button>

              {/* 3. 智能场景 */}
              <button
                onClick={() => setCurrentMainTab("scenarios")}
                className={`flex flex-col items-center justify-center py-0.5 px-3 transition ${
                  currentMainTab === "scenarios"
                    ? "text-blue-600 font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Cpu className="w-5 h-5 mb-0.5" />
                <span className="text-[10px]">智能场景</span>
              </button>

              {/* 4. 我的 */}
              <button
                onClick={() => setCurrentMainTab("mine")}
                className={`flex flex-col items-center justify-center py-0.5 px-3 transition ${
                  currentMainTab === "mine"
                    ? "text-blue-600 font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <User className="w-5 h-5 mb-0.5" />
                <span className="text-[10px]">我的</span>
              </button>
            </nav>
          </div>
        )}

        {/* Floating Quick Action Gear in bottom right (Screenshot Reference) */}
        {!isInXiaoGenBan && (
          <button
            onClick={() => handleOpenXiaoGenBan("config")}
            className="absolute bottom-16 right-3 w-8 h-8 rounded-full bg-slate-500/80 backdrop-blur-xs text-white flex items-center justify-center shadow-lg hover:bg-blue-600 transition z-40"
            title="快捷配置"
          >
            <Settings className="w-4 h-4" />
          </button>
        )}

        {/* Image Annotation Modal */}
        {annotatingImage && (
          <ImageAnnotatorModal
            image={annotatingImage}
            onSave={handleSaveAnnotatedImage}
            onClose={() => setAnnotatingImage(null)}
          />
        )}

        {/* Cloud Sync Status Modal */}
        {showSyncModal && (
          <CloudSyncStatusModal
            syncStats={syncStats}
            meetings={meetingsList}
            onClose={() => setShowSyncModal(false)}
            onForceSync={handleForceSync}
            onRestoreBackup={handleRestoreBackup}
          />
        )}
      </div>
    </div>
  );
}
