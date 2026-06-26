"""历史记录 Schema"""
from pydantic import BaseModel, Field
from typing import Optional


class HistoryCreate(BaseModel):
    """创建历史记录请求"""
    user_input: str = Field(..., description="用户原始输入 JSON")
    generated_prompt: str = Field(..., description="生成的完整 Prompt")
    model_used: str = Field(default="", description="使用的目标模型")


class HistoryResponse(BaseModel):
    """历史记录响应"""
    id: int
    user_input: str
    generated_prompt: str
    model_used: str
    created_at: str

    class Config:
        from_attributes = True
