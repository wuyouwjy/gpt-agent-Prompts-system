"""Prompt 模板 Schema"""
from pydantic import BaseModel, Field
from typing import Optional


class TemplateCreate(BaseModel):
    """创建模板请求"""
    title: str = Field(..., min_length=1, max_length=255, description="模板标题")
    category: str = Field(default="通用", max_length=100, description="分类")
    tags: str = Field(default="", max_length=500, description="标签，逗号分隔")
    prompt_text: str = Field(..., min_length=1, description="Prompt 全文")
    model_target: str = Field(default="", max_length=100, description="目标模型")


class TemplateUpdate(BaseModel):
    """更新模板请求"""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    category: Optional[str] = Field(None, max_length=100)
    tags: Optional[str] = Field(None, max_length=500)
    prompt_text: Optional[str] = Field(None, min_length=1)
    model_target: Optional[str] = Field(None, max_length=100)


class TemplateResponse(BaseModel):
    """模板响应"""
    id: int
    title: str
    category: str
    tags: str
    prompt_text: str
    model_target: str
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True
