import React from "react";
import {
  ChevronRight,
  UserCheck,
  CalendarCheck,
  PenTool,
  UserCog,
  Monitor,
  MapPin,
  BarChart3,
  Sliders,
  Users,
  Clock,
  CalendarDays,
  Sparkles,
  Calendar,
  FileText,
  Presentation,
  Tv,
  MessageSquare,
  Headphones,
  Eye,
  Settings,
  Layers,
  Smartphone,
  ShieldCheck,
  Activity,
  ArrowRight,
  Mic,
  Video,
} from "lucide-react";
import { SmartBadgeDevice } from "../types";

interface WorkbenchViewProps {
  device: SmartBadgeDevice;
  onOpenXiaoGenBan: (initialTab?: "hearing" | "glance" | "config", subFeature?: string) => void;
}

export const WorkbenchView: React.FC<WorkbenchViewProps> = ({
  device,
  onOpenXiaoGenBan,
}) => {
  return (
    <div className="flex-1 flex flex-col h-full bg-slate-100 overflow-y-auto pb-20 select-none">
      {/* Cards Container */}
      <div className="p-3.5 space-y-3.5">
        {/* ========================================================================= */}
        {/* CARD 0: ⭐ 小跟班 (智能工牌移动应用栏) - 放在醒目位置与企业应用并列 */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-blue-100 ring-1 ring-blue-500/10 space-y-3.5 relative overflow-hidden">
          {/* Subtle tech background banner glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-100/60 to-transparent rounded-bl-full pointer-events-none" />

          {/* Section Header */}
          <div
            onClick={() => onOpenXiaoGenBan("hearing")}
            className="flex items-center justify-between cursor-pointer group"
          >
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-2xs">
                <Sparkles className="w-3 h-3" />
              </div>
              <h2 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition flex items-center space-x-1.5">
                <span>小跟班 (智能工牌)</span>
                <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.2 rounded-full font-medium border border-blue-200">
                  {device.name} · 在线
                </span>
              </h2>
            </div>
            <div className="flex items-center space-x-1 text-slate-400 group-hover:text-blue-600 transition text-xs font-medium">
              <span>进入工牌</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* 4 Core Functional Entries as requested */}
          <div className="grid grid-cols-4 gap-y-3.5 gap-x-2 pt-1">
            {/* 1. 随听录音 */}
            <button
              onClick={() => onOpenXiaoGenBan("hearing", "record")}
              className="flex flex-col items-center justify-center space-y-1.5 group p-1 transition"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition active:scale-95">
                <Headphones className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium group-hover:text-blue-600 truncate">
                随听录音
              </span>
            </button>

            {/* 2. 随看视频 */}
            <button
              onClick={() => onOpenXiaoGenBan("glance", "video")}
              className="flex flex-col items-center justify-center space-y-1.5 group p-1 transition"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition active:scale-95">
                <Video className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium group-hover:text-blue-600 truncate">
                随看视频
              </span>
            </button>

            {/* 3. 屏显配置 */}
            <button
              onClick={() => onOpenXiaoGenBan("config", "eink_avatar")}
              className="flex flex-col items-center justify-center space-y-1.5 group p-1 transition"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-blue-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition active:scale-95">
                <Layers className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium group-hover:text-blue-600 truncate">
                屏显配置
              </span>
            </button>

            {/* 4. 设备配置 */}
            <button
              onClick={() => onOpenXiaoGenBan("config", "device_info")}
              className="flex flex-col items-center justify-center space-y-1.5 group p-1 transition"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-600 to-slate-800 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition active:scale-95">
                <Settings className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium group-hover:text-blue-600 truncate">
                设备配置
              </span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CARD 1: 访客管理 (Cyan/Turquoise Theme - Exact Match to User Screenshot 1) */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">访客管理</h2>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="grid grid-cols-4 gap-y-4 gap-x-2">
            {/* 访客预约 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-cyan-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <UserCheck className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">访客预约</span>
            </div>

            {/* 预约记录 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-cyan-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <CalendarCheck className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">预约记录</span>
            </div>

            {/* 来访登记 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-cyan-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <PenTool className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">来访登记</span>
            </div>

            {/* 访客设置 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-cyan-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <UserCog className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">访客设置</span>
            </div>

            {/* 访客机 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-cyan-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <Monitor className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">访客机</span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CARD 2: 考勤管理 (Purple/Violet Theme - Exact Match to User Screenshot 1) */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">考勤管理</h2>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="grid grid-cols-4 gap-y-4 gap-x-2">
            {/* 考勤打卡 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <MapPin className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">考勤打卡</span>
            </div>

            {/* 考勤统计 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <BarChart3 className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">考勤统计</span>
            </div>

            {/* 考勤设置 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <Sliders className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">考勤设置</span>
            </div>

            {/* 考勤人员范围 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">考勤人员范围</span>
            </div>

            {/* 考勤设备 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <Clock className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">考勤设备</span>
            </div>

            {/* 考勤排班通行 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <CalendarDays className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">考勤排班通行</span>
            </div>

            {/* AI 慧提效 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">AI 慧提效</span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CARD 3: 会议室管理 (Coral/Orange Theme - Exact Match to User Screenshot 1) */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">会议室管理</h2>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="grid grid-cols-4 gap-y-4 gap-x-2">
            {/* 会议预约 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-400 to-red-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <Calendar className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">会议预约</span>
            </div>

            {/* 我的会议 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-400 to-red-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <FileText className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">我的会议</span>
            </div>

            {/* 会议室管理 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-400 to-red-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <Presentation className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">会议室管理</span>
            </div>

            {/* 会议水牌 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-400 to-red-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <Tv className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">会议水牌</span>
            </div>

            {/* 个性问候 */}
            <div className="flex flex-col items-center justify-center space-y-1.5 cursor-pointer group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-400 to-red-500 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
                <MessageSquare className="w-6 h-6" />
              </div>
              <span className="text-xs text-slate-700 font-medium truncate">个性问候</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
