import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3003;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // 1. ASR & Speaker Diarization Enhancement
  app.post("/api/ai/diarize-asr", async (req, res) => {
    try {
      const ai = getGeminiClient();
      const { rawText, speakersHint, context } = req.body;

      if (!ai) {
        // Fallback mock formatting if no API key
        return res.json({
          success: true,
          formattedSegments: [
            {
              id: "seg-" + Date.now() + "-1",
              speaker: "Speaker 1 (主持人)",
              timestamp: "00:00:15",
              content: rawText || "会议正式开始，今天我们讨论工牌墨水屏交互与离线数据流。",
              tag: "议题发起"
            }
          ]
        });
      }

      const prompt = `你是一个「小跟班」智能工牌的语音ASR声纹区分与文本清洗助手。
请将以下语音识别原始文本（或语音转录草稿）按说话人声纹特征与对话轮次进行格式化，区分说话人（如：张总(PM)、李工(Tech)、王工(架构)、客户等），并标记时间节点和发言意图（如：决议、待办、提问、汇报）。

已知参会人/声纹提示：${JSON.stringify(speakersHint || ["Speaker 1 (主讲人)", "Speaker 2 (技术代表)", "Speaker 3 (产品经理)"])}
会议背景上下文：${context || "小跟班会议记录"}

原始语音文本：
"""
${rawText}
"""

请严格以JSON格式输出，结构如下：
{
  "segments": [
    {
      "speaker": "说话人姓名/角色",
      "timestamp": "00:01:23",
      "content": "规范化后的说话内容，修正错别字与口语倒装",
      "tag": "观点/决议/待办/疑问/汇报",
      "importance": "high/medium/low"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "{}";
      const parsed = JSON.parse(text);
      res.json({ success: true, segments: parsed.segments || [] });
    } catch (err: any) {
      console.error("Diarize ASR error:", err);
      res.status(500).json({ error: err.message || "Failed to diarize ASR text" });
    }
  });

  // 2. Meeting Summarization
  app.post("/api/ai/summarize", async (req, res) => {
    try {
      const ai = getGeminiClient();
      const { transcripts, images, meetingTitle, templateType } = req.body;

      const transcriptText = Array.isArray(transcripts)
        ? transcripts.map((t: any) => `[${t.timestamp || ""}] ${t.speaker || "发言人"}: ${t.content || ""}`).join("\n")
        : String(transcripts || "");

      if (!ai) {
        return res.json({
          success: true,
          summary: {
            title: meetingTitle || "小跟班项目协同会议",
            executiveSummary: "本次会议重点确认了小跟班在会议场景下的软硬件交互流程，包括ASR声纹识别、图文纪要与墨水屏下发逻辑。",
            keyPoints: [
              "确定小跟班采用低功耗蓝牙与Wi-Fi双模通信，支持离线存储与云端自动对齐。",
              "墨水屏支持动态名片、当前会议议程以及AI决议速记三种下发模板。",
              "图文纪要模块完成白板笔迹OCR与快照关联。"
            ],
            actionItems: [
              { task: "完善墨水屏Floyd-Steinberg抖动算法与点阵渲染", assignee: "李工", deadline: "本周五" },
              { task: "完成离线IndexedDB与服务端双向增量同步", assignee: "王工", deadline: "下周二" }
            ],
            decisions: ["第一版主打轻量化移动端协同，优先保障录音与墨水屏下发稳定性。"]
          }
        });
      }

      const prompt = `你是一名专业的「小跟班」高级会议纪要专家。请基于小跟班智能工牌记录的会议发言与现场快照，生成高度专业、结构清晰的会议纪要与摘要。

会议主题：${meetingTitle || "小跟班会议"}
模板类型：${templateType || "标准会议纪要"}

完整发言记录：
"""
${transcriptText}
"""

现场快照与图文备注数量：${images?.length || 0} 张

请严格以JSON格式输出：
{
  "title": "会议总结标题",
  "executiveSummary": "100-200字的高管速览总结",
  "keyPoints": ["核心要点1", "核心要点2", "核心要点3"],
  "actionItems": [
    { "task": "具体待办任务", "assignee": "负责人", "deadline": "预计截止时间", "priority": "high/medium/low" }
  ],
  "decisions": ["会议达成的重要决议1", "重要决议2"],
  "visualInsights": ["如果有结合现场照片的图文洞察，列出要点"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json({ success: true, summary: parsed });
    } catch (err: any) {
      console.error("Summarize error:", err);
      res.status(500).json({ error: err.message || "Failed to summarize meeting" });
    }
  });

  // 3. Multi-language Translation
  app.post("/api/ai/translate", async (req, res) => {
    try {
      const ai = getGeminiClient();
      const { text, targetLanguage, sourceLanguage } = req.body;

      const LANG_NAME_MAP: Record<string, string> = {
        auto: "自动检测语言",
        zh: "中文",
        en: "英语",
        ja: "日语",
        ko: "韩语",
        de: "德语",
        fr: "法语",
        es: "西班牙语",
        ru: "俄语",
      };

      const sourceCode = sourceLanguage || "auto";
      const targetCode = targetLanguage || "en";
      const sourceName = LANG_NAME_MAP[sourceCode] || sourceCode;
      const targetName = LANG_NAME_MAP[targetCode] || targetCode;

      if (!ai) {
        const targetLabel = targetCode.toUpperCase();
        const rawText = String(text || "");
        const lines = rawText.split("\n");
        const translatedLines = lines.map((line) => {
          const match = line.match(/^(\[\d+\]\s*)(.*)$/);
          if (match) {
            return `${match[1]}[${targetLabel}] ${match[2]}`;
          }
          return line.trim() ? `[${targetLabel}] ${line}` : line;
        });

        return res.json({
          success: true,
          translatedText: translatedLines.join("\n"),
          sourceLanguage: sourceCode,
          targetLanguage: targetCode,
        });
      }

      const prompt = `请将以下内容从 ${sourceName} 精确翻译为 ${targetName}。保持专业商务与技术术语准确，格式与标点自然。
如果原文包含类似 [0]、[1] 的行号前缀，请逐行对应翻译并原样保留每行开头的 [0]、[1] 前缀。
仅输出翻译后的文本内容，不要包含任何额外说明或解释。

原文：
"""
${text}
"""`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      res.json({
        success: true,
        translatedText: response.text?.trim() || text,
        sourceLanguage: sourceCode,
        targetLanguage: targetCode,
      });
    } catch (err: any) {
      console.error("Translate error:", err);
      res.status(500).json({ error: err.message || "Failed to translate" });
    }
  });

  // 4. Image / Whiteboard Analysis & Vision OCR
  app.post("/api/ai/analyze-image", async (req, res) => {
    try {
      const ai = getGeminiClient();
      const { imageBase64, mimeType, prompt: userPrompt } = req.body;

      if (!ai || !imageBase64) {
        return res.json({
          success: true,
          analysis: {
            title: "现场快照分析",
            ocrText: "架构设计与接口协议规范：1. ASR 2. E-ink 3. Cloud Sync",
            description: "小跟班摄像头捕获的白板草图，包含系统数据流转与三个核心模块划分。",
            tags: ["系统架构", "白板讨论", "核心模块"]
          }
        });
      }

      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      const imagePart = {
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: cleanBase64,
        },
      };

      const prompt = `${userPrompt || "请深度分析工牌摄像头拍摄的这张现场照片（可能是白板图、PPT幻灯片、产品原型或参会现场），提取其中的文字/手写字、结构图信息，并生成结构化图文纪要摘要。"}

请以JSON格式输出：
{
  "title": "图片简要标题",
  "ocrText": "识别出的完整板书/文字内容",
  "description": "画面内容与结构图核心含义深度解读",
  "tags": ["标签1", "标签2", "标签3"],
  "actionItemHint": "如果识别出任何待办事项或分配，写在这里"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: { parts: [imagePart, { text: prompt }] },
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json({ success: true, analysis: parsed });
    } catch (err: any) {
      console.error("Analyze image error:", err);
      res.status(500).json({ error: err.message || "Failed to analyze image" });
    }
  });

  // 5. Generate E-ink Screen Layout & Artwork Content
  app.post("/api/ai/generate-eink-content", async (req, res) => {
    try {
      const ai = getGeminiClient();
      const { template, attendeeInfo, meetingContext, customPrompt } = req.body;

      if (!ai) {
        return res.json({
          success: true,
          einkCard: {
            header: attendeeInfo?.name || "张明 / 项目总监",
            subHeader: attendeeInfo?.department || "AI 智能硬件研发部",
            mainText: meetingContext?.topic || "当前议题：小跟班 V1 架构评审",
            secondaryText: "状态：会议中 · 录音中",
            footer: "Next: 15:30 客户联调",
            qrContent: "https://smartbadge.ai/user/" + (attendeeInfo?.id || "001"),
            styleMode: "mono_high_contrast"
          }
        });
      }

      const prompt = `你是一个专为墨水屏（E-ink Electronic Paper 2.9寸/4.2寸黑白双色/三色高对比度）设计显示内容的AI排版助手。
墨水屏要求文字简练有力、重点突出、信息层级极强，适合电子工牌与随身胸牌佩戴展示。

模板类型：${template || "badge_namecard"}
人员信息：${JSON.stringify(attendeeInfo || {})}
当前会议上下文：${JSON.stringify(meetingContext || {})}
用户自定义需求：${customPrompt || "生成适合墨水屏展示的小跟班名片与议程状态"}

请以JSON格式输出：
{
  "header": "大字标题（如 姓名/公司）",
  "subHeader": "副标题（如 职位/部门）",
  "badgeStatus": "状态徽标（如 [在线会议中] / [请勿打扰] / [主讲人]）",
  "mainText": "核心正文（如 正在研讨：墨水屏动态刷新架构）",
  "secondaryText": "辅助信息（如 待办：产出架构图 / 剩余时间：25min）",
  "footer": "底部标识（如 小跟班 AI · ID: #8821）",
  "qrContent": "二维码包含的信息或链接",
  "graphicStyle": "minimal_card / tech_dither / retro_pixel / agenda_list"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json({ success: true, einkCard: parsed });
    } catch (err: any) {
      console.error("Generate E-ink content error:", err);
      res.status(500).json({ error: err.message || "Failed to generate E-ink content" });
    }
  });

  // 6. Report Export Template Generator
  app.post("/api/ai/generate-report", async (req, res) => {
    try {
      const ai = getGeminiClient();
      const { templateId, meetingData, customSectionPrompt } = req.body;

      if (!ai) {
        return res.json({
          success: true,
          markdown: `# ${meetingData?.title || "会议纪要报告"}\n\n**时间**: ${new Date().toLocaleDateString()}\n**参会人**: ${meetingData?.attendees?.join(", ") || "全员"}\n\n## 一、会议核心概述\n本次会议针对小跟班全流程记录与墨水屏下发机制进行了深度探讨。\n\n## 二、核心决策\n1. 确定离线存储优先机制\n2. 墨水屏支持一键预览与下发\n\n## 三、待办事项 (Action Items)\n- [ ] 李工：完成抖动算法调优\n- [ ] 王工：完成云端同步接口联调`,
        });
      }

      const prompt = `请根据以下会议综合数据与指定的报告模板，生成一份专业、排版精美、可直接用于商务发邮件或技术归档的完整 Markdown 会议报告。

报告模板ID：${templateId || "standard_business"}
自定义补充要求：${customSectionPrompt || "无"}

会议数据：
"""
${JSON.stringify(meetingData, null, 2)}
"""

输出要求：
1. 采用标准的 Markdown 格式。
2. 包含元数据（时间、地点、参会人员、记录设备：小跟班 Pro）。
3. 结构包含：执行摘要、发言研讨脉络（结合声纹说话人）、图文快照重点分析、关键决议清单、待办分派表格（任务/负责人/截止期/优先级）。
4. 语言严谨得体。`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      res.json({
        success: true,
        markdown: response.text || ""
      });
    } catch (err: any) {
      console.error("Generate report error:", err);
      res.status(500).json({ error: err.message || "Failed to generate report" });
    }
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          port: 24680,
        },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`小跟班 (SmartBadge AI) Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
