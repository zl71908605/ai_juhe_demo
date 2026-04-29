import "dotenv/config";
import axios from "axios";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setDefaultResultOrder } from "node:dns";

const app = express();
const port = Number(process.env.PORT) || 5500;
const geminiApiKey = process.env.GEMINI_API_KEY;
const geminiBaseUrl =
  process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com";
const requestTimeoutMs = Number(process.env.GEMINI_TIMEOUT_MS) || 45000;
const maxRetries = Number(process.env.GEMINI_RETRY_TIMES) || 2;
const retryDelayMs = Number(process.env.GEMINI_RETRY_DELAY_MS) || 1200;
const proxyUrl = process.env.GEMINI_PROXY_URL || process.env.HTTPS_PROXY || "";

// Some Windows networks resolve to unreachable IPv6 first.
setDefaultResultOrder("ipv4first");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static(__dirname));

const parsedProxy = proxyUrl ? new URL(proxyUrl) : null;
const axiosProxy =
  parsedProxy &&
  parsedProxy.hostname &&
  Number.isFinite(Number(parsedProxy.port || "80"))
    ? {
        protocol: parsedProxy.protocol.replace(":", ""),
        host: parsedProxy.hostname,
        port: Number(parsedProxy.port || "80")
      }
    : undefined;

const geminiClient = axios.create({
  baseURL: geminiBaseUrl,
  timeout: requestTimeoutMs,
  proxy: axiosProxy || false,
  validateStatus: () => true
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTimeoutError(error) {
  const code = axios.isAxiosError(error) ? error.code || "" : "";
  return (
    code === "ECONNABORTED" ||
    code === "ETIMEDOUT" ||
    code === "ECONNRESET"
  );
}

app.get("/health", (_req, res) => {
  return res.json({
    status: "ok",
    service: "gemini-nodejs-fullstack-demo"
  });
});

app.post("/api/chat", async (req, res) => {
  const prompt = req.body?.prompt?.trim();
  if (!prompt) {
    return res.status(400).json({ error: { message: "prompt 不能为空" } });
  }

  if (!geminiApiKey) {
    return res.status(500).json({ error: { message: "缺少 GEMINI_API_KEY" } });
  }

  try {
    let response = null;
    let data;
    let lastError = null;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      try {
        response = await geminiClient.post(
          "/v1beta/models/gemini-flash-latest:generateContent",
          {
            contents: [{ parts: [{ text: prompt }] }]
          },
          {
            headers: {
              "Content-Type": "application/json",
              "X-goog-api-key": geminiApiKey
            }
          }
        );
        break;
      } catch (error) {
        lastError = error;
        const canRetry = isTimeoutError(error) && attempt < maxRetries;
        if (!canRetry) {
          throw error;
        }
        await sleep(retryDelayMs * (attempt + 1));
      }
    }

    if (!response) {
      throw lastError || new Error("Gemini 请求失败");
    }

    data = response.data;
    if (response.status < 200 || response.status >= 300) {
      const message = data?.error?.message || "Gemini 调用失败";
      return res.status(response.status || 500).json({ error: { message } });
    }

    return res.json(data);
  } catch (error) {
    const timeoutMessage = isTimeoutError(error)
      ? "请求 Gemini 超时，请检查网络是否可访问 Google API（可配置 GEMINI_PROXY_URL 或 GEMINI_BASE_URL 为代理地址）"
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
