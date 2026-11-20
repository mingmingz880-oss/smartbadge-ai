import React, { useState } from "react";
import {
  Bluetooth,
  Wifi,
  Battery,
  Mic,
  MicOff,
  Camera,
  Layers,
  Cloud,
  CloudOff,
  RefreshCw,
  Play,
  Square,
  Sparkles,
} from "lucide-react";
import { SmartBadgeDevice, MeetingRecord, SyncStats } from "../types";

interface DeviceHeaderProps {
  device: SmartBadgeDevice;
  activeMeeting: MeetingRecord;
  syncStats: SyncStats;
  isRecording: boolean;
  recordingSeconds: number;
  onToggleRecording: () => void;
  onQuickSnapshot: () => void;
  onOpenSyncModal: () => void;
  onOpenEinkTab: () => void;
}

export const DeviceHeader: React.FC<DeviceHeaderProps> = ({
  device,
  activeMeeting,
  syncStats,
  isRecording,
  recordingSeconds,
  onToggleRecording,
  onQuickSnapshot,
  onOpenSyncModal,
  onOpenEinkTab,
}) => {
  const [isCapturing, setIsCapturing] = useState(false);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSnapshotClick = async () => {
    setIsCapturing(true);
    await onQuickSnapshot();
    setTimeout(() => setIsCapturing(false), 600);
  };

  return (
    <header className="bg-white text-slate-900 border-b border-slate-200 px-4 py-2.5 sticky top-0 z-30 shadow-sm">
      {/* Top Telemetry Strip */}
      <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
        {/* Device Status Badge */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
            {device.connectionType === "bluetooth" ? (
              <Bluetooth className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            ) : (
              <Wifi className="w-3.5 h-3.5 text-blue-600" />
            )}
            <span className="font-semibold text-slate-800 text-[11px]">{device.name}</span>
            <span className="text-[10px] text-emerald-600 font-mono font-medium">已连接</span>
          </div>

          <div className="flex items-center space-x-1 text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
            <Battery className="w-3 h-3 text-emerald-600" />
            <span className="font-mono text-[10px] font-semibold">{device.batteryLevel}%</span>
          </div>
        </div>

        {/* Sync & E-ink status */}
        <div className="flex items-center space-x-1.5">
          <button
            id="btn-sync-status"
            onClick={onOpenSyncModal}
            className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded text-[11px] border border-slate-200 transition text-slate-700"
            title="查看云端同步与离线存储"
          >
            {syncStats.isOnline ? (
              <Cloud className="w-3 h-3 text-blue-600" />
            ) : (
              <CloudOff className="w-3 h-3 text-amber-600" />
            )}
            <span className={syncStats.pendingChangesCount > 0 ? "text-amber-700 font-medium" : "text-slate-700"}>
              {syncStats.isOnline ? (syncStats.pendingChangesCount > 0 ? `待同步(${syncStats.pendingChangesCount})` : "已同步") : "离线缓存"}
            </span>
          </button>

          <button
            id="btn-eink-preview-mini"
            onClick={onOpenEinkTab}
            className="flex items-center space-x-1 bg-blue-50 hover:bg-blue-100 text-blue-700 px-2 py-1 rounded text-[11px] border border-blue-200 transition"
            title="查看墨水屏"
          >
            <Layers className="w-3 h-3 text-blue-600" />
            <span className="font-medium">墨水屏</span>
            {device.einkScreen.isRefreshing && (
              <RefreshCw className="w-2.5 h-2.5 animate-spin text-amber-600" />
            )}
          </button>
        </div>
      </div>

      {/* Main Action Bar */}
      <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
        {/* Left: Meeting Title & State */}
        <div className="flex-1 min-w-0 pr-3">
          <div className="flex items-center space-x-1.5">
            {isRecording && (
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
              </span>
            )}
            <h1 className="text-xs font-bold text-slate-900 truncate">
              {activeMeeting.title || "小跟班会议记录"}
            </h1>
          </div>
          <div className="flex items-center space-x-2 mt-0.5 text-[11px] text-slate-500">
            <span className="font-mono text-rose-600 font-semibold">
              {isRecording ? formatTimer(recordingSeconds) : formatTimer(activeMeeting.durationSec || 0)}
            </span>
            <span>·</span>
            <span>{activeMeeting.transcripts.length} 条发言</span>
            <span>·</span>
            <span>{activeMeeting.images.length} 张快照</span>
          </div>
        </div>

        {/* Right: Camera Snap & Record Toggle Button */}
        <div className="flex items-center space-x-2">
          {/* Badge Camera Snapshot button */}
          <button
            id="btn-quick-badge-snapshot"
            onClick={handleSnapshotClick}
            disabled={isCapturing}
            className={`p-2 rounded-lg border transition flex items-center justify-center ${
              isCapturing
                ? "bg-amber-500 border-amber-600 text-white scale-95"
                : "bg-white hover:bg-slate-100 border-slate-200 text-slate-700 shadow-xs"
            }`}
            title="小跟班摄像头拍照抓拍"
          >
            <Camera className={`w-4 h-4 ${isCapturing ? "animate-spin text-white" : "text-blue-600"}`} />
          </button>

          {/* Record Start/Stop Button */}
          <button
            id="btn-toggle-badge-recording"
            onClick={onToggleRecording}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium text-xs shadow-xs transition active:scale-95 ${
              isRecording
                ? "bg-rose-600 hover:bg-rose-700 text-white border border-rose-600"
                : "bg-blue-600 hover:bg-blue-700 text-white border border-blue-600 shadow-blue-500/20"
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>停止录音</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>开始录音</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
