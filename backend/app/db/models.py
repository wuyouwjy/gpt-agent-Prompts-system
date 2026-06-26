"""ORM 模型定义 — prompt_templates / prompt_history"""
import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, func
from app.db.database import Base


class PromptTemplate(Base):
    """Prompt 模板表"""
    __tablename__ = "prompt_templates"

    id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(255), nullable=False, comment="模板标题")
    category = Column(String(100), nullable=False, default="通用", comment="分类: ChatGPT/Claude/DeepSeek/Gemini/自定义")
    tags = Column(String(500), nullable=True, default="", comment="标签，逗号分隔")
    prompt_text = Column(Text, nullable=False, comment="Prompt 全文")
    model_target = Column(String(100), nullable=True, default="", comment="目标模型")
    created_at = Column(DateTime, default=func.now(), comment="创建时间")
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now(), comment="更新时间")

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "category": self.category,
            "tags": self.tags or "",
            "prompt_text": self.prompt_text,
            "model_target": self.model_target or "",
            "created_at": self.created_at.isoformat() if self.created_at else "",
            "updated_at": self.updated_at.isoformat() if self.updated_at else "",
        }


class PromptHistory(Base):
    """Prompt 生成历史表"""
    __tablename__ = "prompt_history"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_input = Column(Text, nullable=False, comment="用户原始输入 JSON")
    generated_prompt = Column(Text, nullable=False, comment="生成的完整 Prompt")
    model_used = Column(String(100), nullable=True, default="", comment="使用的目标模型")
    created_at = Column(DateTime, default=func.now(), comment="创建时间")

    def to_dict(self):
        return {
            "id": self.id,
            "user_input": self.user_input,
            "generated_prompt": self.generated_prompt,
            "model_used": self.model_used or "",
            "created_at": self.created_at.isoformat() if self.created_at else "",
        }
