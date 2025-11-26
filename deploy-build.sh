#!/bin/bash

# ==========================================
# 一键部署打包脚本
# 自动构建前端和准备API服务器部署文件
# ==========================================

set -e  # 遇到错误立即退出

# 颜色输出
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}   前后端分离部署打包脚本${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 获取 API 服务器地址（可选参数）
API_BASE_URL=${1:-"http://localhost:3001"}

echo -e "${GREEN}步骤 1/6:${NC} 清理旧的部署文件..."
rm -rf production-deploy
mkdir -p production-deploy/frontend
mkdir -p production-deploy/api

echo -e "${GREEN}步骤 2/6:${NC} 构建静态前端..."
npm run build

echo -e "${GREEN}步骤 3/6:${NC} 转换资源路径为相对路径..."
cd out
# 将所有HTML文件中的绝对路径转换为相对路径
find . -name "*.html" -type f -exec sed -i '' 's|"/_next/|"./_next/|g' {} \;
find . -name "*.html" -type f -exec sed -i '' "s|'/_next/|'./_next/|g" {} \;
find . -name "*.js" -type f -exec sed -i '' 's|"/_next/static/|"./_next/static/|g' {} \;
find . -name "*.html" -type f -exec sed -i '' 's|"/favicon.ico"|"./favicon.ico"|g' {} \;
find . -name "*.html" -type f -exec sed -i '' 's|"/bankdata/|"./bankdata/|g' {} \;
cd ..

echo -e "${GREEN}步骤 4/6:${NC} 复制静态前端文件..."
cp -r out/* production-deploy/frontend/

echo -e "${GREEN}步骤 5/6:${NC} 生成前端配置文件..."
cat > production-deploy/frontend/config.json << EOF
{
  "apiBaseUrl": "${API_BASE_URL}",
  "version": "1.0.0",
  "environment": "production",
  "description": "修改apiBaseUrl即可切换API服务器地址"
}
EOF

echo -e "${GREEN}步骤 6/6:${NC} 准备 API 服务器文件..."
cp -r app production-deploy/api/
cp -r lib production-deploy/api/
cp server-api.js production-deploy/api/
cp package.json production-deploy/api/
cp next.config.ts production-deploy/api/
cp tsconfig.json production-deploy/api/

# 复制环境变量文件（如果存在）
if [ -f .env.local ]; then
    echo -e "${YELLOW}提示:${NC} 复制 .env.local 到 API 目录"
    cp .env.local production-deploy/api/
    echo -e "${YELLOW}警告:${NC} 请检查并修改 production-deploy/api/.env.local 中的生产环境配置"
fi

# 创建 API 服务器的 README
cat > production-deploy/api/README.md << EOF
# API 服务器部署文件

## 安装依赖
\`\`\`bash
npm install
\`\`\`

## 启动服务器
\`\`\`bash
# 开发模式
node server-api.js

# 生产模式（使用 PM2）
npm install -g pm2
pm2 start server-api.js --name "pmobile-api"
pm2 save
pm2 startup
\`\`\`

## 环境变量
请检查 .env.local 文件，确保配置正确：
- VOLCENGINE_API_KEY
- VOLCENGINE_BASE_URL
- VOLCENGINE_ENDPOINT_ID
- PORT (默认 3001)

## 测试
\`\`\`bash
curl -X POST http://localhost:3001/api/chat \\
  -H "Content-Type: application/json" \\
  -d '{"messages": [{"role": "user", "content": "你好"}]}'
\`\`\`
EOF

echo ""
echo -e "${GREEN}✓ 部署文件打包完成！${NC}"
echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}   部署文件位置${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "📁 静态前端: ${YELLOW}production-deploy/frontend/${NC}"
echo -e "   - 可部署到 CDN、Nginx 或打包到 APP"
echo -e "   - 配置文件: config.json"
echo ""
echo -e "📁 API 服务器: ${YELLOW}production-deploy/api/${NC}"
echo -e "   - 需要在服务器上运行: cd production-deploy/api && npm install && node server-api.js"
echo -e "   - 环境配置: .env.local"
echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}   下一步操作${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "1. 测试部署文件:"
echo -e "   ${YELLOW}cd production-deploy/api && npm install && node server-api.js${NC}"
echo -e "   ${YELLOW}cd production-deploy/frontend && python3 -m http.server 8000${NC}"
echo ""
echo -e "2. 修改配置:"
echo -e "   编辑 ${YELLOW}production-deploy/frontend/config.json${NC} 设置API地址"
echo -e "   编辑 ${YELLOW}production-deploy/api/.env.local${NC} 设置环境变量"
echo ""
echo -e "3. 部署到生产环境:"
echo -e "   参考 ${YELLOW}DEPLOYMENT_GUIDE.md${NC} 了解详细部署步骤"
echo ""
