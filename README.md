# Claude Chat

基于 Anthropic API 的 Claude 网页聊天应用，支持流式对话和 Markdown 渲染。

## 项目特色

- **流式输出** — Claude 回复逐字实时显示，无需等待完整响应
- **Markdown 渲染** — 支持代码块（语法高亮）、行内代码、粗体等格式
- **多轮对话** — 自动维护会话上下文，Claude 记忆完整对话历史
- **深色主题** — 简洁现代的深色 UI，减少视觉疲劳
- **一键清空** — 随时开始新对话，清除上下文
- **快捷键** — Enter 发送消息，Shift+Enter 换行

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/cicadaas-design/claude-chat.git
cd claude-chat
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置 API Key

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的 Anthropic API Key：

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

> 前往 [Anthropic Console](https://console.anthropic.com/) 获取 API Key。

### 4. 启动服务

```bash
npm start
```

浏览器打开 [http://localhost:3000](http://localhost:3000) 即可使用。

### 自定义端口

```bash
PORT=8080 npm start
```

## 技术栈

- **后端** — Node.js + Express，代理 API 请求保护密钥安全
- **前端** — 原生 HTML/CSS/JS，无框架依赖，轻量快速
- **API** — Anthropic Claude API，Server-Sent Events 流式传输

## 项目结构

```
├── server.js          # Express 后端，处理 /api/chat 请求
├── package.json       # 项目配置和依赖
├── .env.example       # 环境变量模板
└── public/
    ├── index.html     # 聊天界面
    ├── style.css      # 样式文件
    └── app.js         # 前端逻辑（消息管理、Markdown 渲染）
```

## License

MIT
