# 🚀 快速部署指南

## ⚡️ 3 分钟快速部署

### 前置准备

1. **获取 DeepSeek API Key**
   - 访问 [DeepSeek 平台](https://platform.deepseek.com/)
   - 注册并获取 API Key

2. **配置环境变量**
   ```bash
   # 创建环境变量文件
   cp .env.example .env.local
   
   # 编辑 .env.local，填入你的 API Key
   DEEPSEEK_API_KEY=your_deepseek_api_key_here
   NEXT_PUBLIC_ASSISTANT_BASE_URL=https://your-cloud-url.com
   ```

---

## 📦 方式一：使用部署脚本（最简单）

```bash
# 1. 构建项目
./deploy.sh build

# 2. 启动服务（使用 PM2）
./deploy.sh start

# 3. 访问应用
# http://localhost:3000/assistant
```

### 常用命令

```bash
./deploy.sh build          # 构建项目
./deploy.sh start          # 启动服务（PM2）
./deploy.sh start-node     # 启动服务（Node.js，前台运行）
./deploy.sh start-docker   # 启动服务（Docker）
./deploy.sh stop           # 停止服务
./deploy.sh restart        # 重启服务
./deploy.sh logs           # 查看日志
```

---

## 🐳 方式二：Docker 部署（推荐生产环境）

```bash
# 1. 确保已安装 Docker 和 Docker Compose

# 2. 使用 docker-compose 一键启动
docker-compose up -d

# 3. 查看日志
docker-compose logs -f

# 4. 停止服务
docker-compose down
```

### Docker 单独命令

```bash
# 构建镜像
docker build -t pmobile-assistant .

# 运行容器
docker run -d \
  -p 3000:3000 \
  --env-file .env.local \
  --name pmobile-assistant \
  pmobile-assistant

# 查看日志
docker logs -f pmobile-assistant

# 停止容器
docker stop pmobile-assistant
docker rm pmobile-assistant
```

---

## 🖥️ 方式三：服务器手动部署

### 步骤 1：构建
```bash
npm install
npm run build
```

### 步骤 2：部署到服务器

#### 方案 A：使用 PM2（推荐）
```bash
# 安装 PM2
npm install -g pm2

# 启动应用
cd .next/standalone
pm2 start server.js --name "pmobile-assistant"

# 查看状态
pm2 status

# 设置开机自启
pm2 startup
pm2 save
```

#### 方案 B：使用 Node.js 直接运行
```bash
cd .next/standalone

# 设置环境变量
export DEEPSEEK_API_KEY=your_key
export NEXT_PUBLIC_ASSISTANT_BASE_URL=your_url

# 启动（默认 3000 端口）
node server.js

# 或指定端口
PORT=8080 node server.js
```

---

## 🌐 访问应用

部署成功后，访问以下地址：

### 本地开发
- **首页**: http://localhost:3000/assistant/
- **信用卡助手**: http://localhost:3000/assistant/pmb-credit-card
- **理财助手**: http://localhost:3000/assistant/pmb-finance

### 生产环境
- **首页**: https://yourdomain.com/assistant/
- **信用卡助手**: https://yourdomain.com/assistant/pmb-credit-card
- **理财助手**: https://yourdomain.com/assistant/pmb-finance

---

## 🔧 配置说明

### 路径配置

当前配置了 `basePath: "/assistant"`，所有路由都需要加 `/assistant` 前缀。

**如果想部署在根路径**，修改 `next.config.ts`：

```typescript
const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  // basePath: "/assistant", // 注释掉这一行
  output: "standalone",
};
```

然后访问路径变为：
- 首页: http://localhost:3000/
- 信用卡助手: http://localhost:3000/pmb-credit-card

---

## 🔐 环境变量说明

| 变量名 | 必需 | 说明 |
|--------|------|------|
| `DEEPSEEK_API_KEY` | ✅ | DeepSeek AI API 密钥 |
| `NEXT_PUBLIC_ASSISTANT_BASE_URL` | ❌ | Assistant Cloud 服务地址（可选） |
| `PORT` | ❌ | 服务端口（默认 3000） |

---

## 🚨 常见问题

### 1. 页面 404
**原因**: basePath 配置导致
**解决**: 访问时加上 `/assistant` 前缀，如 `http://localhost:3000/assistant/`

### 2. API 调用失败
**原因**: 环境变量未配置
**解决**: 
```bash
# 检查环境变量是否设置
echo $DEEPSEEK_API_KEY

# 如果未设置，在 .env.local 中配置
```

### 3. PM2 服务未启动
**原因**: PM2 未安装或环境变量未加载
**解决**:
```bash
# 安装 PM2
npm install -g pm2

# 使用部署脚本启动（会自动加载环境变量）
./deploy.sh start
```

### 4. Docker 容器启动失败
**原因**: 环境变量文件不存在
**解决**:
```bash
# 检查 .env.local 是否存在
ls -la .env.local

# 如果不存在，创建并配置
cp .env.example .env.local
```

---

## 📊 性能监控

### PM2 监控
```bash
# 查看进程状态
pm2 status

# 查看实时日志
pm2 logs

# 查看监控面板
pm2 monit
```

### Docker 监控
```bash
# 查看容器状态
docker ps

# 查看资源使用
docker stats pmobile-assistant

# 查看日志
docker logs -f pmobile-assistant
```

---

## 🔄 更新部署

### 使用部署脚本
```bash
# 停止服务
./deploy.sh stop

# 拉取最新代码
git pull

# 重新构建并启动
./deploy.sh build
./deploy.sh start
```

### 使用 Docker
```bash
# 停止并删除旧容器
docker-compose down

# 拉取最新代码
git pull

# 重新构建并启动
docker-compose up -d --build
```

---

## 📖 更多文档

- **详细部署指南**: 查看 [DEPLOYMENT.md](./DEPLOYMENT.md)
- **项目说明**: 查看 [README.md](./README.md)

---

## 💡 技术栈

- **框架**: Next.js 15.5.4
- **AI SDK**: @assistant-ui/react + DeepSeek
- **UI 库**: Radix UI + Tailwind CSS
- **运行时**: Node.js 20+

---

## 📞 需要帮助？

如遇到问题，请检查：
1. ✅ Node.js 版本 >= 20
2. ✅ 环境变量已正确配置
3. ✅ 端口 3000 未被占用
4. ✅ 防火墙已开放对应端口
5. ✅ 查看日志文件排查错误

