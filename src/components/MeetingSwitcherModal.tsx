import React, { useState } from "react";
import { X, Plus, Calendar, Clock, ChevronRight, Trash2, FileText, CheckCircle2 } from "lucide-react";
import { MeetingRecord } from "../types";

interface MeetingSwitcherModalProps {
  meetings: MeetingRecord[];
  activeMeetingId: string;
  onSelectMeeting: (id: string) => void;
  onCreateNewMeeting: (title?: string) => void;
  onDeleteMeeting: (id: string) => void;
  onClose: () => void;
}

export const MeetingSwitcherModal: React.FC<MeetingSwitcherModalProps> = ({
  meetings,
  activeMeetingId,
  onSelectMeeting,
  onCreateNewMeeting,
  onDeleteMeeting,
  onClose,
}) => {
  const [newTitle, setNewTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    onCreateNewMeeting(newTitle.trim());
    setNewTitle("");
    setIsCreating(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl space-y-3">
        {/* Header */}
        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <h3 className="text-xs font-bold text-slate-900">会议记录列表 ({meetings.length})</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 pt-0 space-y-3 text-xs">
          {/* Create New Meeting Bar */}
          {isCreating ? (
            <div className="bg-slate-50 p-2.5 rounded-xl border-2 border-blue-500 space-y-2">
              <input
                type="text"
                value={newTitle}
                autoFocus
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreate();
                }}
                placeholder="输入新会议主题..."
                className="w-full bg-white text-slate-900 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
              />
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => setIsCreating(false)}
                  className="px-2.5 py-1 text-slate-500 text-xs hover:text-slate-800"
                >
                  取消
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!newTitle.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-xs font-medium shadow-xs"
                >
                  确认创建
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsCreating(true)}
              className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 transition shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>新建「小跟班」会议记录</span>
            </button>
          )}

          {/* Meeting List */}
          <div className="max-h-60 overflow-y-auto space-y-2 pr-0.5">
            {meetings.map((m) => {
              const isActive = m.id === activeMeetingId;
              return (
                <div
                  key={m.id}
                  onClick={() => {
                    onSelectMeeting(m.id);
                    onClose();
                  }}
                  className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                    isActive
                      ? "bg-blue-50/80 border-blue-500 shadow-xs ring-1 ring-blue-500"
                      : "bg-white border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <p className={`font-bold truncate ${isActive ? "text-blue-800" : "text-slate-800"}`}>
                      {m.title}
                    </p>
                    <div className="flex items-center space-x-2 mt-1 text-[10px] text-slate-500">
                      <span>{m.date}</span>
                      <span>·</span>
                      <span>{m.transcripts.length} 条发言</span>
                      <span>·</span>
                      <span>{m.images.length} 张快照</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    {meetings.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`确认删除会议记录 "${m.title}" 吗？`)) {
                            onDeleteMeeting(m.id);
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <ChevronRight className={`w-4 h-4 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
