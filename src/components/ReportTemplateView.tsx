import React, { useState } from "react";
import {
  FileCheck,
  Sparkles,
  Copy,
  Download,
  Printer,
  Check,
  Layers,
  Settings2,
  Share2,
  FileText,
  Sliders,
} from "lucide-react";
import { ReportTemplate, MeetingRecord } from "../types";
import { defaultReportTemplates } from "../utils/presetData";

interface ReportTemplateViewProps {
  meeting: MeetingRecord;
  onUpdateReportMarkdown: (markdown: string) => void;
}

export const ReportTemplateView: React.FC<ReportTemplateViewProps> = ({
  meeting,
  onUpdateReportMarkdown,
}) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    meeting.selectedTemplateId || defaultReportTemplates[0].id
  );
  const [templates, setTemplates] = useState<ReportTemplate[]>(defaultReportTemplates);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"preview" | "raw">("preview");
  const [customSectionPrompt, setCustomSectionPrompt] = useState("");

  const currentTemplate =
    templates.find((t) => t.id === selectedTemplateId) || templates[0];

  const handleToggleSection = (sectionId: string) => {
    const updated = templates.map((t) => {
      if (t.id === selectedTemplateId) {
        return {
          ...t,
          sections: t.sections.map((s) =>
            s.id === sectionId ? { ...s, enabled: !s.enabled } : s
          ),
        };
      }
      return t;
    });
    setTemplates(updated);
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/ai/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: selectedTemplateId,
          meetingData: {
            title: meeting.title,
            date: meeting.date,
            attendees: meeting.speakers.map((s) => s.name),
            transcripts: meeting.transcripts,
            summary: meeting.summary,
            imagesCount: meeting.images.length,
            activeSections: currentTemplate.sections
              .filter((s) => s.enabled)
              .map((s) => s.title),
          },
          customSectionPrompt,
        }),
      });

      const data = await res.json();
      if (data.success && data.markdown) {
        onUpdateReportMarkdown(data.markdown);
      }
    } catch (err) {
      console.error("Generate report error:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyMarkdown = () => {
    if (!meeting.customReportMarkdown) return;
    navigator.clipboard.writeText(meeting.customReportMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const content = meeting.customReportMarkdown || "# 会议纪要";
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${meeting.title.replace(/\s+/g, "_")}_会议报告.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const reportMarkdown =
    meeting.customReportMarkdown ||
    `# ${meeting.title}\n\n**会议时间**: ${meeting.date}\n**参会人员**: ${meeting.speakers
      .map((s) => s.name)
      .join("、")}\n**记录设备**: 小跟班 Pro #001 (双麦 + 墨水屏)\n\n---\n\n## 一、执行摘要 (Executive Summary)\n${
      meeting.summary?.executiveSummary || "尚未生成摘要，点击上方【AI 一键生成完整报告】"
    }\n\n## 二、核心决议事项\n${
      meeting.summary?.decisions.map((d, i) => `${i + 1}. ${d}`).join("\n") || "1. 确认 V1 版本聚焦移动端轻量易用"
    }\n\n## 三、待办任务矩阵 (Action Items)\n| 任务内容 | 责任人 | 截止日期 | 优先级 |\n|---|---|---|---|\n${
      meeting.summary?.actionItems
        .map((a) => `| ${a.task} | ${a.assignee} | ${a.deadline} | ${a.priority} |`)
        .join("\n") || "| 调优墨水屏点阵排版 | 李工 | 本周五 | high |"
    }\n\n## 四、图文白板记录\n本会议包含 ${meeting.images.length} 张现场快照与白板板书解析。`;

  return (
    <div className="flex flex-col h-full bg-white text-slate-800">
      {/* Top Bar */}
      <div className="bg-slate-50 border-b border-slate-200 p-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileCheck className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">报告输出模板与导出</h2>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            id="btn-copy-report"
            onClick={handleCopyMarkdown}
            className="p-1.5 bg-white hover:bg-slate-100 text-slate-600 rounded border border-slate-200 transition shadow-2xs"
            title="复制 Markdown"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            id="btn-download-report"
            onClick={handleDownloadMarkdown}
            className="p-1.5 bg-white hover:bg-slate-100 text-slate-600 rounded border border-slate-200 transition shadow-2xs"
            title="下载 Markdown"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            id="btn-print-report"
            onClick={handlePrint}
            className="p-1.5 bg-white hover:bg-slate-100 text-slate-600 rounded border border-slate-200 transition shadow-2xs"
            title="打印 / 保存 PDF"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {/* Template Selector */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-800">选择报告输出模板</span>
          <div className="grid grid-cols-2 gap-2">
            {templates.map((tpl) => (
              <button
                key={tpl.id}
                id={`tpl-card-${tpl.id}`}
                onClick={() => setSelectedTemplateId(tpl.id)}
                className={`p-3 rounded-xl text-left border transition ${
                  selectedTemplateId === tpl.id
                    ? "bg-blue-50 border-blue-500 ring-1 ring-blue-500 shadow-xs"
                    : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                <span className="text-[10px] text-blue-700 font-bold uppercase block mb-1">
                  {tpl.badgeTag}
                </span>
                <p className="text-xs font-bold text-slate-900 truncate">{tpl.name}</p>
                <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {tpl.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Template Section Configurator */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-2.5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="font-bold text-slate-800">报告段落结构定制 (Sections)</span>
            <Sliders className="w-3.5 h-3.5 text-slate-500" />
          </div>

          <div className="space-y-1.5">
            {currentTemplate.sections.map((sec) => (
              <label
                key={sec.id}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-slate-100/80 border border-slate-200 cursor-pointer"
              >
                <span className="text-slate-800 font-medium">{sec.title}</span>
                <input
                  type="checkbox"
                  checked={sec.enabled}
                  onChange={() => handleToggleSection(sec.id)}
                  className="w-4 h-4 text-blue-600 rounded bg-white border-slate-300 focus:ring-0"
                />
              </label>
            ))}
          </div>

          {/* AI Trigger */}
          <div className="pt-2">
            <button
              id="btn-generate-full-report"
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 shadow-sm transition active:scale-98"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
              <span>{isGenerating ? "AI 报告排版生成中..." : "AI 一键生成排版报告"}</span>
            </button>
          </div>
        </div>

        {/* Generated Report Preview Area */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs space-y-2">
          <div className="flex items-center justify-between bg-slate-50 px-3 py-2 border-b border-slate-200 text-xs">
            <span className="font-bold text-slate-800">报告预览 (Markdown Preview)</span>
            <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded border border-slate-200">
              <button
                onClick={() => setViewMode("preview")}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
                  viewMode === "preview" ? "bg-white text-blue-700 font-bold shadow-2xs" : "text-slate-600"
                }`}
              >
                排版视图
              </button>
              <button
                onClick={() => setViewMode("raw")}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
                  viewMode === "raw" ? "bg-white text-blue-700 font-bold shadow-2xs" : "text-slate-600"
                }`}
              >
                源码
              </button>
            </div>
          </div>

          <div className="p-4 text-xs">
            {viewMode === "preview" ? (
              <div className="prose max-w-none space-y-3 font-sans text-slate-800 leading-relaxed whitespace-pre-line">
                {reportMarkdown}
              </div>
            ) : (
              <textarea
                rows={14}
                value={reportMarkdown}
                onChange={(e) => onUpdateReportMarkdown(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 font-mono text-xs p-3 rounded-lg border border-slate-200 focus:bg-white focus:outline-none focus:border-blue-500"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
