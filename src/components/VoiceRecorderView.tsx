import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Sparkles,
  Languages,
  UserCheck,
  Plus,
  Edit2,
  Trash2,
  Camera,
  Check,
  ChevronDown,
  Volume2,
  Tag,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { TranscriptSegment, Speaker, MeetingRecord, CapturedImage } from "../types";

interface VoiceRecorderViewProps {
  meeting: MeetingRecord;
  isRecording: boolean;
  recordingSeconds: number;
  onUpdateTranscripts: (segments: TranscriptSegment[]) => void;
  onTakeSnapshot: () => Promise<CapturedImage | null>;
  onOpenAnnotateImage: (image: CapturedImage) => void;
  onGenerateSummary: () => void;
}

const SUPPORTED_LANGUAGES = [
  { code: "en", name: "英语 (English)" },
  { code: "ja", name: "日语 (日本語)" },
  { code: "de", name: "德语 (Deutsch)" },
  { code: "fr", name: "法语 (Français)" },
  { code: "es", name: "西班牙语 (Español)" },
  { code: "ko", name: "韩语 (한국어)" },
  { code: "ru", name: "俄语 (Русский)" },
];

export const VoiceRecorderView: React.FC<VoiceRecorderViewProps> = ({
  meeting,
  isRecording,
  recordingSeconds,
  onUpdateTranscripts,
  onTakeSnapshot,
  onOpenAnnotateImage,
  onGenerateSummary,
}) => {
  const [selectedSpeakerId, setSelectedSpeakerId] = useState<string>(
    meeting.speakers[0]?.id || "spk-1"
  );
  const [inputText, setInputText] = useState("");
  const [isDiarizing, setIsDiarizing] = useState(false);
  const [targetLang, setTargetLang] = useState<string>("en");
  const [showTranslate, setShowTranslate] = useState(true);
  const [translatingId, setTranslatingId] = useState<string | null>(null);
  const [editingSegId, setEditingSegId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  const scrollBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when new transcripts arrive during recording
  useEffect(() => {
    if (isRecording) {
      scrollBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [meeting.transcripts.length, isRecording]);

  const currentSpeaker =
    meeting.speakers.find((s) => s.id === selectedSpeakerId) || meeting.speakers[0];

  const handleAddSpeechSegment = async (textToAdd?: string) => {
    const text = textToAdd || inputText.trim();
    if (!text) return;

    const mins = Math.floor(recordingSeconds / 60);
    const secs = recordingSeconds % 60;
    const timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

    const newSegment: TranscriptSegment = {
      id: "seg-" + Date.now(),
      speakerId: currentSpeaker.id,
      speakerName: currentSpeaker.name,
      timeSec: recordingSeconds,
      timestamp: timeStr,
      rawText: text,
      formattedText: text,
      tag: "观点",
      importance: "medium",
    };

    const nextList = [...meeting.transcripts, newSegment];
    onUpdateTranscripts(nextList);
    setInputText("");

    // Auto translate if enabled
    if (showTranslate && targetLang) {
      handleTranslateSegment(newSegment.id, text, targetLang);
    }
  };

  const handleTranslateSegment = async (segId: string, text: string, lang: string) => {
    setTranslatingId(segId);
    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, targetLanguage: lang }),
      });
      const data = await res.json();
      if (data.success && data.translatedText) {
        const nextList = meeting.transcripts.map((seg) => {
          if (seg.id === segId) {
            return {
              ...seg,
              translations: {
                ...(seg.translations || {}),
                [lang]: data.translatedText,
              },
            };
          }
          return seg;
        });
        onUpdateTranscripts(nextList);
      }
    } catch (err) {
      console.error("Translation error:", err);
    } finally {
      setTranslatingId(null);
    }
  };

  const handleAiDiarizeAndClean = async () => {
    if (meeting.transcripts.length === 0) return;
    setIsDiarizing(true);

    try {
      const fullRaw = meeting.transcripts.map((t) => t.formattedText || t.rawText).join("\n");
      const speakersHint = meeting.speakers.map((s) => `${s.name} (${s.role})`);

      const res = await fetch("/api/ai/diarize-asr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: fullRaw,
          speakersHint,
          context: meeting.title,
        }),
      });

      const data = await res.json();
      if (data.success && Array.isArray(data.segments)) {
        const formattedSegments: TranscriptSegment[] = data.segments.map((s: any, idx: number) => {
          const matchedSpeaker =
            meeting.speakers.find((spk) => s.speaker && spk.name.includes(s.speaker)) ||
            meeting.speakers[idx % meeting.speakers.length];

          return {
            id: "seg-ai-" + Date.now() + "-" + idx,
            speakerId: matchedSpeaker.id,
            speakerName: s.speaker || matchedSpeaker.name,
            timeSec: (idx + 1) * 30,
            timestamp: s.timestamp || `00:${(idx + 1).toString().padStart(2, "0")}:00`,
            rawText: s.content || "",
            formattedText: s.content || "",
            tag: s.tag || "观点",
            importance: s.importance || "medium",
          };
        });

        onUpdateTranscripts(formattedSegments);
      }
    } catch (err) {
      console.error("AI Diarize error:", err);
    } finally {
      setIsDiarizing(false);
    }
  };

  const handleSaveEdit = (segId: string) => {
    const nextList = meeting.transcripts.map((seg) => {
      if (seg.id === segId) {
        return {
          ...seg,
          formattedText: editingText,
        };
      }
      return seg;
    });
    onUpdateTranscripts(nextList);
    setEditingSegId(null);
  };

  const handleDeleteSegment = (segId: string) => {
    const nextList = meeting.transcripts.filter((s) => s.id !== segId);
    onUpdateTranscripts(nextList);
  };

  const handleSnapshotAndLink = async () => {
    const snap = await onTakeSnapshot();
    if (snap && meeting.transcripts.length > 0) {
      // Link with latest segment
      const lastSeg = meeting.transcripts[meeting.transcripts.length - 1];
      snap.linkedSegmentId = lastSeg.id;
      const updatedList = meeting.transcripts.map((s) =>
        s.id === lastSeg.id ? { ...s, linkedImageId: snap.id } : s
      );
      onUpdateTranscripts(updatedList);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white text-slate-800">
      {/* Voiceprint Diarization Bar */}
      <div className="bg-slate-50 border-b border-slate-200 p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-1.5 text-xs text-slate-700 font-semibold">
            <UserCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>声纹识别参会人 (Diarization)</span>
          </div>

          <div className="flex items-center space-x-2">
            {/* Translation Language selector */}
            <div className="flex items-center space-x-1 bg-white px-2 py-0.5 rounded border border-slate-200 text-xs shadow-2xs">
              <Languages className="w-3 h-3 text-blue-600" />
              <select
                id="select-target-language"
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="bg-transparent text-slate-700 text-xs focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-white text-slate-800">
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            {/* AI Clean / Diarize Button */}
            <button
              id="btn-ai-diarize-clean"
              onClick={handleAiDiarizeAndClean}
              disabled={isDiarizing || meeting.transcripts.length === 0}
              className="flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-2 py-1 rounded text-xs font-medium transition active:scale-95 shadow-xs"
              title="使用 Gemini 格式化声纹与清洗错别字"
            >
              <Sparkles className={`w-3 h-3 ${isDiarizing ? "animate-spin" : ""}`} />
              <span>{isDiarizing ? "声纹对齐中..." : "AI 声纹整理"}</span>
            </button>
          </div>
        </div>

        {/* Speaker Chips */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
          {meeting.speakers.map((spk) => {
            const isSelected = spk.id === selectedSpeakerId;
            return (
              <button
                key={spk.id}
                id={`btn-select-speaker-${spk.id}`}
                onClick={() => setSelectedSpeakerId(spk.id)}
                className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition shrink-0 ${
                  isSelected
                    ? "bg-blue-50 text-blue-700 border-blue-500 shadow-xs ring-1 ring-blue-500 font-semibold"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: spk.color }}
                />
                <span>{spk.name}</span>
                {spk.voiceprintScore && (
                  <span className="text-[10px] text-emerald-600 font-mono">
                    {Math.round(spk.voiceprintScore * 100)}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Transcript Scrollable Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
        {meeting.transcripts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center text-slate-400 px-6">
            <Mic className="w-8 h-8 mb-2 text-blue-500 animate-pulse" />
            <p className="text-sm font-semibold text-slate-700">尚未开始转写发言</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              点击顶部【开始录音】或在下方快速输入发言，小跟班麦克风将自动识别说话人声纹与文字。
            </p>
          </div>
        ) : (
          meeting.transcripts.map((seg) => {
            const speaker =
              meeting.speakers.find((s) => s.id === seg.speakerId) || {
                name: seg.speakerName,
                color: "#2563EB",
                role: "参会人",
              };
            const isEditing = editingSegId === seg.id;
            const linkedImg = meeting.images.find(
              (img) => img.id === seg.linkedImageId || img.linkedSegmentId === seg.id
            );

            return (
              <div
                key={seg.id}
                id={`transcript-seg-${seg.id}`}
                className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-xs hover:border-slate-300 transition"
              >
                {/* Header */}
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <div className="flex items-center space-x-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: speaker.color }}
                    />
                    <span className="font-bold text-slate-900">{seg.speakerName}</span>
                    <span className="text-[10px] text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                      {seg.timestamp}
                    </span>

                    {seg.tag && (
                      <span className="bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded text-[10px] font-medium">
                        {seg.tag}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-1 text-slate-400">
                    <button
                      id={`btn-translate-seg-${seg.id}`}
                      onClick={() =>
                        handleTranslateSegment(
                          seg.id,
                          seg.formattedText || seg.rawText,
                          targetLang
                        )
                      }
                      disabled={translatingId === seg.id}
                      className="p-1 text-slate-400 hover:text-blue-600 transition"
                      title="AI 单句翻译"
                    >
                      <Languages
                        className={`w-3.5 h-3.5 ${
                          translatingId === seg.id ? "animate-spin text-blue-600" : ""
                        }`}
                      />
                    </button>
                    <button
                      id={`btn-edit-seg-${seg.id}`}
                      onClick={() => {
                        setEditingSegId(seg.id);
                        setEditingText(seg.formattedText || seg.rawText);
                      }}
                      className="p-1 text-slate-400 hover:text-slate-700 transition"
                      title="编辑发言"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id={`btn-del-seg-${seg.id}`}
                      onClick={() => handleDeleteSegment(seg.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition"
                      title="删除发言"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                {isEditing ? (
                  <div className="mt-2 space-y-2">
                    <textarea
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="w-full bg-slate-50 text-slate-900 text-xs p-2 rounded-lg border border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      rows={3}
                    />
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => setEditingSegId(null)}
                        className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-700"
                      >
                        取消
                      </button>
                      <button
                        onClick={() => handleSaveEdit(seg.id)}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded font-medium"
                      >
                        保存
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {seg.formattedText || seg.rawText}
                  </p>
                )}

                {/* Translation Display */}
                {seg.translations && seg.translations[targetLang] && (
                  <div className="mt-2 pt-2 border-t border-slate-100 text-xs text-blue-900 flex items-start space-x-1.5 bg-blue-50/70 p-2 rounded-lg border border-blue-100">
                    <span className="text-[9px] uppercase font-bold text-blue-700 bg-blue-100 px-1 py-0.2 rounded shrink-0">
                      {targetLang}
                    </span>
                    <p className="leading-relaxed text-[11px]">{seg.translations[targetLang]}</p>
                  </div>
                )}

                {/* Associated Snapshot Thumbnail */}
                {linkedImg && (
                  <div className="mt-2.5 flex items-center space-x-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                    <img
                      src={linkedImg.annotatedDataUrl || linkedImg.dataUrl}
                      alt="快照"
                      className="w-14 h-10 object-cover rounded border border-slate-200 cursor-pointer"
                      onClick={() => onOpenAnnotateImage(linkedImg)}
                    />
                    <div className="flex-1 min-w-0 text-xs">
                      <p className="text-slate-800 font-semibold truncate">{linkedImg.title}</p>
                      <p className="text-slate-500 text-[10px] truncate">{linkedImg.ocrText || linkedImg.description}</p>
                    </div>
                    <button
                      onClick={() => onOpenAnnotateImage(linkedImg)}
                      className="text-[11px] text-blue-600 hover:text-blue-800 font-medium shrink-0"
                    >
                      标注/查看
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={scrollBottomRef} />
      </div>

      {/* Bottom Input & Quick Action Bar */}
      <div className="bg-white border-t border-slate-200 p-3 space-y-2">
        {/* Quick voice preset phrases / Whiteboard snap */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-1.5 text-slate-500 overflow-x-auto no-scrollbar">
            <span className="text-[11px] text-slate-400 shrink-0">快捷录入:</span>
            <button
              id="btn-quick-speech-1"
              onClick={() => handleAddSpeechSegment("针对当前议题，我补充一点核心架构考量。")}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[11px] truncate border border-slate-200 shrink-0 transition"
            >
              + 补充架构考量
            </button>
            <button
              id="btn-quick-speech-2"
              onClick={() => handleAddSpeechSegment("确认该项决议通过，本周五前完成交付。")}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[11px] truncate border border-slate-200 shrink-0 transition"
            >
              + 决议通过
            </button>
          </div>

          <button
            id="btn-snap-and-link"
            onClick={handleSnapshotAndLink}
            className="flex items-center space-x-1 text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 px-2 py-0.5 rounded text-xs shrink-0 font-medium transition"
            title="拍摄现场快照并自动关联当前发言"
          >
            <Camera className="w-3 h-3 text-blue-600" />
            <span>拍白板关联</span>
          </button>
        </div>

        {/* Input Bar */}
        <div className="flex items-center space-x-2">
          <div className="flex-1 relative">
            <input
              id="input-live-speech-text"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddSpeechSegment();
              }}
              placeholder={`以 [${currentSpeaker.name}] 身份输入/转写...`}
              className="w-full bg-slate-100 text-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:border-blue-500 transition"
            />
          </div>

          <button
            id="btn-send-speech-text"
            onClick={() => handleAddSpeechSegment()}
            disabled={!inputText.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-3.5 py-2 rounded-xl text-xs font-medium transition active:scale-95 shrink-0 shadow-xs"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
};
