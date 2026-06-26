"""Prompt 模板 CRUD API"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import get_db
from app.schemas.template import TemplateCreate, TemplateUpdate, TemplateResponse
from app.services import template_service

router = APIRouter(prefix="/api/templates", tags=["模板管理"])


@router.get("", response_model=list[TemplateResponse])
async def list_templates(
    category: Optional[str] = Query(None, description="分类过滤"),
    tag: Optional[str] = Query(None, description="标签过滤"),
    search: Optional[str] = Query(None, description="搜索关键词"),
    db: AsyncSession = Depends(get_db),
):
    """获取模板列表，支持分类/标签/搜索过滤"""
    templates = await template_service.get_all_templates(
        db, category=category, tag=tag, search=search
    )
    return [t.to_dict() for t in templates]


@router.get("/categories")
async def list_categories(db: AsyncSession = Depends(get_db)):
    """获取所有分类"""
    categories = await template_service.get_categories(db)
    return {"categories": categories}


@router.get("/{template_id}", response_model=TemplateResponse)
async def get_template(template_id: int, db: AsyncSession = Depends(get_db)):
    """获取单个模板详情"""
    template = await template_service.get_template_by_id(db, template_id)
    if not template:
        raise HTTPException(status_code=404, detail="模板不存在")
    return template.to_dict()


@router.post("", response_model=TemplateResponse, status_code=201)
async def create_template(data: TemplateCreate, db: AsyncSession = Depends(get_db)):
    """创建新模板"""
    template = await template_service.create_template(db, data)
    return template.to_dict()


@router.put("/{template_id}", response_model=TemplateResponse)
async def update_template(
    template_id: int,
    data: TemplateUpdate,
    db: AsyncSession = Depends(get_db),
):
    """更新模板"""
    template = await template_service.update_template(db, template_id, data)
    if not template:
        raise HTTPException(status_code=404, detail="模板不存在")
    return template.to_dict()


@router.delete("/{template_id}")
async def delete_template(template_id: int, db: AsyncSession = Depends(get_db)):
    """删除模板（需要二次确认由前端处理）"""
    success = await template_service.delete_template(db, template_id)
    if not success:
        raise HTTPException(status_code=404, detail="模板不存在")
    return {"message": "模板已删除", "id": template_id}


@router.post("/{template_id}/copy", response_model=TemplateResponse, status_code=201)
async def copy_template(template_id: int, db: AsyncSession = Depends(get_db)):
    """复制模板"""
    copied = await template_service.copy_template(db, template_id)
    if not copied:
        raise HTTPException(status_code=404, detail="原模板不存在")
    return copied.to_dict()
