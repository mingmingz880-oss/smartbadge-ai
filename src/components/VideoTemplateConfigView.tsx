import React, { useState } from "react";
import {
  Video,
  Camera,
  Sparkles,
  Sliders,
  Plus,
  Trash2,
  Check,
  Eye,
  Activity,
  Layers,
  Zap,
  PlayCircle,
  HelpCircle,
  FileCheck,
} from "lucide-react";
import { VideoPromptConfig, CapturedImage } from "../types";

interface VideoTemplateConfigViewProps {
  prompts: VideoPromptConfig[];
  capturedImages: CapturedImage[];
  onUpdatePrompts: (prompts: VideoPromptConfig[]) => void;
  onTriggerTestCapture: (promptName: string) => void;
  onOpenAnnotator: (image: CapturedImage) => void;
}

export const VideoTemplateConfigView: React.FC<VideoTemplateConfigViewProps> = ({
  prompts,
  capturedImages,
  onUpdatePrompts,
  onTriggerTestCapture,
  onOpenAnnotator,
}) => {
  const [editingPromptId, setEditingPromptId] = useState<string | null>(null);
  const [newPromptName, setNewPromptName] = useState("");
  const [newPromptText, setNewPromptText] = useState("");
  const [newCategory, setNewCategory] = useState<"whiteboard" | "slide" | "speaker" | "gesture" | "custom">("whiteboard");
  const [newInterval, setNewInterval] = useState(60);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleTogglePrompt = (id: string) => {
    const updated = prompts.map((p) =>
      p.id === id ? { ...p, isEnabled: !p.isEnabled } : p
    );
    onUpdatePrompts(updated);
  };

  const handleDeletePrompt = (id: string) => {
    const updated = prompts.filter((p) => p.id !== id);
    onUpdatePrompts(updated);
  };

  const handleAddCustomPrompt = () => {
    if (!newPromptName.trim() || !newPromptText.trim()) return;
    const newConfig: VideoPromptConfig = {
      id: "vp-" + Date.now(),
      name: newPromptName.trim(),
      category: newCategory,
      promptText: newPromptText.trim(),
      triggerMode: "interval",
      intervalSeconds: newInterval,
      motionSensitivity: "medium",
      isEnabled: true,
      aiRuleDescription: `自定义视频抓拍规则：${newPromptText.trim()}`,
    };
    onUpdatePrompts([...prompts, newConfig]);
    setNewPromptName("");
    setNewPromptText("");
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col h-full bg-white text-slate-800">
      {/* Top Bar */}
      <div className="bg-slate-50 border-b border-slate-200 p-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Video className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">视频与摄像头模板提示词</h2>
        </div>

        <button
          id="btn-add-video-prompt"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white text-xs px-2.5 py-1 rounded-lg font-medium transition shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>添加提示词</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {/* Live Camera Rule Banner */}
        <div className="bg-blue-50/80 p-3.5 rounded-xl border border-blue-200/90 space-y-1.5 shadow-2xs">
          <div className="flex items-center space-x-2 text-xs font-bold text-blue-800">
            <Zap className="w-3.5 h-3.5 text-blue-600" />
            <span>小跟班 AI 视觉触发引擎已就绪</span>
          </div>
          <p className="text-[11px] text-blue-900/80 leading-relaxed">
            小跟班摄像头将根据以下提示词配置，在会议进行中自动执行白板笔迹检测、PPT翻页捕获与决议手势截屏，并自动对齐语音 ASR 时间戳。
          </p>
        </div>

        {/* Add New Custom Prompt Form */}
        {showAddForm && (
          <div className="bg-white p-4 rounded-xl border-2 border-blue-500 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-700">新建视频抓拍提示词规则</span>
              <button
                onClick={() => setShowAddForm(false)}
                className="text-xs text-slate-400 hover:text-slate-700"
              >
                取消
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <label className="text-slate-600 font-medium block mb-1">规则名称</label>
                <input
                  type="text"
                  value={newPromptName}
                  onChange={(e) => setNewPromptName(e.target.value)}
                  placeholder="例如：参会人黑板板书抓拍"
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-200 focus:bg-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-slate-600 font-medium block mb-1">视觉 AI 提示词 (Prompt)</label>
                <textarea
                  value={newPromptText}
                  onChange={(e) => setNewPromptText(e.target.value)}
                  placeholder="详细描述何种场景需要拍照抓拍（如：当发言人在画架构连线图时...）"
                  rows={2}
                  className="w-full bg-slate-50 text-slate-900 p-2 rounded-lg border border-slate-200 focus:bg-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center space-x-3">
                <div className="flex-1">
                  <label className="text-slate-600 font-medium block mb-1">分类</label>
                  <select
                    value={newCategory}
                    onChange={(e: any) => setNewCategory(e.target.value)}
                    className="w-full bg-slate-50 text-slate-800 p-1.5 rounded-lg border border-slate-200 text-xs"
                  >
                    <option value="whiteboard">白板讨论 (Whiteboard)</option>
                    <option value="slide">幻灯片 (Slide)</option>
                    <option value="gesture">手势/表决 (Gesture)</option>
                    <option value="speaker">发言人特写 (Speaker)</option>
                    <option value="custom">自定义样品 (Custom)</option>
                  </select>
                </div>

                <div className="w-28">
                  <label className="text-slate-600 font-medium block mb-1">检测间隔</label>
                  <select
                    value={newInterval}
                    onChange={(e) => setNewInterval(Number(e.target.value))}
                    className="w-full bg-slate-50 text-slate-800 p-1.5 rounded-lg border border-slate-200 text-xs"
                  >
                    <option value={30}>每 30 秒</option>
                    <option value={60}>每 60 秒</option>
                    <option value={120}>每 2 分钟</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleAddCustomPrompt}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium mt-2 shadow-xs"
              >
                确认创建规则
              </button>
            </div>
          </div>
        )}

        {/* Video Prompt List */}
        <div className="space-y-3">
          <span className="text-xs font-bold text-slate-800">当前激活的提示词列表</span>
          {prompts.map((p) => (
            <div
              key={p.id}
              id={`video-prompt-${p.id}`}
              className={`p-3.5 rounded-xl border transition space-y-2.5 ${
                p.isEnabled
                  ? "bg-white border-slate-200 shadow-xs"
                  : "bg-slate-50/60 border-slate-200 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={p.isEnabled}
                    onChange={() => handleTogglePrompt(p.id)}
                    className="w-4 h-4 text-blue-600 rounded bg-white border-slate-300 focus:ring-0 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-slate-900">{p.name}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => onTriggerTestCapture(p.name)}
                    className="flex items-center space-x-1 text-[11px] bg-blue-50 hover:bg-blue-100 text-blue-700 px-2 py-0.5 rounded border border-blue-200 transition font-medium"
                    title="立即模拟触发抓拍"
                  >
                    <Camera className="w-3 h-3 text-blue-600" />
                    <span>测试抓拍</span>
                  </button>

                  <button
                    onClick={() => handleDeletePrompt(p.id)}
                    className="p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Prompt Text */}
              <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-200 leading-relaxed font-mono text-[11px]">
                {p.promptText}
              </p>

              {/* Metadata */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                <div className="flex items-center space-x-2">
                  <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] border border-slate-200">
                    触发模式: {p.triggerMode === "interval" ? `定时 ${p.intervalSeconds}s` : "AI 事件触发"}
                  </span>
                  <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] border border-slate-200">
                    灵敏度: {p.motionSensitivity}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Video Visual Snapshot Log */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              视频抓拍快照记录 ({capturedImages.length})
            </span>
          </div>

          {capturedImages.length === 0 ? (
            <div className="text-center py-6 bg-white rounded-xl border border-dashed border-slate-300 text-slate-400 text-xs">
              暂无抓拍记录，点击上方【测试抓拍】或顶部拍照按钮。
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {capturedImages.map((img) => (
                <div
                  key={img.id}
                  onClick={() => onOpenAnnotator(img)}
                  className="bg-white rounded-lg overflow-hidden border border-slate-200 hover:border-blue-500 transition cursor-pointer group shadow-2xs"
                >
                  <div className="relative aspect-video bg-slate-100">
                    <img
                      src={img.annotatedDataUrl || img.dataUrl}
                      alt={img.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 right-1 bg-slate-900/80 text-white text-[9px] px-1 rounded font-mono">
                      {img.timestamp}
                    </span>
                  </div>
                  <div className="p-2">
                    <p className="text-[11px] font-bold text-slate-800 truncate">{img.title}</p>
                    <p className="text-[9px] text-slate-500 truncate">{img.promptTriggerName || "小跟班抓拍"}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
