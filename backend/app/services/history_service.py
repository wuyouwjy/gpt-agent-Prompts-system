"""历史记录服务 — 保存/查询/删除"""
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.db.models import PromptHistory
from app.schemas.history import HistoryCreate


async def get_all_history(
    db: AsyncSession,
    search: Optional[str] = None,
) -> List[PromptHistory]:
    """获取所有历史记录"""
    query = select(PromptHistory).order_by(PromptHistory.created_at.desc())

    if search:
        query = query.where(
            (PromptHistory.generated_prompt.contains(search)) |
            (PromptHistory.model_used.contains(search))
        )

    result = await db.execute(query)
    return list(result.scalars().all())


async def create_history(db: AsyncSession, data: HistoryCreate) -> PromptHistory:
    """创建历史记录"""
    history = PromptHistory(
        user_input=data.user_input,
        generated_prompt=data.generated_prompt,
        model_used=data.model_used,
    )
    db.add(history)
    await db.commit()
    await db.refresh(history)
    return history


async def delete_history(db: AsyncSession, history_id: int) -> bool:
    """删除历史记录"""
    result = await db.execute(
        select(PromptHistory).where(PromptHistory.id == history_id)
    )
    history = result.scalar_one_or_none()
    if not history:
        return False
    await db.delete(history)
    await db.commit()
    return True


async def get_history_by_id(db: AsyncSession, history_id: int) -> Optional[PromptHistory]:
    """获取单条历史记录"""
    result = await db.execute(
        select(PromptHistory).where(PromptHistory.id == history_id)
    )
    return result.scalar_one_or_none()
