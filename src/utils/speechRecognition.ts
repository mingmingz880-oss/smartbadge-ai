// Web Speech API and Audio Meter utilities

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: {
        transcript: string;
      };
    };
  };
}

export class BrowserSpeechManager {
  private recognition: any = null;
  private isListening = false;
  private onResultCallback: ((text: string, isFinal: boolean) => void) | null = null;
  private onErrorCallback: ((err: any) => void) | null = null;

  constructor() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = "zh-CN";

        this.recognition.onresult = (event: SpeechRecognitionEvent) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }

          if (this.onResultCallback) {
            if (finalTranscript) {
              this.onResultCallback(finalTranscript, true);
            } else if (interimTranscript) {
              this.onResultCallback(interimTranscript, false);
            }
          }
        };

        this.recognition.onerror = (event: any) => {
          console.warn("Speech recognition error:", event.error);
          if (this.onErrorCallback) {
            this.onErrorCallback(event.error);
          }
        };
      } catch (err) {
        console.warn("Could not instantiate SpeechRecognition:", err);
      }
    }
  }

  public isSupported(): boolean {
    return !!this.recognition;
  }

  public start(
    onResult: (text: string, isFinal: boolean) => void,
    onError?: (err: any) => void
  ): boolean {
    this.onResultCallback = onResult;
    this.onErrorCallback = onError || null;

    if (!this.recognition) {
      return false;
    }

    try {
      this.recognition.start();
      this.isListening = true;
      return true;
    } catch (err) {
      console.warn("SpeechRecognition start failed:", err);
      return false;
    }
  }

  public stop(): void {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
      this.isListening = false;
    }
  }
}

/**
 * Capture snapshot from webcam or generate high-res SVG mockup frame
 */
export async function captureBadgeSnapshot(videoElement?: HTMLVideoElement | null): Promise<string> {
  if (videoElement && videoElement.videoWidth > 0 && videoElement.videoHeight > 0) {
    const canvas = document.createElement("canvas");
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoElement, 0, 0);
      return canvas.toDataURL("image/jpeg", 0.85);
    }
  }

  // Fallback: Generate realistic simulated badge snapshot with timestamp & whiteboard/meeting room layout
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 380;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background room tone
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, 640, 380);

  // Whiteboard area
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(40, 40, 560, 300);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 40, 560, 300);

  // Whiteboard drawing
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("小跟班 AI 会议白板 · 系统全景图", 60, 80);

  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 3;
  ctx.strokeRect(70, 110, 140, 80);
  ctx.fillStyle = "#1e40af";
  ctx.font = "14px sans-serif";
  ctx.fillText("1. 双麦 ASR 转写", 85, 145);
  ctx.fillText("声纹区分模块", 85, 170);

  ctx.strokeStyle = "#7c3aed";
  ctx.strokeRect(250, 110, 140, 80);
  ctx.fillStyle = "#6d28d9";
  ctx.fillText("2. 图文纪要结合", 265, 145);
  ctx.fillText("AI 视觉 OCR", 265, 170);

  ctx.strokeStyle = "#059669";
  ctx.strokeRect(430, 110, 140, 80);
  ctx.fillStyle = "#047857";
  ctx.fillText("3. 墨水屏下发", 445, 145);
  ctx.fillText("Floyd 抖动渲染", 445, 170);

  // Arrows
  ctx.fillStyle = "#0284c7";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("➔", 218, 155);
  ctx.fillText("➔", 398, 155);

  // Hand-drawn notes at bottom
  ctx.fillStyle = "#dc2626";
  ctx.font = "italic 15px sans-serif";
  ctx.fillText("★ 决议: 第一版突出移动端便携与声纹下发稳定性", 70, 235);
  ctx.fillStyle = "#475569";
  ctx.fillText(`快照时间: ${new Date().toLocaleTimeString("zh-CN")} | 设备: 小跟班 Pro #001`, 70, 310);

  return canvas.toDataURL("image/jpeg", 0.9);
}
