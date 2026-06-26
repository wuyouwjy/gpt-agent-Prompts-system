"""FastAPI 应用入口 — 路由注册 + CORS + 数据库初始化"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import CORS_ORIGINS
from app.db.database import init_db
from app.api import template_api, prompt_api, history_api
from app.utils.logger import logger


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期 — 启动时初始化数据库"""
    logger.info("[INIT] Prompt 可视化生成系统启动中...")
    await init_db()
    logger.info("[INIT] 后端服务就绪 - 数据库已初始化")
    yield
    logger.info("[SHUTDOWN] 后端服务关闭")


# 创建 FastAPI 应用
app = FastAPI(
    title="Prompt 可视化生成与管理系统",
    description="用于构建高质量 GPT/Claude/DeepSeek/Gemini Prompt 的可视化工具",
    version="1.0.0",
    lifespan=lifespan,
)

# ─── CORS 中间件 ───
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── 注册路由 ───
app.include_router(template_api.router)
app.include_router(prompt_api.router)
app.include_router(history_api.router)


@app.get("/")
async def root():
    """健康检查"""
    return {
        "service": "Prompt 可视化生成与管理系统",
        "version": "1.0.0",
        "status": "running",
    }


@app.get("/api/health")
async def health_check():
    """健康检查接口"""
    return {"status": "ok", "message": "服务运行正常"}
