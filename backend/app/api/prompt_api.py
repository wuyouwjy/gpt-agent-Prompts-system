"""Prompt 生成 API — 核心生成接口 + 自动补全"""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from app.schemas.prompt import PromptGenerateRequest, PromptGenerateResponse, AutoCompleteRequest
from app.schemas.history import HistoryCreate
from app.core.prompt_engine import generate_prompt
from app.core.auto_complete import get_all_suggestions_async
from app.services import history_service
import json

router = APIRouter(prefix="/api/prompt", tags=["Prompt生成"])


@router.post("/generate", response_model=PromptGenerateResponse)
async def generate(request: PromptGenerateRequest, db: AsyncSession = Depends(get_db)):
    """
    核心接口 — 生成 Prompt

    接收结构化输入字段，自动拼接为标准 Prompt 格式，
    并根据目标模型应用优化策略。
    """
    # Step 1: 调用生成引擎（异步 — 等待 LLM 返回结果）
    result = await generate_prompt(
        model_target=request.model_target,
        role=request.role,
        task=request.task,
        context=request.context or "",
        constraints=request.constraints or "",
        output_format=request.output_format or "Markdown",
        example=request.example or "",
    )

    # Step 2: 自动保存历史记录
    user_input_json = json.dumps({
        "model_target": request.model_target,
        "role": request.role,
        "context": request.context,
        "task": request.task,
        "constraints": request.constraints,
        "output_format": request.output_format,
        "example": request.example,
    }, ensure_ascii=False)

    await history_service.create_history(db, HistoryCreate(
        user_input=user_input_json,
        generated_prompt=result["generated_prompt"],
        model_used=request.model_target,
    ))

    return PromptGenerateResponse(
        generated_prompt=result["generated_prompt"],
        optimization_notes=result.get("optimization_notes", ""),
        model_strategy=result.get("model_strategy", ""),
        method=result.get("method", "template_fallback"),
    )


@router.post("/auto-complete")
async def auto_complete(request: AutoCompleteRequest):
    """
    自动补全接口 — 根据用户已输入内容提供智能建议（所有字段可选）

    - 根据 role 推荐 context
    - 根据 task 关键词推荐 constraints
    - 根据 model 推荐输出风格
    """
    suggestions = await get_all_suggestions_async(
        role=request.role or "",
        task=request.task or "",
        model=request.model_target or "",
    )
    return {
        "suggestions": suggestions,
    }
