import React, { useState, useEffect, useRef } from "react";
import {
  Layers,
  Sparkles,
  Send,
  Sliders,
  RefreshCw,
  Cpu,
  QrCode,
  User,
  Calendar,
  CheckCircle2,
  Image as ImageIcon,
  Palette,
  Check,
} from "lucide-react";
import { EinkCardData, SmartBadgeDevice, MeetingRecord } from "../types";
import {
  renderEinkCardToCanvas,
  generateEpdRawBytes,
} from "../utils/einkRenderer";

interface EinkScreenManagerProps {
  device: SmartBadgeDevice;
  meeting: MeetingRecord;
  einkCards: EinkCardData[];
  onPushToBadge: (card: EinkCardData, dataUrl: string) => Promise<void>;
  onSaveCard: (card: EinkCardData) => void;
}

export const EinkScreenManager: React.FC<EinkScreenManagerProps> = ({
  device,
  meeting,
  einkCards,
  onPushToBadge,
  onSaveCard,
}) => {
  const [selectedCardId, setSelectedCardId] = useState<string>(einkCards[0]?.id || "eink-1");
  const [activeCard, setActiveCard] = useState<EinkCardData>(einkCards[0]);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [pushProgress, setPushProgress] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);
  const [aiCustomPrompt, setAiCustomPrompt] = useState("");

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sync active card on change
  useEffect(() => {
    const found = einkCards.find((c) => c.id === selectedCardId);
    if (found) {
      setActiveCard(found);
    }
  }, [selectedCardId, einkCards]);

  // Render on canvas whenever activeCard changes
  useEffect(() => {
    if (canvasRef.current && activeCard) {
      renderEinkCardToCanvas(activeCard, canvasRef.current, { width: 480, height: 720 });
    }
  }, [activeCard]);

  const handleCardFieldChange = (field: keyof EinkCardData, value: any) => {
    const updated = {
      ...activeCard,
      [field]: value,
    };
    setActiveCard(updated);
    onSaveCard(updated);
  };

  const handleAiGenerateEinkCard = async () => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch("/api/ai/generate-eink-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template: activeCard.type,
          attendeeInfo: {
            name: "张明",
            department: "AI 硬件研发总监",
            id: "SN-8821",
          },
          meetingContext: {
            topic: meeting.title,
            decision: meeting.summary?.decisions[0] || "小跟班V1架构评审",
            nextStep: meeting.summary?.actionItems[0]?.task || "调优墨水屏Floyd算法",
          },
          customPrompt: aiCustomPrompt || "生成适合墨水屏展示的高对比度小跟班内容",
        }),
      });

      const data = await res.json();
      if (data.success && data.einkCard) {
        const updated: EinkCardData = {
          ...activeCard,
          header: data.einkCard.header || activeCard.header,
          subHeader: data.einkCard.subHeader || activeCard.subHeader,
          badgeStatus: data.einkCard.badgeStatus || activeCard.badgeStatus,
          mainText: data.einkCard.mainText || activeCard.mainText,
          secondaryText: data.einkCard.secondaryText || activeCard.secondaryText,
          footer: data.einkCard.footer || activeCard.footer,
          qrCodeText: data.einkCard.qrContent || activeCard.qrCodeText,
        };
        setActiveCard(updated);
        onSaveCard(updated);
      }
    } catch (err) {
      console.error("AI E-ink generation error:", err);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handlePushToBadgeScreen = async () => {
    if (!canvasRef.current) return;
    setIsPushing(true);
    setPushProgress(10);

    // 1. Simulate BLE chunk transmission
    for (let p = 20; p <= 90; p += 25) {
      await new Promise((r) => setTimeout(r, 120));
      setPushProgress(p);
    }

    // 2. Trigger E-ink Waveform Flash simulation
    setIsFlashing(true);
    await new Promise((r) => setTimeout(r, 450));
    setIsFlashing(false);
    setPushProgress(100);

    const dataUrl = canvasRef.current.toDataURL("image/png");
    await onPushToBadge(activeCard, dataUrl);

    setTimeout(() => {
      setIsPushing(false);
      setPushProgress(0);
    }, 400);
  };

  return (
    <div className="flex flex-col h-full bg-white text-slate-800">
      {/* Header */}
      <div className="bg-slate-50 border-b border-slate-200 p-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Layers className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">墨水屏图像生成与下发</h2>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[11px] text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 font-mono">
            3.7" 480x720 (竖屏) DPI:240
          </span>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {/* Template Selector Bar */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
          {einkCards.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCardId(c.id)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition shrink-0 ${
                selectedCardId === c.id
                  ? "bg-blue-50 text-blue-700 border-blue-500 shadow-xs ring-1 ring-blue-500 font-semibold"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {c.type === "namecard" && <User className="w-3.5 h-3.5 text-blue-600" />}
              {c.type === "agenda" && <Calendar className="w-3.5 h-3.5 text-blue-600" />}
              {c.type === "decision_card" && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
              <span>{c.title}</span>
            </button>
          ))}
        </div>

        {/* E-ink Hardware Screen Mockup (3.7" 480x720 Vertical) */}
        <div className="relative mx-auto max-w-[260px]">
          {/* Badge Plastic Bezel Frame */}
          <div className="bg-slate-100 p-3 rounded-3xl border-4 border-slate-300 shadow-md space-y-2">
            <div className="flex items-center justify-between text-[10px] text-slate-600 px-1 font-mono">
              <span className="flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-slate-700">EPD 3.7" VERTICAL</span>
              </span>
              <span>
                {device.einkScreen.lastPushedAt
                  ? `已下发: ${device.einkScreen.lastPushedAt}`
                  : "待下发"}
              </span>
            </div>

            {/* Simulated Paper Screen Canvas */}
            <div
              className={`relative rounded-xl overflow-hidden border-2 border-slate-400/80 shadow-inner transition-all duration-300 ${
                isFlashing
                  ? "invert filter brightness-200 contrast-200"
                  : "bg-[#FAFAFA]"
              }`}
            >
              <canvas
                ref={canvasRef}
                className="w-full h-auto block object-contain bg-white"
                style={{ imageRendering: "pixelated" }}
              />

              {/* Dither Texture Overlay simulation */}
              <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:8px_8px] opacity-10" />
            </div>

            {/* Pushing Progress Bar */}
            {isPushing && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[10px] text-blue-700 font-mono font-medium">
                  <span>BLE 下发传输中...</span>
                  <span>{pushProgress}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-150"
                    style={{ width: `${pushProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Push to Badge Screen Button */}
        <button
          id="btn-push-to-eink-badge"
          onClick={handlePushToBadgeScreen}
          disabled={isPushing}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 shadow-sm transition active:scale-98"
        >
          {isPushing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>正在向小跟班墨水屏下发 ({pushProgress}%)...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>一键下发到小跟班墨水屏 (Push to Badge)</span>
            </>
          )}
        </button>

        {/* AI Generator Box */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-700 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>AI 自动生成墨水屏排版内容</span>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={aiCustomPrompt}
              onChange={(e) => setAiCustomPrompt(e.target.value)}
              placeholder="例如：结合本场架构决议，生成小跟班最新状态..."
              className="flex-1 bg-slate-50 text-slate-900 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:bg-white focus:outline-none focus:border-blue-500"
            />
            <button
              id="btn-ai-generate-eink"
              onClick={handleAiGenerateEinkCard}
              disabled={isGeneratingAi}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs px-3 py-2 rounded-lg font-medium transition shrink-0 shadow-xs"
            >
              {isGeneratingAi ? "生成中..." : "AI 排版"}
            </button>
          </div>
        </div>

        {/* Dithering & Algorithm Settings */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="font-bold text-slate-800">墨水屏点阵与抖动算法</span>
            <Sliders className="w-3.5 h-3.5 text-slate-500" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">抖动算法 (Dither Mode)</span>
              <select
                value={activeCard.ditherAlgorithm}
                onChange={(e: any) =>
                  handleCardFieldChange("ditherAlgorithm", e.target.value)
                }
                className="bg-slate-50 text-slate-800 px-2 py-1 rounded border border-slate-200 text-xs"
              >
                <option value="floyd-steinberg">Floyd-Steinberg 误差扩散</option>
                <option value="bayer-ordered">Bayer 8x8 有序点阵</option>
                <option value="threshold">高对比阈值 (Threshold)</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-600">对比度阈值 ({activeCard.contrastLevel}%)</span>
              <input
                type="range"
                min={20}
                max={80}
                value={activeCard.contrastLevel}
                onChange={(e) =>
                  handleCardFieldChange("contrastLevel", Number(e.target.value))
                }
                className="w-32 accent-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Text Content Editor */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-2.5 text-xs">
          <span className="font-bold text-slate-800 block border-b border-slate-100 pb-1.5">
            自定义墨水屏文字
          </span>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-600 block mb-1 text-[11px] font-medium">主标题 (姓名/主题)</label>
              <input
                type="text"
                value={activeCard.header}
                onChange={(e) => handleCardFieldChange("header", e.target.value)}
                className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border border-slate-200 focus:bg-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-slate-600 block mb-1 text-[11px] font-medium">状态徽标</label>
              <input
                type="text"
                value={activeCard.badgeStatus}
                onChange={(e) => handleCardFieldChange("badgeStatus", e.target.value)}
                className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border border-slate-200 focus:bg-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-600 block mb-1 text-[11px] font-medium">核心正文内容</label>
            <textarea
              rows={2}
              value={activeCard.mainText}
              onChange={(e) => handleCardFieldChange("mainText", e.target.value)}
              className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border border-slate-200 focus:bg-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-slate-600 block mb-1 text-[11px] font-medium">次级说明 / 待办提醒</label>
            <input
              type="text"
              value={activeCard.secondaryText}
              onChange={(e) => handleCardFieldChange("secondaryText", e.target.value)}
              className="w-full bg-slate-50 text-slate-900 p-1.5 rounded border border-slate-200 focus:bg-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
