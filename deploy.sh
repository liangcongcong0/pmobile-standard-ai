#!/bin/bash

# PMobile Assistant 快速部署脚本
# 使用方法: ./deploy.sh [build|start|stop|restart|logs]

set -e

PROJECT_NAME="pmobile-assistant"
PORT=3000

# 颜色输出
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

function print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

function print_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

function print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查环境变量
function check_env() {
    if [ ! -f .env.local ]; then
        print_warn ".env.local 文件不存在！"
        echo "请创建 .env.local 文件并配置以下环境变量："
        echo "  DEEPSEEK_API_KEY=your_api_key"
        echo "  NEXT_PUBLIC_ASSISTANT_BASE_URL=your_url"
        exit 1
    fi
    source .env.local
    if [ -z "$DEEPSEEK_API_KEY" ]; then
        print_error "DEEPSEEK_API_KEY 未设置！"
        exit 1
    fi
    print_info "环境变量检查通过"
}

# 构建项目
function build() {
    print_info "开始构建项目..."
    check_env
    npm run build
    print_info "构建完成！"
}

# 使用 PM2 启动
function start_pm2() {
    print_info "使用 PM2 启动服务..."
    check_env
    
    # 检查是否已安装 PM2
    if ! command -v pm2 &> /dev/null; then
        print_warn "PM2 未安装，正在安装..."
        npm install -g pm2
    fi
    
    # 检查是否已构建
    if [ ! -d ".next/standalone" ]; then
        print_warn "检测到未构建，先进行构建..."
        build
    fi
    
    cd .next/standalone
    
    # 加载环境变量并启动
    pm2 start server.js \
        --name "$PROJECT_NAME" \
        --env-file ../../.env.local \
        --time
    
    cd ../..
    
    print_info "服务已启动！"
    print_info "访问地址: http://localhost:$PORT/assistant"
    print_info "查看日志: pm2 logs $PROJECT_NAME"
}

# 使用 Node 直接启动
function start_node() {
    print_info "使用 Node.js 启动服务..."
    check_env
    
    # 检查是否已构建
    if [ ! -d ".next/standalone" ]; then
        print_warn "检测到未构建，先进行构建..."
        build
    fi
    
    cd .next/standalone
    source ../../.env.local
    PORT=$PORT node server.js
}

# 使用 Docker 启动
function start_docker() {
    print_info "使用 Docker 启动服务..."
    
    if [ ! -f .env.local ]; then
        print_error ".env.local 文件不存在，请先创建"
        exit 1
    fi
    
    docker-compose --env-file .env.local up -d
    print_info "Docker 容器已启动！"
    print_info "访问地址: http://localhost:$PORT/assistant"
    print_info "查看日志: docker-compose logs -f"
}

# 停止服务
function stop() {
    print_info "停止服务..."
    
    # 停止 PM2
    if command -v pm2 &> /dev/null; then
        pm2 stop $PROJECT_NAME 2>/dev/null || true
        print_info "PM2 服务已停止"
    fi
    
    # 停止 Docker
    if [ -f docker-compose.yml ]; then
        docker-compose down 2>/dev/null || true
        print_info "Docker 容器已停止"
    fi
}

# 重启服务
function restart() {
    print_info "重启服务..."
    stop
    sleep 2
    start_pm2
}

# 查看日志
function logs() {
    if command -v pm2 &> /dev/null; then
        pm2 logs $PROJECT_NAME --lines 100
    else
        print_warn "PM2 未安装，尝试查看 Docker 日志..."
        docker-compose logs -f
    fi
}

# 显示帮助
function show_help() {
    echo "PMobile Assistant 部署脚本"
    echo ""
    echo "使用方法:"
    echo "  ./deploy.sh build          - 构建项目"
    echo "  ./deploy.sh start          - 启动服务（PM2）"
    echo "  ./deploy.sh start-node     - 启动服务（Node.js）"
    echo "  ./deploy.sh start-docker   - 启动服务（Docker）"
    echo "  ./deploy.sh stop           - 停止服务"
    echo "  ./deploy.sh restart        - 重启服务"
    echo "  ./deploy.sh logs           - 查看日志"
    echo ""
    echo "环境变量配置:"
    echo "  请在 .env.local 文件中配置："
    echo "    DEEPSEEK_API_KEY=your_api_key"
    echo "    NEXT_PUBLIC_ASSISTANT_BASE_URL=your_url"
}

# 主函数
case "$1" in
    build)
        build
        ;;
    start)
        start_pm2
        ;;
    start-node)
        start_node
        ;;
    start-docker)
        start_docker
        ;;
    stop)
        stop
        ;;
    restart)
        restart
        ;;
    logs)
        logs
        ;;
    *)
        show_help
        ;;
esac

