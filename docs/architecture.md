# 系统架构说明

## 整体架构

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)           │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐            │
│  │ 生成器页  │ │ 模板库页  │ │ 历史页    │            │
│  └─────┬────┘ └─────┬────┘ └─────┬────┘            │
│        └────────────┼────────────┘                  │
│                     │ Axios (HTTP)                   │
└─────────────────────┼───────────────────────────────┘
                      │
┌─────────────────────┼───────────────────────────────┐
│                     ▼  Backend (FastAPI)             │
│  ┌──────────────────────────────────────────────┐   │
│  │              API Layer (Routes)               │   │
│  │  /api/prompt  /api/templates  /api/history   │   │
│  └──────────────────┬───────────────────────────┘   │
│                     │                                │
│  ┌──────────────────▼───────────────────────────┐   │
│  │           Core Engine                        │   │
│  │  PromptEngine  AutoComplete  LLMRouter       │   │
│  └──────────────────┬───────────────────────────┘   │
│                     │                                │
│  ┌──────────────────▼───────────────────────────┐   │
│  │           Service Layer                       │   │
│  │  TemplateService  HistoryService              │   │
│  └──────────────────┬───────────────────────────┘   │
│                     │                                │
│  ┌──────────────────▼───────────────────────────┐   │
│  │           SQLAlchemy ORM (async)              │   │
│  │           SQLite Database                     │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

## 核心流程

### Prompt 生成流程

```
用户输入 → 表单校验 → PromptEngine.build_standard_prompt()
    → LLMRouter.get_model_strategy() → 模型优化
    → 返回生成结果 → 自动保存历史
```

### 模型优化策略

| 模型 | 优化策略 |
|------|---------|
| ChatGPT | 强化 SYSTEM 指令 + 末尾格式约束 |
| Claude | 安全声明前置 + XML 结构化 |
| DeepSeek | 思维链引导 + 逐步推理 |
| Gemini | 简洁指令化 |
| 自定义 | 通用优化策略 |

## 数据模型

```
prompt_templates
├── id (PK)
├── title
├── category
├── tags
├── prompt_text
├── model_target
├── created_at
└── updated_at

prompt_history
├── id (PK)
├── user_input (JSON)
├── generated_prompt
├── model_used
└── created_at
```

## 扩展预留

- Agent 系统扩展：可在 `core/` 下新增 agent_engine.py
- 多用户支持：可在 models 中新增 User 表
- 外部 LLM 调用：可在 llm_router.py 中接入真实 API
- Prompt 评分系统：可在 history 表新增 rating 字段
