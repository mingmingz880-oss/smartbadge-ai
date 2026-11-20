import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Check,
  Pen,
  Highlighter,
  Square,
  ArrowUpRight,
  Type,
  RotateCcw,
  Sparkles,
  Download,
  Tag,
  Palette,
} from "lucide-react";
import { CapturedImage, ImageAnnotation } from "../types";

interface ImageAnnotatorModalProps {
  image: CapturedImage;
  onSave: (updatedImage: CapturedImage) => void;
  onClose: () => void;
}

type ToolMode = "pen" | "highlighter" | "rect" | "arrow" | "text";

const COLOR_PALETTE = [
  { label: "红色", hex: "#EF4444" },
  { label: "黄色", hex: "#F59E0B" },
  { label: "绿色", hex: "#10B981" },
  { label: "蓝色", hex: "#3B82F6" },
  { label: "紫色", hex: "#8B5CF6" },
  { label: "白色", hex: "#FFFFFF" },
];

export const ImageAnnotatorModal: React.FC<ImageAnnotatorModalProps> = ({
  image,
  onSave,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [currentTool, setCurrentTool] = useState<ToolMode>("pen");
  const [currentColor, setCurrentColor] = useState("#EF4444");
  const [lineWidth, setLineWidth] = useState(3);
  const [textInput, setTextInput] = useState("");
  const [showTextInput, setShowTextInput] = useState(false);
  const [textCoords, setTextCoords] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const [annotations, setAnnotations] = useState<ImageAnnotation[]>(image.annotations || []);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<{ x: number; y: number }[]>([]);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);

  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [aiOcrResult, setAiOcrResult] = useState(image.ocrText || "");
  const [aiTitle, setAiTitle] = useState(image.title || "");
  const [aiDescription, setAiDescription] = useState(image.description || "");

  // Base image
  const baseImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = image.dataUrl;
    img.onload = () => {
      baseImgRef.current = img;
      redrawAll();
    };
  }, [image.dataUrl]);

  const redrawAll = () => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImgRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const baseImg = baseImgRef.current;
    canvas.width = baseImg.width || 640;
    canvas.height = baseImg.height || 380;

    // Draw base image
    ctx.drawImage(baseImg, 0, 0, canvas.width, canvas.height);

    // Draw all stored annotations
    annotations.forEach((ann) => {
      ctx.save();
      ctx.strokeStyle = ann.color;
      ctx.fillStyle = ann.color;
      ctx.lineWidth = ann.lineWidth || 3;

      if (ann.type === "pen" && ann.points && ann.points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(ann.points[0].x, ann.points[0].y);
        for (let i = 1; i < ann.points.length; i++) {
          ctx.lineTo(ann.points[i].x, ann.points[i].y);
        }
        ctx.stroke();
      } else if (ann.type === "highlighter" && ann.points && ann.points.length > 1) {
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ann.points[0].x, ann.points[0].y);
        for (let i = 1; i < ann.points.length; i++) {
          ctx.lineTo(ann.points[i].x, ann.points[i].y);
        }
        ctx.stroke();
      } else if (ann.type === "rect" && ann.x !== undefined && ann.y !== undefined) {
        ctx.strokeRect(ann.x, ann.y, ann.width || 50, ann.height || 50);
      } else if (ann.type === "arrow" && ann.points && ann.points.length >= 2) {
        const p1 = ann.points[0];
        const p2 = ann.points[ann.points.length - 1];
        drawArrow(ctx, p1.x, p1.y, p2.x, p2.y);
      } else if (ann.type === "text" && ann.text && ann.x !== undefined && ann.y !== undefined) {
        ctx.font = "bold 16px sans-serif";
        // Background badge behind text for legibility
        const metrics = ctx.measureText(ann.text);
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillRect(ann.x - 4, ann.y - 16, metrics.width + 8, 22);
        ctx.fillStyle = ann.color;
        ctx.fillText(ann.text, ann.x, ann.y);
      }
      ctx.restore();
    });
  };

  const drawArrow = (
    ctx: CanvasRenderingContext2D,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number
  ) => {
    const headLen = 14;
    const angle = Math.atan2(toY - fromY, toX - fromX);

    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(
      toX - headLen * Math.cos(angle - Math.PI / 6),
      toY - headLen * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      toX - headLen * Math.cos(angle + Math.PI / 6),
      toY - headLen * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
  };

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = 0;
    let clientY = 0;

    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handleStartDraw = (e: any) => {
    const coords = getCanvasCoords(e);

    if (currentTool === "text") {
      setTextCoords(coords);
      setShowTextInput(true);
      return;
    }

    setIsDrawing(true);
    setStartPoint(coords);
    setCurrentPoints([coords]);
  };

  const handleMoveDraw = (e: any) => {
    if (!isDrawing || !startPoint) return;
    const coords = getCanvasCoords(e);

    if (currentTool === "pen" || currentTool === "highlighter") {
      setCurrentPoints((prev) => [...prev, coords]);

      // Immediate draw
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (ctx) {
        ctx.save();
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentTool === "highlighter" ? 14 : lineWidth;
        if (currentTool === "highlighter") ctx.globalAlpha = 0.4;
        ctx.lineCap = "round";
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();
        ctx.restore();
      }
    }
  };

  const handleEndDraw = (e: any) => {
    if (!isDrawing || !startPoint) return;
    setIsDrawing(false);

    let newAnn: ImageAnnotation | null = null;
    const endPoint = currentPoints[currentPoints.length - 1] || startPoint;

    if (currentTool === "pen" || currentTool === "highlighter") {
      newAnn = {
        id: "ann-" + Date.now(),
        type: currentTool,
        color: currentColor,
        lineWidth: currentTool === "highlighter" ? 14 : lineWidth,
        points: currentPoints,
      };
    } else if (currentTool === "rect") {
      const width = endPoint.x - startPoint.x;
      const height = endPoint.y - startPoint.y;
      newAnn = {
        id: "ann-" + Date.now(),
        type: "rect",
        color: currentColor,
        lineWidth,
        x: width < 0 ? endPoint.x : startPoint.x,
        y: height < 0 ? endPoint.y : startPoint.y,
        width: Math.abs(width),
        height: Math.abs(height),
      };
    } else if (currentTool === "arrow") {
      newAnn = {
        id: "ann-" + Date.now(),
        type: "arrow",
        color: currentColor,
        lineWidth,
        points: [startPoint, endPoint],
      };
    }

    if (newAnn) {
      setAnnotations((prev) => [...prev, newAnn!]);
    }
    setStartPoint(null);
    setCurrentPoints([]);
    setTimeout(() => redrawAll(), 20);
  };

  const handleAddTextAnnotation = () => {
    if (!textInput.trim()) {
      setShowTextInput(false);
      return;
    }
    const newAnn: ImageAnnotation = {
      id: "ann-" + Date.now(),
      type: "text",
      color: currentColor,
      x: textCoords.x,
      y: textCoords.y,
      text: textInput.trim(),
    };
    setAnnotations((prev) => [...prev, newAnn]);
    setTextInput("");
    setShowTextInput(false);
    setTimeout(() => redrawAll(), 20);
  };

  const handleUndo = () => {
    setAnnotations((prev) => prev.slice(0, -1));
    setTimeout(() => redrawAll(), 20);
  };

  const handleAiVisionAnalyze = async () => {
    setIsAnalyzingAi(true);
    try {
      const res = await fetch("/api/ai/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: image.annotatedDataUrl || image.dataUrl,
          prompt: "请深度识别这张「小跟班」智能工牌现场快照中的手写白板文字、架构图逻辑，并输出结构化纪要洞察。",
        }),
      });

      const data = await res.json();
      if (data.success && data.analysis) {
        setAiOcrResult(data.analysis.ocrText || "");
        setAiTitle(data.analysis.title || image.title);
        setAiDescription(data.analysis.description || "");
      }
    } catch (err) {
      console.error("AI Vision Analyze error:", err);
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  const handleSaveAndClose = () => {
    const canvas = canvasRef.current;
    const finalDataUrl = canvas ? canvas.toDataURL("image/jpeg", 0.9) : image.dataUrl;

    const updated: CapturedImage = {
      ...image,
      title: aiTitle,
      ocrText: aiOcrResult,
      description: aiDescription,
      annotations,
      annotatedDataUrl: finalDataUrl,
    };

    onSave(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex flex-col justify-between overflow-hidden">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 p-3 flex items-center justify-between shadow-2xs">
        <div className="flex items-center space-x-2">
          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg bg-slate-100 hover:bg-slate-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-slate-900">图文标注与白板 OCR</span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            id="btn-ai-vision-ocr"
            onClick={handleAiVisionAnalyze}
            disabled={isAnalyzingAi}
            className="flex items-center space-x-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 disabled:opacity-50 text-xs px-2.5 py-1.5 rounded-lg transition font-bold"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAnalyzingAi ? "animate-spin" : "text-blue-600"}`} />
            <span>{isAnalyzingAi ? "AI 识别中..." : "AI 白板提取"}</span>
          </button>

          <button
            id="btn-save-annotation"
            onClick={handleSaveAndClose}
            className="flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white text-xs px-3.5 py-1.5 rounded-lg font-semibold transition shadow-xs"
          >
            <Check className="w-3.5 h-3.5" />
            <span>保存</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div
        ref={containerRef}
        className="flex-1 flex flex-col items-center justify-center p-2 overflow-auto relative bg-slate-100/90"
      >
        <div className="relative border-2 border-slate-300 rounded-lg overflow-hidden shadow-lg max-w-full bg-white">
          <canvas
            ref={canvasRef}
            onMouseDown={handleStartDraw}
            onMouseMove={handleMoveDraw}
            onMouseUp={handleEndDraw}
            onTouchStart={handleStartDraw}
            onTouchMove={handleMoveDraw}
            onTouchEnd={handleEndDraw}
            className="touch-none cursor-crosshair max-h-[55vh] w-auto object-contain"
          />

          {/* Text Input Overlay */}
          {showTextInput && (
            <div className="absolute top-4 left-4 right-4 bg-white/95 backdrop-blur-xs p-3 rounded-xl border-2 border-blue-500 shadow-2xl flex items-center space-x-2 z-20">
              <input
                type="text"
                value={textInput}
                autoFocus
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddTextAnnotation();
                }}
                placeholder="输入标注文字（如：重点决议）..."
                className="flex-1 bg-slate-50 text-slate-900 text-xs px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:bg-white focus:border-blue-500"
              />
              <button
                onClick={handleAddTextAnnotation}
                className="bg-blue-600 text-white text-xs px-3 py-1.5 rounded-lg font-bold shadow-xs"
              >
                添加
              </button>
            </div>
          )}
        </div>

        {/* OCR Result Pill (if available) */}
        {aiOcrResult && (
          <div className="w-full max-w-md mt-2 bg-white/95 border border-slate-200 p-2.5 rounded-xl text-xs space-y-1 shadow-2xs">
            <span className="text-[10px] text-blue-700 font-bold uppercase">
              AI 提取板书与结构:
            </span>
            <p className="text-slate-700 font-mono text-[11px] leading-relaxed line-clamp-3">
              {aiOcrResult}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Tool Bar */}
      <div className="bg-white border-t border-slate-200 p-3 space-y-2.5 shadow-md">
        {/* Colors & Undo */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {COLOR_PALETTE.map((c) => (
              <button
                key={c.hex}
                onClick={() => setCurrentColor(c.hex)}
                className={`w-6 h-6 rounded-full border-2 transition ${
                  currentColor === c.hex
                    ? "border-blue-600 scale-110 shadow-md ring-2 ring-blue-300"
                    : "border-slate-300 opacity-90"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <button
            onClick={handleUndo}
            disabled={annotations.length === 0}
            className="flex items-center space-x-1 text-slate-600 hover:text-slate-900 disabled:opacity-30 text-xs px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded border border-slate-200 transition font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>撤销</span>
          </button>
        </div>

        {/* Tool Selectors */}
        <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setCurrentTool("pen")}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center space-x-1 transition ${
              currentTool === "pen" ? "bg-blue-600 text-white font-bold shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Pen className="w-3.5 h-3.5" />
            <span>画笔</span>
          </button>
          <button
            onClick={() => setCurrentTool("highlighter")}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center space-x-1 transition ${
              currentTool === "highlighter"
                ? "bg-blue-600 text-white font-bold shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Highlighter className="w-3.5 h-3.5" />
            <span>荧光笔</span>
          </button>
          <button
            onClick={() => setCurrentTool("rect")}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center space-x-1 transition ${
              currentTool === "rect" ? "bg-blue-600 text-white font-bold shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Square className="w-3.5 h-3.5" />
            <span>矩形框</span>
          </button>
          <button
            onClick={() => setCurrentTool("arrow")}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center space-x-1 transition ${
              currentTool === "arrow" ? "bg-blue-600 text-white font-bold shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>箭头</span>
          </button>
          <button
            onClick={() => setCurrentTool("text")}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center space-x-1 transition ${
              currentTool === "text" ? "bg-blue-600 text-white font-bold shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>文字</span>
          </button>
        </div>
      </div>
    </div>
  );
};
