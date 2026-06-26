#!/bin/bash
# 启动后端服务
echo "🚀 启动 Prompt System 后端..."
cd "$(dirname "$0")/../backend"
pip install -r requirements.txt
python run.py
