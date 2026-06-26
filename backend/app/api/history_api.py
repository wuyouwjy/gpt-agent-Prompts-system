"""历史记录 API — 查询/删除"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from app.schemas.history import HistoryResponse
from app.services import history_service

router = APIRouter(prefix="/api/history", tags=["历史记录"])


@router.get("", response_model=list[HistoryResponse])
async def list_history(
    search: Optional[str] = Query(None, description="搜索关键词"),
    db: AsyncSession = Depends(get_db),
):
    """获取历史记录列表"""
    histories = await history_service.get_all_history(db, search=search)
    return [h.to_dict() for h in histories]


@router.get("/{history_id}", response_model=HistoryResponse)
async def get_history(history_id: int, db: AsyncSession = Depends(get_db)):
    """获取单条历史记录详情"""
    h = await history_service.get_history_by_id(db, history_id)
    if not h:
        raise HTTPException(status_code=404, detail="记录不存在")
    return h.to_dict()


@router.delete("/{history_id}")
async def delete_history(history_id: int, db: AsyncSession = Depends(get_db)):
    """删除历史记录"""
    success = await history_service.delete_history(db, history_id)
    if not success:
        raise HTTPException(status_code=404, detail="记录不存在")
    return {"message": "历史记录已删除", "id": history_id}
