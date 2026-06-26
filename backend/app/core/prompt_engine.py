"""Prompt 生成核心引擎 — 优先使用 LLM 智能生成，降级为模板拼接"""
from typing import Dict, Optional


def build_standard_prompt(
    role: str,
    task: str,
    context: str = "",
    constraints: str = "",
    output_format: str = "Markdown",
    example: str = "",
) -> str:
    """
    构建标准 Prompt — 模板拼接方式（降级方案）
    使用统一的 SYSTEM/CONTEXT/TASK/CONSTRAINTS/OUTPUT FORMAT/EXAMPLE 结构
    """
    parts = []

    # ─── SYSTEM 角色定义 ───
    parts.append("SYSTEM:")
    parts.append(f"You are {role}")
    parts.append("")

    # ─── CONTEXT 背景信息 ───
    if context.strip():
        parts.append("CONTEXT:")
        parts.append(f"{context.strip()}")
        parts.append("")

    # ─── TASK 任务描述 ───
    parts.append("TASK:")
    parts.append(f"{task.strip()}")
    parts.append("")

    # ─── CONSTRAINTS 约束规则 ───
    if constraints.strip():
        parts.append("CONSTRAINTS:")
        parts.append(f"{constraints.strip()}")
        parts.append("")

    # ─── OUTPUT FORMAT 输出格式 ───
    if output_format.strip():
        parts.append("OUTPUT FORMAT:")
        parts.append(f"{output_format.strip()}")
        parts.append("")

    # ─── EXAMPLE 示例 ───
    if example.strip():
        parts.append("EXAMPLE:")
        parts.append(f"{example.strip()}")
        parts.append("")

    return "\n".join(parts)


def apply_model_optimization(
    prompt: str,
    model_target: str,
    role: str,
):
    """
    根据目标模型对 Prompt 进行优化增强（降级方案）
    不同模型在 Prompt 结构上有不同的优化策略
    返回: (optimized_prompt, optimization_notes)
    """
    from app.core.llm_router import get_model_strategy

    strategy = get_model_strategy(model_target)
    optimization_notes = []

    model_lower = model_target.lower()

    # ─── ChatGPT 优化 ───
    if "chatgpt" in model_lower or "gpt" in model_lower:
        enhanced = f"[System Directive]\nYou must strictly follow the role: {role}\n\n{prompt}"
        optimization_notes.append("[OK] 已应用 ChatGPT 优化: 强化系统指令 + 结构化输出标记")
        return enhanced, "\n".join(optimization_notes)

    # ─── Claude 优化 ───
    elif "claude" in model_lower:
        safe_prefix = (
            "<safety_guidelines>\n"
            "- Provide accurate and truthful information\n"
            "- Decline harmful requests\n"
            "- Maintain user privacy\n"
            "</safety_guidelines>\n\n"
        )
        enhanced = safe_prefix + prompt
        optimization_notes.append("[OK] 已应用 Claude 优化: 安全约束前置 + XML 结构化标记")
        return enhanced, "\n".join(optimization_notes)

    # ─── DeepSeek 优化 ───
    elif "deepseek" in model_lower:
        cot_suffix = (
            "\n\n[Reasoning Instruction]\n"
            "Please think step by step before providing your final answer. "
            "Show your reasoning process clearly."
        )
        enhanced = prompt + cot_suffix
        optimization_notes.append("[OK] 已应用 DeepSeek 优化: 思维链引导 + 逐步推理强化")
        return enhanced, "\n".join(optimization_notes)

    # ─── Gemini 优化 ───
    elif "gemini" in model_lower:
        simplified = (
            prompt.replace("SYSTEM:", "Role:")
            .replace("CONTEXT:", "Background:")
            .replace("TASK:", "Task:")
            .replace("CONSTRAINTS:", "Rules:")
            .replace("OUTPUT FORMAT:", "Format:")
            .replace("EXAMPLE:", "Example:")
        )
        optimization_notes.append("[OK] 已应用 Gemini 优化: 简洁指令化 + 高效格式")
        return simplified, "\n".join(optimization_notes)

    # ─── 自定义模型 ───
    else:
        optimization_notes.append(f"[INFO] 使用通用优化策略 (目标: {model_target})")
        return prompt, "\n".join(optimization_notes)


async def generate_prompt(
    model_target: str,
    role: str,
    task: str,
    context: str = "",
    constraints: str = "",
    output_format: str = "Markdown",
    example: str = "",
) -> Dict:
    """
    主生成函数 — 优先使用 DeepSeek LLM 智能生成，降级为模板拼接

    工作流程:
    1. 先尝试调用 LLM API（DeepSeek），让模型以 Prompt 工程专家身份生成高质量 Prompt
    2. 如果 API 不可用，降级为传统的模板拼接 + 模型优化

    返回: {generated_prompt, optimization_notes, model_strategy, method}
    """
    from app.core.llm_client import generate_prompt_with_llm

    # 调用 LLM 生成（内部已有降级逻辑）
    result = await generate_prompt_with_llm(
        model_target=model_target,
        role=role,
        task=task,
        context=context,
        constraints=constraints,
        output_format=output_format,
        example=example,
    )

    return {
        "generated_prompt": result["generated_prompt"],
        "optimization_notes": result["optimization_notes"],
        "model_strategy": result["model_strategy"],
        "method": result.get("method", "template_fallback"),
    }
