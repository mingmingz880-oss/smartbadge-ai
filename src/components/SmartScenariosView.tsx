import React from "react";
import {
  Sparkles,
  ChevronRight,
  ShieldAlert,
  Headphones,
  Eye,
  Layers,
  CheckCircle2,
  Building2,
  Users2,
  Briefcase,
  Zap,
} from "lucide-react";
import { SmartBadgeDevice } from "../types";

interface SmartScenariosViewProps {
  device: SmartBadgeDevice;
  onOpenXiaoGenBan: (initialTab?: "hearing" | "glance" | "config") => void;
}

export const SmartScenariosView: React.FC<SmartScenariosViewProps> = ({
  device,
  onOpenXiaoGenBan,
}) => {
  const scenarios = [
    {
      id: "meeting_summary",
      title: "重要会议无感转写与决议分发",
      desc: "佩戴小跟班开会，AI 自动降噪拾音并区分发言人，会议结束秒级生成标准纪要并推送墨水屏。",
      icon: Headphones,
      badge: "随听多模态",
      color: "from-blue-600 to-indigo-600",
      tab: "hearing" as const,
    },
    {
      id: "action_analysis",
      title: "第一人称视角工作实操与生活记录",
      desc: "第一人称视角抽帧分析，自动检测关键动作、物品交互与环境信息并智能打点分析。",
      icon: Eye,
      badge: "随看视觉打点",
      color: "from-cyan-600 to-blue-600",
      tab: "glance" as const,
    },
    {
      id: "eink_greeting",
      title: "客户来访智能迎宾与名片墨水屏联动",
      desc: "结合访客系统与 AI 肖像创作，实时下发客户定制欢迎词与三色商务木刻名片到墨水屏。",
      icon: Layers,
      badge: "墨水屏联动",
      color: "from-indigo-600 to-purple-600",
      tab: "config" as const,
    },
    {
      id: "voice_qa",
      title: "工作与生活日常 AI 随身语音助手",
      desc: "遇到疑问随时呼叫小跟班，Gemini 大模型结合知识库给出精准语音与文字解答。",
      icon: Zap,
      badge: "Gemini 智能体",
      color: "from-amber-500 to-orange-600",
      tab: "hearing" as const,
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-100 overflow-y-auto pb-20 select-none">
      <div className="p-3.5 space-y-3.5">
        {/* Banner */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white p-4 rounded-2xl shadow-sm space-y-1.5">
          <div className="flex items-center space-x-1.5 font-bold text-sm">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>智能场景中心 · 软硬一体赋能</span>
          </div>
          <p className="text-xs text-blue-100 leading-relaxed">
            小跟班智能工牌结合端侧视觉、麦克风阵列与墨水屏，已在会议记录、工作生活记录与智能展示中全面落地。
          </p>
        </div>

        {/* Scenarios List */}
        <div className="space-y-3">
          {scenarios.map((sc) => {
            const Icon = sc.icon;
            return (
              <div
                key={sc.id}
                onClick={() => onOpenXiaoGenBan(sc.tab)}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs hover:border-blue-300 transition cursor-pointer space-y-2.5 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${sc.color} text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition">
                        {sc.title}
                      </h3>
                      <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.2 rounded font-medium border border-blue-100">
                        {sc.badge}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition" />
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{sc.desc}</p>

                <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                  <span className="text-emerald-600 font-medium flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>已与当前小跟班设备配对绑定</span>
                  </span>
                  <span className="text-blue-600 font-bold group-hover:underline">
                    立即体验 →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
