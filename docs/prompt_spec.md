# Prompt 规范设计

## 标准 Prompt 结构

```
SYSTEM:
You are {role}

CONTEXT:
{context}

TASK:
{task}

CONSTRAINTS:
{constraints}

OUTPUT FORMAT:
{format}

EXAMPLE:
{example}
```

## 字段说明

| 字段 | 必填 | 说明 |
|------|------|------|
| role | ✅ | AI扮演的角色身份 |
| context | ❌ | 背景上下文信息 |
| task | ✅ | 具体任务描述 |
| constraints | ❌ | 约束规则 |
| output_format | ❌ | 输出格式要求 |
| example | ❌ | 输入/输出示例 |

## 模型适配策略

### ChatGPT (GPT-4o / GPT-4.1)
- 强化 SYSTEM 角色指令
- JSON 结构化输出优先
- 末尾重复格式要求增强记忆

### Claude (3.5 / 4)
- XML 标签包裹结构化内容
- 安全声明前置
- 长文本逻辑链接

### DeepSeek (Chat / Reasoner)
- Chain-of-Thought 引导
- "请逐步思考" 提示
- 自我验证要求

### Gemini
- 简洁标签命名
- 直接指令化
- 减少冗余描述
