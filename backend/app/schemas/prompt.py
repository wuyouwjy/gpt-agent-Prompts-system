"""Prompt 生成 Schema"""
from pydantic import BaseModel, Field
from typing import Optional


class PromptGenerateRequest(BaseModel):
    """Prompt 生成请求 — 包含所有7个结构化字段"""
    model_target: str = Field(
        default="ChatGPT",
        description="执行目标模型: ChatGPT / Claude / DeepSeek / Gemini / 自定义"
    )
    role: str = Field(
        ...,
        min_length=1,
        description="AI 扮演角色，如: Python工程师、数据分析师"
    )
    context: Optional[str] = Field(
        default="",
        description="背景上下文信息"
    )
    task: str = Field(
        ...,
        min_length=1,
        description="具体任务描述"
    )
    constraints: Optional[str] = Field(
        default="",
        description="约束规则"
    )
    output_format: Optional[str] = Field(
        default="Markdown",
        description="输出格式: JSON / Markdown / 表格 / 代码 / 自定义"
    )
    example: Optional[str] = Field(
        default="",
        description="输入/输出示例"
    )


class AutoCompleteRequest(BaseModel):
    """自动补全请求 — 所有字段可选（用户可能只填了部分）"""
    model_target: str = Field(default="ChatGPT", description="执行目标模型")
    role: Optional[str] = Field(default="", description="AI 扮演角色")
    task: Optional[str] = Field(default="", description="具体任务描述")
    context: Optional[str] = Field(default="", description="背景上下文信息")
    constraints: Optional[str] = Field(default="", description="约束规则")
    output_format: Optional[str] = Field(default="Markdown", description="输出格式")
    example: Optional[str] = Field(default="", description="输入/输出示例")


class PromptGenerateResponse(BaseModel):
    """Prompt 生成响应"""
    generated_prompt: str = Field(..., description="生成的完整 Prompt")
    optimization_notes: Optional[str] = Field(default="", description="优化说明")
    model_strategy: Optional[str] = Field(default="", description="使用的优化策略")
    method: Optional[str] = Field(default="template_fallback", description="生成方式: llm 或 template_fallback")
