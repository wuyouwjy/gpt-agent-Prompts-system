#!/bin/bash
# 启动前端服务
echo "🚀 启动 Prompt System 前端..."
cd "$(dirname "$0")/../frontend"
npm install
npm run dev
