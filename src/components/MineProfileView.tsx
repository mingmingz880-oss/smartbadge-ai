import React from "react";
import {
  User,
  Smartphone,
  ChevronRight,
  ShieldCheck,
  HardDrive,
  FileCheck,
  Settings,
  HelpCircle,
  LogOut,
  Sparkles,
  QrCode,
  Bell,
} from "lucide-react";
import { SmartBadgeDevice } from "../types";

interface MineProfileViewProps {
  device: SmartBadgeDevice;
  onOpenXiaoGenBan: (initialTab?: "hearing" | "glance" | "config") => void;
  onOpenSyncModal: () => void;
}

export const MineProfileView: React.FC<MineProfileViewProps> = ({
  device,
  onOpenXiaoGenBan,
  onOpenSyncModal,
}) => {
  return (
    <div className="flex-1 flex flex-col h-full bg-slate-100 overflow-y-auto pb-20 select-none">
      <div className="p-3.5 space-y-3.5">
        {/* User Card */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3">
          <div className="flex items-center space-x-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-sm">
              王奇
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-1.5">
                <h2 className="text-base font-bold text-slate-900 truncate">王奇</h2>
                <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.2 rounded font-semibold border border-blue-200">
                  研发负责人
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-mono">工号: ID #0428</p>
              <p className="text-xs text-slate-400">AI 智能硬件研发部 · 核心骨干</p>
            </div>
            <QrCode className="w-5 h-5 text-slate-400 cursor-pointer hover:text-slate-700" />
          </div>
        </div>

        {/* My Smart Badge Device Card */}
        <div
          onClick={() => onOpenXiaoGenBan("config")}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-4 shadow-sm border border-blue-500/20 cursor-pointer hover:shadow-md transition space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Smartphone className="w-5 h-5 text-blue-200" />
              <h3 className="font-bold text-sm">已绑定设备：{device.name}</h3>
            </div>
            <span className="text-[10px] bg-white/20 text-white px-2 py-0.5 rounded-full font-medium backdrop-blur-xs">
              BLE 5.3 在线
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/20 text-center">
            <div>
              <span className="text-[10px] text-blue-200 block">电池电量</span>
              <span className="text-sm font-bold font-mono">{device.batteryLevel}%</span>
            </div>
            <div>
              <span className="text-[10px] text-blue-200 block">信号强度</span>
              <span className="text-sm font-bold font-mono">{device.signalStrengthDbm} dBm</span>
            </div>
            <div>
              <span className="text-[10px] text-blue-200 block">存储剩余</span>
              <span className="text-sm font-bold font-mono">89%</span>
            </div>
          </div>
        </div>

        {/* Common Tools List */}
        <div className="bg-white rounded-2xl p-2 shadow-xs border border-slate-200/80 divide-y divide-slate-100 text-xs">
          <div
            onClick={onOpenSyncModal}
            className="p-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 rounded-xl transition"
          >
            <div className="flex items-center space-x-2.5 text-slate-800">
              <HardDrive className="w-4 h-4 text-blue-600" />
              <span className="font-semibold">云端数据备份与同步</span>
            </div>
            <div className="flex items-center space-x-1 text-slate-400">
              <span className="text-[11px] text-emerald-600 font-medium">已开启实时同步</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          <div
            onClick={() => onOpenXiaoGenBan("config")}
            className="p-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 rounded-xl transition"
          >
            <div className="flex items-center space-x-2.5 text-slate-800">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span className="font-semibold">小跟班硬件健康与校准</span>
            </div>
            <div className="flex items-center space-x-1 text-slate-400">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 rounded-xl transition">
            <div className="flex items-center space-x-2.5 text-slate-800">
              <Bell className="w-4 h-4 text-amber-500" />
              <span className="font-semibold">消息提醒与推送通知</span>
            </div>
            <div className="flex items-center space-x-1 text-slate-400">
              <span className="text-[11px]">重要会议与告警</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 rounded-xl transition">
            <div className="flex items-center space-x-2.5 text-slate-800">
              <HelpCircle className="w-4 h-4 text-slate-500" />
              <span className="font-semibold">使用指南与固件更新 (v2.4.1)</span>
            </div>
            <div className="flex items-center space-x-1 text-slate-400">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <div className="pt-2">
          <button className="w-full py-2.5 bg-slate-200/80 hover:bg-slate-300 text-slate-700 rounded-xl font-semibold text-xs flex items-center justify-center space-x-1.5 transition">
            <LogOut className="w-3.5 h-3.5" />
            <span>退出当前账号</span>
          </button>
        </div>
      </div>
    </div>
  );
};
