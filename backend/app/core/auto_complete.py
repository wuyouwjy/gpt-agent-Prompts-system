"""Prompt 自动补全引擎 — 根据用户输入智能推荐（词典优先，LLM兜底）"""
import asyncio
from typing import Dict, List, Optional


# ─── 角色 → 背景 映射表 ───
ROLE_CONTEXT_MAP: Dict[str, str] = {
    "Python工程师": "企业级Python后端开发环境，使用FastAPI/Django框架，注重代码质量和性能优化",
    "数据分析师": "数据驱动决策环境，使用Pandas/NumPy/Matplotlib进行数据分析和可视化",
    "产品经理": "互联网产品规划环境，关注用户需求、市场分析和产品迭代策略",
    "系统架构师": "大规模分布式系统设计环境，关注高可用、可扩展和微服务架构",
    "前端工程师": "现代Web前端开发环境，使用React/Vue/TypeScript，关注用户体验和性能",
    "DevOps工程师": "云原生运维环境，使用Docker/Kubernetes/CI/CD，关注自动化部署和监控",
    "安全工程师": "网络安全环境，关注漏洞扫描、渗透测试和安全加固",
    "测试工程师": "软件质量保证环境，关注自动化测试、性能测试和测试策略",
    "AI研究员": "人工智能研究环境，关注深度学习、NLP和强化学习前沿",
    "技术写作": "技术文档撰写环境，要求清晰准确的表达和专业术语使用",
}

# ─── 任务关键词 → 约束规则 映射表 ───
TASK_CONSTRAINT_MAP: Dict[str, str] = {
    "代码": "必须输出可运行的完整代码，添加中文注释，遵循PEP8规范",
    "解释": "必须使用通俗易懂的语言，配合示例说明，逐步展开解释",
    "分析": "必须基于数据事实分析，提供多角度对比，给出可执行的建议",
    "设计": "必须输出完整的架构设计方案，包含组件图、数据流和技术选型理由",
    "优化": "必须指出性能瓶颈，提供优化方案和预期改善幅度",
    "调试": "必须定位问题根因，提供修复方案和预防措施",
    "总结": "必须提炼核心要点，结构化呈现，突出关键结论",
    "翻译": "必须保持原文语义，使用地道的目标语言表达，标注专业术语",
    "文档": "必须结构清晰，包含目录、概述、详细说明和示例",
    "测试": "必须覆盖边界条件，包含单元测试和集成测试用例",
}

# ─── 模型 → 输出风格优化 映射表 ───
MODEL_OUTPUT_STYLE_MAP: Dict[str, str] = {
    "ChatGPT": "使用清晰的结构化格式，适合JSON和Markdown混合输出",
    "Claude": "使用详细的长文本格式，注重逻辑连贯性和深度分析",
    "DeepSeek": "使用逐步推理格式，展示完整的思维链过程",
    "Gemini": "使用简洁指令化格式，直接高效地完成任务",
}

# ─── LLM 兜底提示词（自定义角色/任务时调用 DeepSeek 生成建议） ───
AUTO_COMPLETE_CONTEXT_SYSTEM = """你是一个专业的Prompt工程助手。根据用户提供的自定义角色描述，生成一段简洁的背景上下文（Context）。

要求：
- 只输出背景描述文本，不要任何解释或前缀
- 控制在2-3句话，50字以内
- 使用中文
- 聚焦该角色的典型工作环境、常用工具和核心场景"""

AUTO_COMPLETE_CONSTRAINT_SYSTEM = """你是一个专业的Prompt工程助手。根据用户提供的任务描述，生成一套简洁的约束规则（Constraints）。

要求：
- 只输出约束规则，每条一行用"- "开头
- 控制在3-5条规则
- 使用中文
- 聚焦该任务的常见质量要求、格式规范和限制条件"""


def get_context_suggestion(role: str) -> str:
    """根据角色推荐上下文（同步版，仅词典查询）"""
    return ROLE_CONTEXT_MAP.get(role, "")


def get_constraint_suggestion(task: str) -> str:
    """根据任务关键词推荐约束（同步版，仅词典查询）"""
    for keyword, constraint in TASK_CONSTRAINT_MAP.items():
        if keyword in task:
            return constraint
    return ""


def get_output_style_suggestion(model: str) -> str:
    """根据模型推荐输出风格"""
    for key, style in MODEL_OUTPUT_STYLE_MAP.items():
        if key.lower() in model.lower():
            return style
    return ""


def get_all_suggestions(role: str, task: str, model: str) -> Dict[str, str]:
    """
    综合自动补全建议（同步版）
    返回: {context_suggestion, constraint_suggestion, output_style_suggestion}
    """
    return {
        "context_suggestion": get_context_suggestion(role),
        "constraint_suggestion": get_constraint_suggestion(task),
        "output_style_suggestion": get_output_style_suggestion(model),
    }


async def get_context_suggestion_async(role: str) -> str:
    """根据角色推荐上下文（异步版，词典优先，LLM兜底）"""
    # 先查词典
    result = ROLE_CONTEXT_MAP.get(role, "")
    if result:
        return result
    # 词典未命中，调用 DeepSeek 生成自定义建议
    try:
        from app.core.llm_client import get_client, DEEPSEEK_MODEL
        client = get_client()
        response = await asyncio.to_thread(
            lambda: client.chat.completions.create(
                model=DEEPSEEK_MODEL,
                messages=[
                    {"role": "system", "content": AUTO_COMPLETE_CONTEXT_SYSTEM},
                    {"role": "user", "content": f"角色：{role}"},
                ],
                temperature=0.3,
                max_tokens=150,
            )
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"[WARN] LLM自动补全背景失败: {e}")
        return ""


async def get_constraint_suggestion_async(task: str) -> str:
    """根据任务推荐约束（异步版，词典优先，LLM兜底）"""
    # 先查词典（关键词匹配）
    for keyword, constraint in TASK_CONSTRAINT_MAP.items():
        if keyword in task:
            return constraint
    # 词典未命中，调用 DeepSeek 生成自定义建议
    try:
        from app.core.llm_client import get_client, DEEPSEEK_MODEL
        client = get_client()
        response = await asyncio.to_thread(
            lambda: client.chat.completions.create(
                model=DEEPSEEK_MODEL,
                messages=[
                    {"role": "system", "content": AUTO_COMPLETE_CONSTRAINT_SYSTEM},
                    {"role": "user", "content": f"任务：{task}"},
                ],
                temperature=0.3,
                max_tokens=150,
            )
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"[WARN] LLM自动补全规则失败: {e}")
        return ""


async def get_all_suggestions_async(role: str, task: str, model: str) -> Dict[str, str]:
    """
    综合自动补全建议（异步版，支持LLM兜底）
    返回: {context_suggestion, constraint_suggestion, output_style_suggestion}
    """
    context_suggestion = await get_context_suggestion_async(role) if role else ""
    constraint_suggestion = await get_constraint_suggestion_async(task) if task else ""
    output_style = get_output_style_suggestion(model) if model else ""
    return {
        "context_suggestion": context_suggestion,
        "constraint_suggestion": constraint_suggestion,
        "output_style_suggestion": output_style,
    }
