"""DeepSeek API 客户端 — 使用 OpenAI 兼容接口调用大模型生成高质量 Prompt"""
import os
import json
import asyncio
from typing import Optional, Dict, Any
from openai import OpenAI


# ─── DeepSeek API 配置 ───
# 从环境变量读取 API Key（用户已内置为 OPENAI_API_KEY）
DEEPSEEK_API_KEY = os.getenv("OPENAI_API_KEY", "")
DEEPSEEK_BASE_URL = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
DEEPSEEK_MODEL = os.getenv("DEEPSEEK_MODEL", "deepseek-chat")  # deepseek-chat 或 deepseek-reasoner

# 初始化 OpenAI 客户端（指向 DeepSeek 兼容接口）
_client: Optional[OpenAI] = None


def get_client() -> OpenAI:
    """获取或创建 DeepSeek API 客户端（单例）"""
    global _client
    if _client is None:
        if not DEEPSEEK_API_KEY:
            raise ValueError(
                "环境变量 OPENAI_API_KEY 未设置！"
                "请在终端中执行: set OPENAI_API_KEY=你的API密钥"
            )
        _client = OpenAI(
            api_key=DEEPSEEK_API_KEY,
            base_url=DEEPSEEK_BASE_URL,
        )
    return _client


# ─── Prompt 工程专家的系统提示 ───
PROMPT_ENGINEER_SYSTEM = """你是一位世界顶级的 Prompt Engineering 专家。你的任务是：

根据用户提供的结构化需求（角色、任务、背景、约束、输出格式、示例），为指定的目标大模型生成一条完整、高质量、可直接使用的 Prompt。

## 你的工作流程

### 第一步：深度分析用户需求
- 理解用户想让 AI 扮演什么角色（role）
- 理解用户想让 AI 完成什么任务（task）
- 分析背景上下文（context）对 Prompt 设计的影响
- 分析约束条件（constraints）如何转化为 Prompt 指令
- 确定输出格式（output_format）如何嵌入 Prompt

### 第二步：根据目标模型选择优化策略
不同模型有不同的 Prompt 工程最佳实践：

**ChatGPT / GPT 系列：**
- 强化 SYSTEM 角色指令（详细描述角色身份和专业背景）
- 在 Prompt 末尾重复关键格式要求以增强记忆
- 使用 Markdown 结构化标记
- 对复杂任务使用分步骤指令（Step 1, Step 2...）

**Claude 系列：**
- 在开头设置安全边界和行为准则
- 使用 XML 标签包裹结构化内容（如 <thinking>, <answer>, <analysis>）
- 鼓励模型展示推理过程
- 使用详细、层次分明的指令

**DeepSeek 系列：**
- 添加思维链引导语（"请逐步思考"、"让我们一步步分析"）
- 强化推理验证要求（"请检查你的答案是否正确"）
- 对数学/代码任务要求展示中间步骤
- 使用 "让我们一步步分析" 作为推理起点

**Gemini 系列：**
- 使用简洁直接的指令风格
- 避免冗余的背景描述
- 直接说明期望的输出形式
- 对多模态任务前置说明

### 第三步：构建标准 Prompt 结构
按照以下结构组织 Prompt：

```
SYSTEM / ROLE DEFINITION:
[详细定义 AI 的角色、专业领域、行为准则、语气风格]

BACKGROUND / CONTEXT:
[任务背景、应用场景、相关约束]

TASK / OBJECTIVE:
[清晰、具体、可衡量的任务描述]

INSTRUCTIONS / CONSTRAINTS:
[具体的执行步骤、格式要求、禁止事项]

OUTPUT FORMAT:
[明确的输出格式规范和示例]

EXAMPLE (if available):
[输入/输出示例帮助模型理解期望]
```

### 第四步：输出你的最终作品
- 不要输出你的分析过程
- 不要输出你选择策略的原因
- 直接输出最终的、完整的、可直接复制使用的 Prompt
- Prompt 应该是自给自足的——即使用户不提供额外信息，AI 也能理解并执行

## 质量标准
- Prompt 应该包含所有必要的上下文，让 AI 无需猜测
- 指令应该清晰、具体、不含歧义
- 约束应该明确且可执行
- 输出格式应该有具体示例
- 语言应该专业但不过度复杂"""


def build_user_message(
    model_target: str,
    role: str,
    task: str,
    context: str = "",
    constraints: str = "",
    output_format: str = "Markdown",
    example: str = "",
) -> str:
    """构建发送给 Prompt 工程专家的用户消息"""
    parts = []
    parts.append("请为以下需求生成一个高质量 Prompt：")
    parts.append("")
    parts.append(f"【目标模型】{model_target}")
    parts.append(f"【AI 角色】{role}")

    if context.strip():
        parts.append(f"【背景上下文】{context.strip()}")

    parts.append(f"【具体任务】{task.strip()}")

    if constraints.strip():
        parts.append(f"【约束条件】{constraints.strip()}")

    parts.append(f"【输出格式】{output_format.strip()}")

    if example.strip():
        parts.append(f"【参考示例】{example.strip()}")

    parts.append("")
    parts.append("请直接输出最终的 Prompt，不要包含你的分析过程。确保 Prompt 完整、专业、可直接使用。")

    return "\n".join(parts)


async def generate_prompt_with_llm(
    model_target: str,
    role: str,
    task: str,
    context: str = "",
    constraints: str = "",
    output_format: str = "Markdown",
    example: str = "",
) -> Dict[str, Any]:
    """
    调用 DeepSeek API 让模型作为 Prompt 工程专家来生成高质量 Prompt

    Args:
        model_target: 目标模型（ChatGPT / Claude / DeepSeek / Gemini）
        role: AI 扮演角色
        task: 具体任务
        context: 背景上下文
        constraints: 约束规则
        output_format: 输出格式
        example: 输入/输出示例

    Returns:
        {
            "generated_prompt": str,      # 生成的完整 Prompt
            "optimization_notes": str,    # 优化说明
            "model_strategy": str,        # 使用的策略名称
            "method": str,                # "llm" 或 "template_fallback"
        }
    """
    from app.core.llm_router import get_model_strategy

    strategy = get_model_strategy(model_target)

    try:
        # 构建用户消息（告诉 LLM 需要生成什么样的 Prompt）
        user_message = build_user_message(
            model_target=model_target,
            role=role,
            task=task,
            context=context,
            constraints=constraints,
            output_format=output_format,
            example=example,
        )

        # 调用 DeepSeek API（在线程池中执行，避免阻塞事件循环）
        client = get_client()

        def _sync_api_call():
            """同步 API 调用（在线程池中执行）"""
            return client.chat.completions.create(
                model=DEEPSEEK_MODEL,
                messages=[
                    {"role": "system", "content": PROMPT_ENGINEER_SYSTEM},
                    {"role": "user", "content": user_message},
                ],
                temperature=0.7,      # 适中的创造性
                max_tokens=4096,      # 足够生成完整的 Prompt
                top_p=0.9,
            )

        response = await asyncio.to_thread(_sync_api_call)

        # 提取 LLM 生成的 Prompt
        generated = response.choices[0].message.content

        # 构建优化说明
        optimization_notes = (
            f"[LLM] 由 DeepSeek ({DEEPSEEK_MODEL}) 作为 Prompt 工程专家智能生成\n"
            f"[策略] {strategy['name']}: {strategy['description']}\n"
            f"[Token] 输入: {response.usage.prompt_tokens} | 输出: {response.usage.completion_tokens} | "
            f"总计: {response.usage.total_tokens}"
        )

        return {
            "generated_prompt": generated.strip(),
            "optimization_notes": optimization_notes,
            "model_strategy": strategy["name"],
            "method": "llm",
        }

    except Exception as e:
        # ─── API 调用失败时的降级方案 ───
        error_msg = str(e)
        print(f"[WARN] LLM 调用失败，降级为模板拼接: {error_msg}")

        # 使用原有的模板拼接方法作为降级
        from app.core.prompt_engine import build_standard_prompt, apply_model_optimization

        standard_prompt = build_standard_prompt(
            role=role, task=task, context=context,
            constraints=constraints, output_format=output_format, example=example,
        )
        optimized_prompt, opt_notes = apply_model_optimization(
            prompt=standard_prompt, model_target=model_target, role=role,
        )

        fallback_notes = (
            f"[降级模式] LLM API 不可用: {error_msg}\n"
            f"[使用模板拼接生成]\n"
            f"{opt_notes}"
        )

        return {
            "generated_prompt": optimized_prompt,
            "optimization_notes": fallback_notes,
            "model_strategy": strategy["name"],
            "method": "template_fallback",
        }
