# Gemini Node.js 全栈 Demo

## 项目说明

这是一个 Node.js + 前端页面的演示项目。前端请求后端接口，由后端调用：

`POST /api/chat`

## 运行方式

1. 安装依赖：

```bash
npm install
```

2. 启动服务：

```bash
npm start
```

然后访问：`http://localhost:5500`

健康检查：`GET /health`

## 注意

- 请在 `.env` 中配置 `GEMINI_API_KEY`。
- `PORT` 可选，默认 `5500`。
- Google 网络不稳定时，建议配置以下参数：
  - `GEMINI_TIMEOUT_MS`：单次请求总超时（默认 `45000`）
  - `GEMINI_CONNECT_TIMEOUT_MS`：TCP 连接超时（默认 `20000`）
  - `GEMINI_RETRY_TIMES`：超时自动重试次数（默认 `2`）
  - `GEMINI_RETRY_DELAY_MS`：重试间隔毫秒（默认 `1200`，按重试次数递增）
  - `GEMINI_PROXY_URL`：代理地址（也兼容 `HTTPS_PROXY`），例如 `http://127.0.0.1:7890`
  - `GEMINI_BASE_URL`：反向代理地址（可选，默认官方域名）
