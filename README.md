# Jyan AI Girlfriend

一个可部署到 GitHub Pages 的响应式 AI 陪伴 PWA，配套 Node.js API 后端。

## 项目结构

- `frontend/`：静态网页、动漫角色图、PWA、语音输入/朗读、聊天记录
- `backend/`：Node.js API，负责安全地调用 OpenAI 兼容聊天接口

## 先运行前端（本地演示模式）

进入 `frontend` 目录，用 VS Code 的 Live Server 启动，或运行：

```bash
python -m http.server 5500
```

访问 `http://localhost:5500`。未配置后端时使用本地演示回复，语音功能需在 HTTPS 或 localhost 环境中使用。

## 启动 AI 后端

```bash
cd backend
npm install
cp .env.example .env
```

编辑 `.env`，填写真实 API 密钥、模型和允许访问的前端域名。然后：

```bash
npm start
```

健康检查：`http://localhost:3000/api/health`

前端设置中填写 `https://你的后端域名/api/chat`。**API 密钥只放后端环境变量，绝不要放在前端代码或 GitHub 仓库。**

## GitHub Pages 部署前端

1. 将 `frontend` 文件夹里的内容上传到 GitHub 仓库根目录（或配置 Pages 指向对应目录）。
2. 仓库进入 Settings → Pages。
3. Source 选择 Deploy from a branch；选择 `main` 和 `/ (root)`，保存。
4. 等待部署完成，打开 Pages 地址。
5. 在网页设置中填入后端 `/api/chat` 地址，才能启用真实 AI 回复。

## 手机安装

用手机 Chrome/Edge/Safari 打开 HTTPS 网站。支持的浏览器可通过“添加到主屏幕”安装为 PWA。浏览器语音识别支持情况因系统和浏览器而异。

## 当前版本说明

- 动态角色采用呼吸/说话状态动画；当前是静态角色立绘，不是 Live2D 骨骼模型。
- 语音输入依赖浏览器 Web Speech API；语音朗读依赖 SpeechSynthesis。
- 聊天记录和偏好默认保存在当前设备浏览器，不会自动跨设备同步。
- 本版本没有账号系统、云端记忆数据库或推送通知。
- 生产环境请使用 HTTPS、限制 CORS 来源，并考虑鉴权、速率限制和隐私政策。
