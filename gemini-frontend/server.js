import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setDefaultResultOrder } from "node:dns";

const app = express();
const port = Number(process.env.PORT) || 5500;
const geminiApiKey = process.env.GEMINI_API_KEY;
const geminiBaseUrl =
  process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com";
const requestTimeoutMs = Number(process.env.GEMINI_TIMEOUT_MS) || 15000;

// Some Windows networks resolve to unreachable IPv6 first.
setDefaultResultOrder("ipv4first");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static(__dirname));

app.post("/api/chat", async (req, res) => {
  const prompt = req.body?.prompt?.trim();
  if (!prompt) {
    return res.status(400).json({ error: { message: "prompt 不能为空" } });
  }

  if (!geminiApiKey) {
    return res.status(500).json({ error: { message: "缺少 GEMINI_API_KEY" } });
  }

  try {
    const response = await fetch(
      `${geminiBaseUrl}/v1beta/models/gemini-flash-latest:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": geminiApiKey
        },
        signal: AbortSignal.timeout(requestTimeoutMs),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || "Gemini 调用失败";
      return res.status(response.status).json({ error: { message } });
    }

    return res.json(data);
  } catch (error) {
    const causeCode =
      error &&
      typeof error === "object" &&
      "cause" in error &&
      error.cause &&
      typeof error.cause === "object" &&
      "code" in error.cause
        ? String(error.cause.code)
        : "";

    const timeoutMessage =
      (error instanceof Error && error.name === "TimeoutError") ||
      causeCode === "UND_ERR_CONNECT_TIMEOUT"
        ? "请求 Gemini 超时，请检查网络是否可访问 Google API（或配置 GEMINI_BASE_URL 为代理地址）"
        : null;

    return res.status(500).json({
      error: {
        message:
          timeoutMessage ||
          (error instanceof Error ? error.message : "服务内部错误")
      }
    });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
