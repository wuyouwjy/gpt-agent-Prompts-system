"""后端启动脚本 — 可在 PyCharm 中直接运行"""
import sys
import os

# 将 backend 目录加入 Python 路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    import uvicorn
    from app.config import HOST, PORT

    print("=" * 60)
    print(">>> Prompt 可视化生成与管理系统 - 后端服务")
    print(f"    地址: http://{HOST}:{PORT}")
    print(f"    API文档: http://{HOST}:{PORT}/docs")
    print("=" * 60)

    uvicorn.run(
        "app.main:app",
        host=HOST,
        port=PORT,
        reload=True,  # 开发模式热重载
        log_level="info",
    )
