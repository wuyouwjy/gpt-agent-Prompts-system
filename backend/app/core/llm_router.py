"""LLM 路由策略 — 根据目标模型返回优化策略"""
from typing import Dict, Any


# ─── 模型优化策略配置 ───
MODEL_STRATEGIES: Dict[str, Dict[str, Any]] = {
    "ChatGPT": {
        "name": "ChatGPT 优化策略",
        "description": "结构化 + JSON优化，强调系统指令的角色一致性",
        "system_prefix": "You are a helpful AI assistant.",
        "features": [
            "使用明确的 SYSTEM/USER 角色分隔",
            "优先 JSON 结构化输出",
            "强调任务边界清晰",
            "添加输出格式约束",
        ],
        "optimization_rules": [
            "将输出格式放在Prompt末尾以强化记忆",
            "使用 Markdown 代码块包裹结构化内容",
            "对复杂任务使用分步骤标记 (Step 1, Step 2...)",
        ],
    },
    "Claude": {
        "name": "Claude 优化策略",
        "description": "长文本 + 逻辑强化 + 安全约束",
        "system_prefix": "You are a thoughtful AI assistant that prioritizes accuracy and depth.",
        "features": [
            "支持超长上下文理解",
            "多层逻辑推理强化",
            "内置安全对齐约束",
            "逐步展开分析",
        ],
        "optimization_rules": [
            "在 Prompt 开头明确安全边界",
            "使用 XML 标签包裹结构化内容 (<thinking>, <answer>)",
            "鼓励模型分步骤展示推理过程",
            "对长文本任务提供明确的分段标记",
        ],
    },
    "DeepSeek": {
        "name": "DeepSeek 优化策略",
        "description": "推理强化 + step-by-step + 思维链",
        "system_prefix": "You are a reasoning-focused AI that thinks step by step.",
        "features": [
            "强化 Chain-of-Thought 推理",
            "逐步展示计算/推理过程",
            "支持代码生成和执行分析",
            "数学/逻辑推理优化",
        ],
        "optimization_rules": [
            "在 Prompt 中要求 '请逐步思考'",
            "使用 让我们一步步分析 作为引导",
            "对推理结果要求自我验证",
            "对数学/代码任务添加验证步骤",
        ],
    },
    "Gemini": {
        "name": "Gemini 优化策略",
        "description": "简洁指令化 + 高效执行",
        "system_prefix": "You are an efficient AI assistant. Follow instructions precisely.",
        "features": [
            "简洁直接的指令风格",
            "高效的内容生成",
            "多模态支持标记",
            "Google生态集成",
        ],
        "optimization_rules": [
            "使用简洁明确的指令",
            "避免冗余的背景描述",
            "直接说明期望的输出形式",
            "对多模态任务前置说明内容类型",
        ],
    },
}


def get_model_strategy(model_target: str) -> Dict[str, Any]:
    """
    根据目标模型名称匹配优化策略
    支持模糊匹配: "ChatGPT" 匹配 "ChatGPT (GPT-4o)"
    """
    model_lower = model_target.lower()

    for key, strategy in MODEL_STRATEGIES.items():
        if key.lower() in model_lower:
            return strategy

    # 自定义模型 — 返回通用策略
    return {
        "name": f"通用优化策略 (适配 {model_target})",
        "description": "自定义模型使用通用优化策略",
        "system_prefix": "You are a helpful AI assistant.",
        "features": ["通用结构化输出", "角色一致性"],
        "optimization_rules": [
            "保持结构清晰的 Prompt 格式",
            "在末尾强化输出格式要求",
        ],
    }


def get_all_strategies() -> Dict[str, Any]:
    """获取所有可用策略信息"""
    return MODEL_STRATEGIES
