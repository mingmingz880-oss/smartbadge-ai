import React, { useState } from "react";
import {
  Sparkles,
  FileText,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Edit3,
  Image as ImageIcon,
  Languages,
  Clock,
  Layers,
  ChevronRight,
  Download,
  Share2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { MeetingRecord, MeetingSummary, ActionItem, CapturedImage } from "../types";

interface MeetingMinutesViewProps {
  meeting: MeetingRecord;
  onUpdateSummary: (summary: MeetingSummary) => void;
  onOpenAnnotator: (image: CapturedImage) => void;
  onSwitchToReport: () => void;
}

export const MeetingMinutesView: React.FC<MeetingMinutesViewProps> = ({
  meeting,
  onUpdateSummary,
  onOpenAnnotator,
  onSwitchToReport,
}) => {
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [activeTab, setActiveTab] = useState<"summary" | "graphic_notes" | "actions">("summary");
  const [isTranslatingSummary, setIsTranslatingSummary] = useState(false);
  const [translatedSummary, setTranslatedSummary] = useState<{
    lang: string;
    text: string;
  } | null>(null);
  const [summaryLang, setSummaryLang] = useState("en");

  const [newActionTask, setNewActionTask] = useState("");
  const [newActionAssignee, setNewActionAssignee] = useState("");
  const [newActionDeadline, setNewActionDeadline] = useState("本周五");

  const handleGenerateAiSummary = async () => {
    setIsSummarizing(true);
    try {
      const res = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetingTitle: meeting.title,
          transcripts: meeting.transcripts,
          images: meeting.images,
          templateType: meeting.selectedTemplateId,
        }),
      });

      const data = await res.json();
      if (data.success && data.summary) {
        const fullSummary: MeetingSummary = {
          title: data.summary.title || meeting.title,
          executiveSummary: data.summary.executiveSummary || "",
          keyPoints: data.summary.keyPoints || [],
          actionItems: (data.summary.actionItems || []).map((item: any, i: number) => ({
            id: "act-ai-" + Date.now() + "-" + i,
            task: item.task || "任务",
            assignee: item.assignee || "待定",
            deadline: item.deadline || "待定",
            priority: item.priority || "medium",
            completed: false,
          })),
          decisions: data.summary.decisions || [],
          visualInsights: data.summary.visualInsights || [],
          generatedAt: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
        };

        onUpdateSummary(fullSummary);
      }
    } catch (err) {
      console.error("Failed to generate summary:", err);
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleTranslateSummary = async () => {
    if (!meeting.summary) return;
    setIsTranslatingSummary(true);

    try {
      const fullText = `【执行摘要】\n${meeting.summary.executiveSummary}\n\n【核心决议】\n${meeting.summary.decisions.join(
        "\n"
      )}\n\n【核心要点】\n${meeting.summary.keyPoints.join("\n")}`;

      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: fullText,
          targetLanguage: summaryLang,
        }),
      });

      const data = await res.json();
      if (data.success && data.translatedText) {
        setTranslatedSummary({
          lang: summaryLang,
          text: data.translatedText,
        });
      }
    } catch (err) {
      console.error("Failed to translate summary:", err);
    } finally {
      setIsTranslatingSummary(false);
    }
  };

  const handleToggleActionItem = (actionId: string) => {
    if (!meeting.summary) return;
    const updatedActions = meeting.summary.actionItems.map((act) =>
      act.id === actionId ? { ...act, completed: !act.completed } : act
    );
    onUpdateSummary({
      ...meeting.summary,
      actionItems: updatedActions,
    });
  };

  const handleAddActionItem = () => {
    if (!newActionTask.trim() || !meeting.summary) return;
    const newItem: ActionItem = {
      id: "act-" + Date.now(),
      task: newActionTask.trim(),
      assignee: newActionAssignee.trim() || "全员",
      deadline: newActionDeadline.trim() || "待定",
      priority: "medium",
      completed: false,
    };
    onUpdateSummary({
      ...meeting.summary,
      actionItems: [...meeting.summary.actionItems, newItem],
    });
    setNewActionTask("");
    setNewActionAssignee("");
  };

  const summary = meeting.summary;

  return (
    <div className="flex flex-col h-full bg-white text-slate-800">
      {/* Top Header & Tab Controls */}
      <div className="bg-slate-50 border-b border-slate-200 p-3">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">纪要与智能摘要</h2>
            {summary?.generatedAt && (
              <span className="text-[10px] text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200 font-mono">
                已生成 {summary.generatedAt}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <button
              id="btn-re-summarize-ai"
              onClick={handleGenerateAiSummary}
              disabled={isSummarizing}
              className="flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-2.5 py-1 rounded-lg text-xs font-medium transition active:scale-95 shadow-xs"
            >
              <Sparkles className={`w-3 h-3 ${isSummarizing ? "animate-spin" : ""}`} />
              <span>{isSummarizing ? "AI 总结中..." : "AI 生成摘要"}</span>
            </button>
          </div>
        </div>

        {/* 3 Section Sub-Tabs */}
        <div className="flex items-center space-x-1 bg-slate-200/70 p-1 rounded-lg border border-slate-200 select-none">
          <button
            id="tab-minutes-summary"
            onClick={() => setActiveTab("summary")}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition whitespace-nowrap truncate ${
              activeTab === "summary"
                ? "bg-white text-blue-700 shadow-xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            速览 & 决议
          </button>
          <button
            id="tab-minutes-graphic"
            onClick={() => setActiveTab("graphic_notes")}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition flex items-center justify-center space-x-1 whitespace-nowrap truncate ${
              activeTab === "graphic_notes"
                ? "bg-white text-blue-700 shadow-xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span className="whitespace-nowrap">图文纪要</span>
            <span className="bg-slate-100 text-slate-600 text-[10px] px-1.5 py-0.2 rounded-full border border-slate-200 shrink-0">
              {meeting.images.length}
            </span>
          </button>
          <button
            id="tab-minutes-actions"
            onClick={() => setActiveTab("actions")}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition flex items-center justify-center space-x-1 whitespace-nowrap truncate ${
              activeTab === "actions"
                ? "bg-white text-blue-700 shadow-xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span className="whitespace-nowrap">待办事项</span>
            {summary?.actionItems && (
              <span className="bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.2 rounded-full font-medium shrink-0">
                {summary.actionItems.filter((a) => !a.completed).length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {/* TAB 1: SUMMARY & DECISIONS */}
        {activeTab === "summary" && (
          <div className="space-y-4">
            {/* Translation helper bar */}
            {summary && (
              <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200 text-xs shadow-2xs">
                <div className="flex items-center space-x-1.5 text-slate-600">
                  <Languages className="w-3.5 h-3.5 text-blue-600" />
                  <span className="font-medium">多语言速览:</span>
                  <select
                    id="select-summary-lang"
                    value={summaryLang}
                    onChange={(e) => setSummaryLang(e.target.value)}
                    className="bg-slate-50 text-slate-800 text-xs px-2 py-0.5 rounded border border-slate-200"
                  >
                    <option value="en">English (英语)</option>
                    <option value="ja">日本語 (日语)</option>
                    <option value="de">Deutsch (德语)</option>
                    <option value="fr">Français (法语)</option>
                    <option value="es">Español (西语)</option>
                  </select>
                </div>
                <button
                  id="btn-translate-full-summary"
                  onClick={handleTranslateSummary}
                  disabled={isTranslatingSummary}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-2.5 py-1 rounded text-xs font-medium transition border border-blue-200"
                >
                  {isTranslatingSummary ? "翻译中..." : "一键翻译摘要"}
                </button>
              </div>
            )}

            {/* Translated Summary Card (if active) */}
            {translatedSummary && (
              <div className="bg-blue-50 rounded-xl p-3.5 border border-blue-200 text-xs text-blue-950 space-y-2">
                <div className="flex items-center justify-between text-blue-700 font-bold border-b border-blue-200 pb-1">
                  <span>多语种译文 ({translatedSummary.lang.toUpperCase()})</span>
                  <button
                    onClick={() => setTranslatedSummary(null)}
                    className="text-[11px] text-blue-600 hover:underline"
                  >
                    收起
                  </button>
                </div>
                <p className="whitespace-pre-line leading-relaxed text-blue-900">{translatedSummary.text}</p>
              </div>
            )}

            {!summary ? (
              <div className="text-center py-10 bg-white rounded-xl border border-dashed border-slate-300 p-6 shadow-2xs">
                <Sparkles className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-800">尚未生成 AI 会议摘要</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  点击上方【AI 生成摘要】按钮，Gemini 将根据声纹转写和现场快照提取结构化决议与行动项。
                </p>
                <button
                  onClick={handleGenerateAiSummary}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-medium shadow-xs"
                >
                  立即一键生成
                </button>
              </div>
            ) : (
              <>
                {/* Executive Summary */}
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center space-x-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    <span>执行摘要 (Executive Overview)</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {summary.executiveSummary}
                  </p>
                </div>

                {/* Key Decisions */}
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-2.5">
                  <div className="flex items-center space-x-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>重要决议事项 (Key Decisions)</span>
                  </div>
                  <div className="space-y-1.5">
                    {summary.decisions.map((dec, idx) => (
                      <div
                        key={idx}
                        className="flex items-start space-x-2 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200"
                      >
                        <span className="font-bold text-blue-600 font-mono shrink-0">
                          {idx + 1}.
                        </span>
                        <span className="text-slate-800 leading-normal">{dec}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Key Discussion Points */}
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-2.5">
                  <div className="flex items-center space-x-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    <span>核心研讨要点 (Discussion Points)</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {summary.keyPoints.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start space-x-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200"
                      >
                        <span className="text-blue-600 font-bold">•</span>
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: GRAPHIC MINUTES (图文纪要) */}
        {activeTab === "graphic_notes" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
              <span>共 {meeting.images.length} 张现场快照与白板标注</span>
              <button
                onClick={onSwitchToReport}
                className="text-blue-600 hover:text-blue-800 flex items-center space-x-0.5 font-semibold"
              >
                <span>排版并导出报告</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            {meeting.images.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-xl border border-dashed border-slate-300 p-6 shadow-2xs">
                <ImageIcon className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">暂无图文快照</p>
                <p className="text-xs text-slate-500 mt-1">
                  使用顶部相机按钮拍摄白板、PPT或硬件细节，AI 将自动关联文字与白板 OCR。
                </p>
              </div>
            ) : (
              meeting.images.map((img) => (
                <div
                  key={img.id}
                  id={`graphic-item-${img.id}`}
                  className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-xs space-y-3"
                >
                  {/* Image Display */}
                  <div className="relative group bg-slate-100">
                    <img
                      src={img.annotatedDataUrl || img.dataUrl}
                      alt={img.title}
                      className="w-full max-h-56 object-contain mx-auto"
                    />
                    <div className="absolute top-2 left-2 flex items-center space-x-1.5">
                      <span className="bg-slate-900/80 text-white text-[10px] px-2 py-0.5 rounded-full font-mono">
                        {img.timestamp}
                      </span>
                      {img.promptTriggerName && (
                        <span className="bg-blue-600/90 text-white text-[10px] px-2 py-0.5 rounded-full">
                          {img.promptTriggerName}
                        </span>
                      )}
                    </div>

                    <button
                      id={`btn-open-annotator-${img.id}`}
                      onClick={() => onOpenAnnotator(img)}
                      className="absolute bottom-2 right-2 bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded-lg shadow-md font-medium flex items-center space-x-1 transition active:scale-95"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>图文标注 & OCR</span>
                    </button>
                  </div>

                  {/* Text & OCR Details */}
                  <div className="p-3.5 pt-0 space-y-2">
                    <h3 className="text-xs font-bold text-slate-900 flex items-center justify-between">
                      <span>{img.title}</span>
                      {img.annotations && img.annotations.length > 0 && (
                        <span className="text-[10px] text-blue-600 font-medium">
                          已含 {img.annotations.length} 处画板标注
                        </span>
                      )}
                    </h3>

                    {img.ocrText && (
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs">
                        <span className="text-[10px] text-blue-700 font-bold uppercase block mb-1">
                          白板 OCR 识别结果:
                        </span>
                        <p className="text-slate-800 font-mono text-[11px] whitespace-pre-line">
                          {img.ocrText}
                        </p>
                      </div>
                    )}

                    {img.description && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {img.description}
                      </p>
                    )}

                    {/* Tags */}
                    {img.tags && img.tags.length > 0 && (
                      <div className="flex items-center space-x-1.5 pt-1">
                        {img.tags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded border border-blue-200 font-medium"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: ACTION ITEMS (待办矩阵) */}
        {activeTab === "actions" && (
          <div className="space-y-4">
            {/* Quick Add Action Item */}
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-2.5">
              <span className="text-xs font-bold text-slate-800">快速添加行动项 (To-Do)</span>
              <div className="space-y-2">
                <input
                  type="text"
                  value={newActionTask}
                  onChange={(e) => setNewActionTask(e.target.value)}
                  placeholder="具体待办任务（例如：调优墨水屏点阵排版）..."
                  className="w-full bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:bg-white focus:outline-none focus:border-blue-500 transition"
                />
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newActionAssignee}
                    onChange={(e) => setNewActionAssignee(e.target.value)}
                    placeholder="负责人 (如: 李工)"
                    className="flex-1 bg-slate-50 text-slate-900 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 focus:bg-white"
                  />
                  <input
                    type="text"
                    value={newActionDeadline}
                    onChange={(e) => setNewActionDeadline(e.target.value)}
                    placeholder="截止期"
                    className="w-24 bg-slate-50 text-slate-900 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 focus:bg-white"
                  />
                  <button
                    id="btn-add-action-item"
                    onClick={handleAddActionItem}
                    disabled={!newActionTask.trim()}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs px-3 py-1.5 rounded-lg font-medium transition shadow-xs"
                  >
                    添加
                  </button>
                </div>
              </div>
            </div>

            {/* List */}
            <div className="space-y-2">
              {!summary || summary.actionItems.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs bg-white rounded-xl border border-slate-200">
                  暂无待办事项，点击【AI 生成摘要】或在上方手动添加。
                </div>
              ) : (
                summary.actionItems.map((act) => (
                  <div
                    key={act.id}
                    id={`action-item-${act.id}`}
                    onClick={() => handleToggleActionItem(act.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${
                      act.completed
                        ? "bg-slate-50 border-slate-200 opacity-60 line-through"
                        : "bg-white border-slate-200 hover:border-blue-300 shadow-2xs"
                    }`}
                  >
                    <div className="flex items-center space-x-3 flex-1 min-w-0 pr-2">
                      <button
                        className="text-slate-400 hover:text-blue-600 shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleActionItem(act.id);
                        }}
                      >
                        {act.completed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-800 font-medium truncate">{act.task}</p>
                        <div className="flex items-center space-x-2 mt-0.5 text-[11px] text-slate-500">
                          <span className="text-blue-600 font-medium">{act.assignee}</span>
                          <span>·</span>
                          <span className="flex items-center space-x-0.5 font-mono text-slate-500">
                            <Clock className="w-3 h-3 text-slate-400 inline" />
                            <span>{act.deadline}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 font-medium ${
                        act.priority === "high"
                          ? "bg-rose-50 text-rose-700 border border-rose-200"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {act.priority === "high" ? "高优先级" : "常规"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
