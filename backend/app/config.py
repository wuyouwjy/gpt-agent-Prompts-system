"""应用全局配置"""
import os

# 项目根目录
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 数据库配置 - SQLite 文件存放路径
DATABASE_DIR = os.path.join(os.path.dirname(BASE_DIR), "database")
DATABASE_URL = f"sqlite+aiosqlite:///{os.path.join(DATABASE_DIR, 'prompt.db')}"

# 同步数据库URL（用于初始化）
DATABASE_URL_SYNC = f"sqlite:///{os.path.join(DATABASE_DIR, 'prompt.db')}"

# CORS 配置
CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]

# 服务配置
HOST = "0.0.0.0"
PORT = 8000
