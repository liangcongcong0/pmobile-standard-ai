# 前后端分离部署指南

本文档整合了完整的部署流程、快速参考和 API 服务器详细配置。

---

## ⚡ 快速参考 (Quick Ref)

### 🚀 一键打包

```bash
# 打包所有部署文件 (默认 API 地址: http://localhost:3001)
./deploy-build.sh

# 指定 API 服务器地址
./deploy-build.sh https://api.yourdomain.com
```

### 📦 常用命令

**本地开发**:
```bash
npm run dev                    # 启动开发服务器 (localhost:3000)
```

**本地测试部署**:
```bash
# 1. 打包
./deploy-build.sh

# 2. 启动 API 服务器 (终端 1)
cd production-deploy/api && npm install && node server-api.js

# 3. 启动静态前端 (终端 2)
cd production-deploy/frontend && python3 -m http.server 8000
```

**生产环境启动 (API)**:
```bash
cd production-deploy/api
npm install
pm2 start server-api.js --name pmobile-api
```

---

## 📖 完整部署指南

### 一、部署架构

本项目采用 **开发一体化、部署前后端分离** 的架构：

```
┌────────────────────────────────────────────────────────┐
│                   开发环境 (本地)                       │
│   Next.js App (localhost:3000)                        │
│   ├── 前端页面 (app/)                                  │
│   └── API 路由 (app/api/)                              │
└────────────────────────────────────────────────────────┘
                         ↓
                   ./deploy-build.sh
                         ↓
┌────────────────────────────────────────────────────────┐
│                   生产环境 (部署)                       │
│                                                        │
│  静态前端 (Static)            API 服务器 (Node.js)      │
│  production-deploy/frontend  production-deploy/api     │
│  ├── index.html              ├── app/api/              │
│  ├── config.json             └── server-api.js         │
│  (部署到 CDN/Nginx)           (部署到 云服务器/Docker)   │
└────────────────────────────────────────────────────────┘
```

### 二、自动化打包

推荐使用 `deploy-build.sh` 脚本，它会自动完成：
1. ✅ 构建静态前端 (`out/` 目录)
2. ✅ 转换资源路径为相对路径 (支持任意子目录部署)
3. ✅ 提取 API 服务器代码
4. ✅ 生成配置文件

### 三、前端部署 (Frontend)

部署 `production-deploy/frontend` 目录下的所有文件。

#### 方式 1: Nginx (推荐)

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/production-deploy/frontend;
    index index.html;
    
    location / {
        try_files $uri $uri/ $uri.html =404;
    }
    
    # 静态资源缓存优化
    location /_next/static {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

#### 方式 2: CDN / OSS
直接将文件上传到阿里云 OSS、AWS S3 或 CDN 存储桶。

#### 前端配置
编辑 `production-deploy/frontend/config.json` 修改 API 地址：
```json
{
  "apiBaseUrl": "https://api.yourdomain.com"
}
```

### 四、API 服务器部署 (Backend)

部署 `production-deploy/api` 目录。

#### 方式 1: Node.js + PM2 (推荐)

1. **上传代码**：将 `production-deploy/api` 上传到服务器。
2. **安装依赖**：
   ```bash
   npm install --production
   ```
3. **配置环境变量**：
   创建 `.env.local` 文件：
   ```bash
   VOLCENGINE_API_KEY=your_key
   VOLCENGINE_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
   PORT=3001
   ```
4. **启动服务**：
   ```bash
   npm install -g pm2
   pm2 start server-api.js --name "pmobile-api"
   pm2 save
   pm2 startup
   ```

#### 方式 2: Docker

1. **创建 Dockerfile** (在 `production-deploy/api` 目录下):
   ```dockerfile
   FROM node:20-alpine
   WORKDIR /app
   
   COPY package*.json ./
   COPY server-api.js ./
   COPY app/api ./app/api
   COPY lib ./lib
   COPY next.config.ts ./
   COPY tsconfig.json ./
   
   RUN npm ci --only=production
   
   EXPOSE 3001
   CMD ["node", "server-api.js"]
   ```

2. **构建并运行**:
   ```bash
   docker build -t pmobile-api .
   docker run -d -p 3001:3001 --env-file .env.local --name pmobile-api pmobile-api
   ```

### 五、关键配置说明

#### 1. CORS (跨域配置)
由于前后端分离，API 服务器必须配置 CORS。
代码位置：`app/api/chat/route.ts`

```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': '*', // 生产环境建议修改为具体域名
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
```

#### 2. 环境变量
API 服务器依赖 `.env.local`，请确保包含：
- `VOLCENGINE_API_KEY`: 火山引擎 API Key
- `VOLCENGINE_ENDPOINT_ID`: 模型 Endpoint ID

### 六、故障排查

**Q: 前端无法连接 API?**
- 检查 `config.json` 中的 `apiBaseUrl` 是否正确。
- 检查 API 服务器是否运行 (`lsof -i :3001`)。
- 检查浏览器控制台是否有 CORS 错误。

**Q: API 返回 500 错误?**
- 检查 API 服务器日志 (`pm2 logs`)。
- 确认环境变量 `VOLCENGINE_API_KEY` 是否正确设置。

**Q: 静态资源 404?**
- 确认是否使用了 `deploy-build.sh` 打包（会自动处理相对路径）。
- 检查 Nginx 的 `root` 路径配置。

---

**最后更新**: 2025-11-26
