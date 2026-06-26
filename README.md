<div align="center">

<img src="https://img.shields.io/badge/Prompt%20Engineering-Expert-6366f1?style=for-the-badge&logo=openai&logoColor=white" alt="Prompt Engineering"/>
<img src="https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python"/>
<img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI"/>
<img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
<img src="https://img.shields.io/badge/DeepSeek-API-4F46E5?style=for-the-badge&logo=deepseek&logoColor=white" alt="DeepSeek"/>
<img src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge" alt="License"/>

<br/>
<br/>

<h1>⚡ Prompt Lab</h1>
<h3>AI 驱动的 Prompt 工程实验平台</h3>

**让每个人都能写出 GPT / Claude / DeepSeek / Gemini 的高质量提示词**

</div>

---

## 🤔 你是否有这些痛点？

- ❌ 每次和 AI 对话都要重新想提示词，效率极低
- ❌ 写出的 Prompt 效果不稳定，不知道哪里出了问题
- ❌ 不知道不同模型（ChatGPT vs Claude vs DeepSeek）的 Prompt 写法有什么差异
- ❌ 高质量的 Prompt 用完就丢了，没法复用和管理
- ❌ 团队里每个人的 Prompt 水平参差不齐，好的经验无法沉淀

> **Prompt Lab 就是为了解决这些问题而生的。**

---

## ✨ 核心亮点

<table>
<tr>
<td width="50%">

### 🧠 AI 智能生成
不是简单的模板填空！内置的 **DeepSeek API 驱动引擎** 会以「Prompt 工程专家」的身份，深度理解你的需求，自动生成结构完整、专业可用的高质量 Prompt。

</td>
<td width="50%">

### 🎯 模型自适应优化
自动识别目标模型（GPT-4o / Claude 4 / DeepSeek / Gemini），应用对应的优化策略——结构化增强、思维链引导、安全约束、简洁指令化。

</td>
</tr>
<tr>
<td width="50%">

### 📚 32 条预置模板
覆盖 **代码审查、API 设计、安全审计、学术论文、算法解析、CTF 解题、商业分析、UX 诊断** 等真实场景，开箱即用。

</td>
<td width="50%">

### 💡 智能补全
输入角色自动推荐背景上下文，输入任务关键词自动补全约束规则——像 IDE 的自动补全一样好用。

</td>
</tr>
<tr>
<td width="50%">

### 🎨 科研平台级 UI
暗色侧边栏 + 统计驾驶舱 + 卡片化布局 + 终端风格代码展示，专业感拉满。

</td>
<td width="50%">

### 🔒 安全删除
所有删除操作需输入 `DELETE` 二次确认，防止手滑误删重要模板。

</td>
</tr>
</table>

---

## 🚀 3 分钟快速启动

### 前置条件
- Python 3.11+
- Node.js 18+
- DeepSeek API Key（[免费获取](https://platform.deepseek.com/)）

### 第一步：配置 API Key

```bash
# Windows PowerShell
$env:OPENAI_API_KEY = "你的DeepSeek API密钥"

# macOS / Linux
export OPENAI_API_KEY="你的DeepSeek API密钥"
```

### 第二步：启动后端

```bash
cd backend
pip install -r requirements.txt
python run.py
```

后端启动后访问 http://localhost:8000/docs 查看完整 API 文档。

### 第三步：启动前端

```bash
cd frontend
npm install
npm run dev
```

打开浏览器访问 **http://localhost:5173**，开始你的第一条 AI 生成 Prompt。

---

## 🏗️ 架构设计

```
┌─────────────────────────────────────────────────────────┐
│                    React 18 + Ant Design 5               │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ Prompt工作台 │  │  模板知识库   │  │   实验记录    │  │
│  └──────┬──────┘  └──────┬───────┘  └───────┬───────┘  │
│         └────────────────┼──────────────────┘           │
│                          │ Axios + Proxy                 │
└──────────────────────────┼──────────────────────────────┘
                           │
┌──────────────────────────┼──────────────────────────────┐
│                          ▼   FastAPI 后端                 │
│  ┌───────────────────────────────────────────────────┐  │
│  │  POST /api/prompt/generate  ← 核心生成接口        │  │
│  │  POST /api/prompt/auto-complete  ← 智能补全       │  │
│  │  GET/POST/PUT/DELETE /api/templates  ← 模板 CRUD  │  │
│  │  GET/DELETE /api/history  ← 历史记录              │  │
│  └──────────────────────┬────────────────────────────┘  │
│                         │                                │
│  ┌──────────────────────▼────────────────────────────┐  │
│  │              Prompt 生成引擎                       │  │
│  │  ┌──────────────┐  ┌──────────────────────────┐   │  │
│  │  │ LLM 智能生成  │  │  模板拼接（自动降级）     │   │  │
│  │  │ (DeepSeek API)│  │  (纯本地，无需 API)      │   │  │
│  │  └──────────────┘  └──────────────────────────┘   │  │
│  └──────────────────────┬────────────────────────────┘  │
│                         │                                │
│  ┌──────────────────────▼────────────────────────────┐  │
│  │          SQLite + SQLAlchemy (async)              │  │
│  │     prompt_templates  │  prompt_history           │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 📖 使用指南

### 生成一条高质量 Prompt（30 秒）

1. 在 **Prompt 工作台** 选择目标模型（ChatGPT / Claude / DeepSeek / Gemini）
2. 填写 AI 角色和任务（如：「Python 工程师」+「设计用户认证系统 API」）
3. 点击 **「智能补全」**——系统自动推荐上下文和约束
4. 点击 **「生成 Prompt」**——等待 3-5 秒，DeepSeek 为你生成专业级 Prompt
5. 点击 **「复制结果」**——拿去直接用！

### 管理和复用模板

- **模板知识库** 内置 32 条高质量模板，按分类筛选
- 支持 **新增 / 编辑 / 复制 / 删除** 全生命周期管理
- 点击任意卡片查看完整 Prompt 内容

### 回溯实验记录

- 每次生成自动保存到 **实验记录**
- 支持按时间线浏览、搜索、复制、删除

---

## 🛠️ 技术栈

| 层级 | 技术 | 选型理由 |
|------|------|----------|
| AI 引擎 | DeepSeek API (OpenAI 兼容) | 国产大模型，性价比高，API 稳定 |
| 后端框架 | FastAPI | 高性能异步 Python 框架，自带 OpenAPI 文档 |
| 数据库 | SQLite + SQLAlchemy 2.0 (async) | 零配置，单文件部署，异步 ORM |
| 前端框架 | React 18 + Vite | 极速 HMR，现代化开发体验 |
| UI 组件 | Ant Design 5 | 企业级设计规范，中文友好 |
| 数据校验 | Pydantic v2 | 类型安全，自动生成 JSON Schema |

---

## 📁 项目结构

```
PromptLab/
├── backend/                          # FastAPI 后端
│   ├── app/
│   │   ├── core/
│   │   │   ├── llm_client.py        # DeepSeek API 客户端 ★
│   │   │   ├── prompt_engine.py     # Prompt 生成引擎 ★
│   │   │   ├── auto_complete.py     # 智能补全规则
│   │   │   └── llm_router.py        # 模型优化策略路由
│   │   ├── api/                     # RESTful API 路由层
│   │   ├── db/                      # 数据库层（含 32 条种子数据）
│   │   ├── schemas/                 # Pydantic 数据模型
│   │   └── services/                # 业务逻辑层
│   └── run.py                       # 一键启动
├── frontend/                         # React 前端
│   ├── src/
│   │   ├── pages/                   # 3 个主页面
│   │   ├── components/              # 可复用组件库
│   │   ├── hooks/                   # 自定义 Hooks
│   │   └── api/                     # Axios 请求封装
│   └── vite.config.js               # 含 API 代理配置
└── database/
    └── init.sql                      # 数据库初始化 + 32 条预置模板
```

---

## 🔌 API 接口一览

| 方法 | 路径 | 说明 |
|------|------|------|
| `POST` | `/api/prompt/generate` | 🧠 AI 智能生成 Prompt |
| `POST` | `/api/prompt/auto-complete` | 💡 智能补全建议 |
| `GET` | `/api/templates` | 📋 模板列表（支持分类/标签/搜索） |
| `POST` | `/api/templates` | ➕ 创建模板 |
| `PUT` | `/api/templates/{id}` | ✏️ 更新模板 |
| `DELETE` | `/api/templates/{id}` | 🗑️ 删除模板 |
| `POST` | `/api/templates/{id}/copy` | 📋 复制模板 |
| `GET` | `/api/history` | 📜 历史记录列表 |
| `DELETE` | `/api/history/{id}` | 🗑️ 删除记录 |

---

## 🗺️ 路线图

- [x] AI 驱动的 Prompt 智能生成
- [x] 32 条预置模板知识库
- [x] GPT / Claude / DeepSeek / Gemini 四模型优化策略
- [x] 智能自动补全
- [x] 科研平台风格 UI
- [ ] 团队协作与模板共享
- [ ] Prompt A/B 测试与效果评分
- [ ] 浏览器插件一键导入
- [ ] 多语言 Prompt 翻译适配
- [ ] Docker 一键部署
- [ ] 接入更多模型（通义千问 / 文心一言 / Moonshot）

---

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本项目
2. 创建特性分支：`git checkout -b feature/amazing-feature`
3. 提交更改：`git commit -m 'feat: add amazing feature'`
4. 推送到分支：`git push origin feature/amazing-feature`
5. 提交 Pull Request

---

## ⭐ Star 历史

如果这个项目对你有帮助，请给一个 **Star** ⭐ 支持一下！

你的每一次 Star 都是我们持续改进的动力。

---

## 📄 许可证

本项目基于 MIT 许可证开源。详见 [LICENSE](LICENSE) 文件。

---

<div align="center">

**Built with ❤️ for the Prompt Engineering Community**

*让每一条 Prompt 都成为精品*

</div>
