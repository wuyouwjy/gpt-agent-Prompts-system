"""Prompt 模板服务 — CRUD 业务逻辑"""
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.db.models import PromptTemplate
from app.schemas.template import TemplateCreate, TemplateUpdate


async def get_all_templates(
    db: AsyncSession,
    category: Optional[str] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
) -> List[PromptTemplate]:
    """获取所有模板，支持分类/标签/搜索过滤"""
    query = select(PromptTemplate).order_by(PromptTemplate.updated_at.desc())

    if category and category != "全部":
        query = query.where(PromptTemplate.category == category)

    if tag:
        # 标签模糊匹配
        query = query.where(PromptTemplate.tags.contains(tag))

    if search:
        # 搜索标题和Prompt内容
        query = query.where(
            (PromptTemplate.title.contains(search)) |
            (PromptTemplate.prompt_text.contains(search))
        )

    result = await db.execute(query)
    return list(result.scalars().all())


async def get_template_by_id(db: AsyncSession, template_id: int) -> Optional[PromptTemplate]:
    """根据 ID 获取单个模板"""
    result = await db.execute(
        select(PromptTemplate).where(PromptTemplate.id == template_id)
    )
    return result.scalar_one_or_none()


async def create_template(db: AsyncSession, data: TemplateCreate) -> PromptTemplate:
    """创建新模板"""
    template = PromptTemplate(
        title=data.title,
        category=data.category,
        tags=data.tags,
        prompt_text=data.prompt_text,
        model_target=data.model_target,
    )
    db.add(template)
    await db.commit()
    await db.refresh(template)
    return template


async def update_template(db: AsyncSession, template_id: int, data: TemplateUpdate) -> Optional[PromptTemplate]:
    """更新模板"""
    template = await get_template_by_id(db, template_id)
    if not template:
        return None

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(template, key, value)

    await db.commit()
    await db.refresh(template)
    return template


async def delete_template(db: AsyncSession, template_id: int) -> bool:
    """删除模板"""
    template = await get_template_by_id(db, template_id)
    if not template:
        return False
    await db.delete(template)
    await db.commit()
    return True


async def copy_template(db: AsyncSession, template_id: int) -> Optional[PromptTemplate]:
    """复制模板"""
    original = await get_template_by_id(db, template_id)
    if not original:
        return None

    copied = PromptTemplate(
        title=f"{original.title} (副本)",
        category=original.category,
        tags=original.tags,
        prompt_text=original.prompt_text,
        model_target=original.model_target,
    )
    db.add(copied)
    await db.commit()
    await db.refresh(copied)
    return copied


async def get_categories(db: AsyncSession) -> List[str]:
    """获取所有分类"""
    result = await db.execute(
        select(PromptTemplate.category).distinct()
    )
    return [row[0] for row in result.all() if row[0]]
