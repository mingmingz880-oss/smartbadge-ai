import React from "react";
import {
  ChevronRight,
  Smile,
  Server,
  AlertTriangle,
  Gem,
  Headphones,
  Eye,
  Layers,
  Sparkles,
  Smartphone,
  CheckCircle2,
  TrendingUp,
  Activity,
  ArrowRight,
} from "lucide-react";
import { SmartBadgeDevice, MeetingRecord } from "../types";

interface HomeDashboardViewProps {
  device: SmartBadgeDevice;
  meetings: MeetingRecord[];
  onOpenXiaoGenBan: (initialTab?: "hearing" | "glance" | "config") => void;
}

export const HomeDashboardView: React.FC<HomeDashboardViewProps> = ({
  device,
  meetings,
  onOpenXiaoGenBan,
}) => {
  return (
    <div className="flex-1 flex flex-col h-full bg-slate-100 overflow-y-auto pb-20 select-none">
      <div className="p-3.5 space-y-3.5">
        {/* ========================================================================= */}
        {/* CARD 1: 人员管理 (Exact Match to User Screenshot 2) */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
                <Smile className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">人员管理</h2>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div>
              <span className="text-xs text-slate-500 block mb-1">总人数</span>
              <span className="text-2xl font-extrabold text-slate-900 font-sans tracking-tight">
                669
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block mb-1">已录脸</span>
              <span className="text-2xl font-extrabold text-slate-900 font-sans tracking-tight">
                142
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block mb-1">未录脸</span>
              <span className="text-2xl font-extrabold text-slate-900 font-sans tracking-tight">
                527
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CARD 2: ⭐ 小跟班 · 智能工牌关键运行指标 (NEW KEY METRICS) */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-blue-200 ring-1 ring-blue-500/15 space-y-3 relative overflow-hidden">
          {/* Subtle tech background banner */}
          <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-blue-500/10 via-indigo-500/5 to-transparent rounded-bl-full pointer-events-none" />

          {/* Section Header */}
          <div
            onClick={() => onOpenXiaoGenBan("hearing")}
            className="flex items-center justify-between cursor-pointer group"
          >
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition">
                  小跟班 · 关键运行指标
                </h2>
                <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.2 rounded-full font-mono font-bold border border-blue-200">
                  实时联动
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-1 text-slate-400 group-hover:text-blue-600 transition text-xs font-medium">
              <span>进入小跟班</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* 4 Core Metrics Grid */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {/* Metric 1: 佩戴工牌数 */}
            <div
              onClick={() => onOpenXiaoGenBan("config")}
              className="p-3 bg-gradient-to-br from-blue-50/70 to-indigo-50/40 rounded-xl border border-blue-100 cursor-pointer hover:border-blue-300 transition"
            >
              <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                <div className="flex items-center space-x-1">
                  <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                  <span className="font-medium">佩戴工牌总数</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1 rounded">
                  83% 在线
                </span>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-black text-slate-900 font-sans tracking-tight">18</span>
                <span className="text-[11px] text-slate-500">
                  (在线 <b className="text-blue-600">15</b> / 离线 3)
                </span>
              </div>
            </div>

            {/* Metric 2: 今日随听纪要 */}
            <div
              onClick={() => onOpenXiaoGenBan("hearing")}
              className="p-3 bg-gradient-to-br from-sky-50/70 to-blue-50/40 rounded-xl border border-sky-100 cursor-pointer hover:border-sky-300 transition"
            >
              <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                <div className="flex items-center space-x-1">
                  <Headphones className="w-3.5 h-3.5 text-sky-600" />
                  <span className="font-medium">今日随听转写</span>
                </div>
                <span className="text-[10px] text-blue-700 font-mono font-bold bg-sky-100/80 px-1 rounded">
                  340 min
                </span>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-black text-slate-900 font-sans tracking-tight">
                  {meetings.length || 12}
                </span>
                <span className="text-[11px] text-slate-500">场会议 (决议 28条)</span>
              </div>
            </div>

            {/* Metric 3: 随看事件打点 */}
            <div
              onClick={() => onOpenXiaoGenBan("glance")}
              className="p-3 bg-gradient-to-br from-cyan-50/70 to-blue-50/40 rounded-xl border border-cyan-100 cursor-pointer hover:border-cyan-300 transition"
            >
              <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                <div className="flex items-center space-x-1">
                  <Eye className="w-3.5 h-3.5 text-cyan-600" />
                  <span className="font-medium">随看多模态打点</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-mono font-bold bg-emerald-50 px-1 rounded">
                  98.4% 识别度
                </span>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-black text-slate-900 font-sans tracking-tight">6</span>
                <span className="text-[11px] text-slate-500">次智能事件锚点</span>
              </div>
            </div>

            {/* Metric 4: 墨水屏刷新 */}
            <div
              onClick={() => onOpenXiaoGenBan("config")}
              className="p-3 bg-gradient-to-br from-indigo-50/70 to-purple-50/40 rounded-xl border border-indigo-100 cursor-pointer hover:border-indigo-300 transition"
            >
              <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                <div className="flex items-center space-x-1">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="font-medium">墨水屏下发次数</span>
                </div>
                <span className="text-[10px] text-indigo-600 font-mono font-bold bg-indigo-50 px-1 rounded">
                  0.28s 局刷
                </span>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-black text-slate-900 font-sans tracking-tight">42</span>
                <span className="text-[11px] text-slate-500">次决议/名片推送</span>
              </div>
            </div>
          </div>

          {/* Quick Action Footer */}
          <div className="pt-0.5">
            <button
              onClick={() => onOpenXiaoGenBan("hearing")}
              className="w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 shadow-sm shadow-blue-500/20 transition active:scale-98"
            >
              <span>进入小跟班工作台</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CARD 3: 设备管理 (Exact Match to User Screenshot 2 with Donut Chart) */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
                <Server className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">设备管理</h2>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          {/* Summary Counts */}
          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div>
              <span className="text-xs text-slate-500 block mb-1">设备总数</span>
              <span className="text-2xl font-extrabold text-slate-900 font-sans">74</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block mb-1">在线</span>
              <span className="text-2xl font-extrabold text-slate-900 font-sans">3</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block mb-1">离线</span>
              <div className="flex items-center justify-center space-x-1">
                <span className="text-2xl font-extrabold text-orange-600 font-sans">71</span>
                <span className="text-[10px] bg-orange-50 text-orange-600 border border-orange-200 px-1 py-0.2 rounded font-medium flex items-center space-x-0.5">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  <span>影响使用</span>
                </span>
              </div>
            </div>
          </div>

          {/* Device Type Distribution with Donut Chart Simulation */}
          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 mb-2">设备类型分布</h3>

            <div className="flex items-center justify-between">
              {/* Legend List */}
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
                  <span>门禁机 41</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-sm bg-sky-400" />
                  <span>门锁 1</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-sm bg-amber-400" />
                  <span>考勤机 20</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-sm bg-purple-500" />
                  <span>核验机 1</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-sm bg-pink-500" />
                  <span>其他 11</span>
                </div>
              </div>

              {/* Donut Chart Visual SVG (Screenshot Accurate) */}
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  {/* Total 74: 41 (55.4%), 20 (27%), 11 (14.8%), 1 (1.4%), 1 (1.4%) */}
                  {/* Segment 1: 门禁机 41 (Blue) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="36"
                    fill="transparent"
                    stroke="#2563EB"
                    strokeWidth="16"
                    strokeDasharray="125 101"
                    strokeDashoffset="0"
                  />
                  {/* Segment 2: 考勤机 20 (Amber) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="36"
                    fill="transparent"
                    stroke="#F59E0B"
                    strokeWidth="16"
                    strokeDasharray="61 165"
                    strokeDashoffset="-125"
                  />
                  {/* Segment 3: 其他 11 (Pink) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="36"
                    fill="transparent"
                    stroke="#EC4899"
                    strokeWidth="16"
                    strokeDasharray="33 193"
                    strokeDashoffset="-186"
                  />
                  {/* Segment 4: 核验机 & 门锁 (Purple / Sky) */}
                  <circle
                    cx="50"
                    cy="50"
                    r="36"
                    fill="transparent"
                    stroke="#A855F7"
                    strokeWidth="16"
                    strokeDasharray="7 219"
                    strokeDashoffset="-219"
                  />
                </svg>

                {/* Center text overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
                  <span className="text-[10px] text-slate-500">智能设备</span>
                  <span className="text-lg font-black text-slate-900 leading-none mt-0.5">74</span>
                </div>

                {/* Highlight active label tag */}
                <div className="absolute bottom-6 left-0 bg-slate-900/80 backdrop-blur-xs text-white text-[9px] px-1.5 py-0.5 rounded shadow-sm">
                  门禁机 41
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* CARD 4: 数据权益 (Exact Match to User Screenshot 2 with Bar Chart) */}
        {/* ========================================================================= */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
                <Gem className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">数据权益</h2>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>

          <div>
            <span className="text-xs text-slate-500 block mb-1">数据存储总量</span>
            <span className="text-2xl font-extrabold text-slate-900 font-sans tracking-tight">
              364015
            </span>
          </div>

          {/* Bar Chart Simulation */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span>月度数据存储用量统计</span>
            </div>

            <div className="text-[10px] text-slate-400">单位（条）</div>

            <div className="relative pt-6 pb-2">
              {/* Y Axis Grid lines */}
              <div className="border-b border-dashed border-slate-200 flex items-center justify-between pb-1">
                <span className="text-[10px] text-slate-400 font-mono">350,000</span>
                <span className="text-xs font-mono font-bold text-blue-600">31.49万</span>
              </div>
              <div className="border-b border-dashed border-slate-200 py-1">
                <span className="text-[10px] text-slate-400 font-mono">300,000</span>
              </div>

              {/* Bar */}
              <div className="h-16 flex items-end justify-end pr-10 pt-2">
                <div className="w-8 h-12 bg-blue-600 rounded-t-md shadow-xs" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
