import React, { useState } from "react";
import {
  X,
  Cloud,
  CloudOff,
  HardDrive,
  RefreshCw,
  Download,
  Upload,
  CheckCircle2,
  ShieldCheck,
  Database,
  Lock,
} from "lucide-react";
import { SyncStats, MeetingRecord } from "../types";
import { clearSyncQueue } from "../utils/storage";

interface CloudSyncStatusModalProps {
  syncStats: SyncStats;
  meetings: MeetingRecord[];
  onClose: () => void;
  onForceSync: () => Promise<void>;
  onRestoreBackup: (meetings: MeetingRecord[]) => void;
}

export const CloudSyncStatusModal: React.FC<CloudSyncStatusModalProps> = ({
  syncStats,
  meetings,
  onClose,
  onForceSync,
  onRestoreBackup,
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [offlineSimulated, setOfflineSimulated] = useState(!syncStats.isOnline);

  const handleSyncNow = async () => {
    setIsSyncing(true);
    setSyncSuccess(false);
    await onForceSync();
    clearSyncQueue();
    setIsSyncing(false);
    setSyncSuccess(true);
    setTimeout(() => setSyncSuccess(false), 3000);
  };

  const handleExportBackup = () => {
    const dataStr = JSON.stringify(meetings, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `小跟班_数据备份_${new Date().toISOString().substring(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          onRestoreBackup(parsed);
          alert("数据备份已成功导入恢复！");
          onClose();
        }
      } catch (err) {
        alert("导入失败：文件格式不正确");
      }
    };
    reader.readAsText(file);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl space-y-4">
        {/* Header */}
        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <h3 className="text-xs font-bold text-slate-900">云端同步与离线存储中心</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 pt-0 space-y-4 text-xs">
          {/* Status Card */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Cloud className="w-4 h-4 text-blue-600" />
                <span className="font-bold text-slate-800">云端协同状态</span>
              </div>
              <span className="text-[11px] text-emerald-600 font-mono font-medium flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>AES-256 加密通道</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs">
                <span className="text-slate-500 block">待同步变更</span>
                <span className="text-slate-900 font-mono font-bold text-sm">
                  {syncStats.pendingChangesCount} 项
                </span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs">
                <span className="text-slate-500 block">本地离线占用</span>
                <span className="text-slate-900 font-mono font-bold text-sm">
                  {formatBytes(syncStats.storageUsageBytes)}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
              <span>上次云端对齐:</span>
              <span className="font-mono text-slate-700 font-medium">{syncStats.lastSyncTime}</span>
            </div>
          </div>

          {/* Sync Button */}
          <button
            id="btn-force-cloud-sync"
            onClick={handleSyncNow}
            disabled={isSyncing}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 shadow-xs transition active:scale-98"
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>正在与云端服务器对齐增量...</span>
              </>
            ) : syncSuccess ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                <span>云端与离线缓存已完全同步！</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>立即执行双向云端同步 (Sync Now)</span>
              </>
            )}
          </button>

          {/* Offline-First Security Info */}
          <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-200/80 text-[11px] text-slate-600 space-y-1.5">
            <div className="flex items-center space-x-1 text-blue-900 font-bold">
              <HardDrive className="w-3 h-3 text-blue-600" />
              <span>离线优先 (Offline-First) 机制</span>
            </div>
            <p className="leading-relaxed text-blue-950/80">
              在密闭会议室或无网络环境下，小跟班与手机端均自动切换为全本地存储，确保会议录音、图文快照零丢失。联网后毫秒级增量对齐。
            </p>
          </div>

          {/* Backup & Restore Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={handleExportBackup}
              className="flex items-center justify-center space-x-1 bg-white hover:bg-slate-50 text-slate-700 py-2 rounded-lg border border-slate-200 shadow-2xs transition text-[11px] font-medium"
            >
              <Download className="w-3 h-3 text-slate-500" />
              <span>导出 JSON 备份</span>
            </button>

            <label className="flex items-center justify-center space-x-1 bg-white hover:bg-slate-50 text-slate-700 py-2 rounded-lg border border-slate-200 shadow-2xs transition text-[11px] font-medium cursor-pointer">
              <Upload className="w-3 h-3 text-slate-500" />
              <span>恢复备份文件</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
