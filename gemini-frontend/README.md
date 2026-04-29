# Gemini 前端调用 Demo

## 项目说明

这是一个纯前端页面，点击按钮即可调用：

`POST /v1beta/models/gemini-flash-latest:generateContent`

## 运行方式

你可以任选一种方式启动静态服务（请你自行执行）：

1. 使用 VSCode Live Server 打开 `index.html`
2. 或在项目目录执行：

```bash
python -m http.server 5500
```

然后访问：`http://localhost:5500`

## 注意

- 当前 `main.js` 中直接写入了 API Key，仅适合本地演示。
- 生产环境建议改成后端代理，避免泄露密钥。
