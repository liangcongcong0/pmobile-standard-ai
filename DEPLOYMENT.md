# 部署指南

## 📦 构建打包

### 1. 安装依赖
```bash
npm install
# 或
pnpm install
```

### 2. 环境变量配置
创建 `.env.local` 文件（生产环境需要对应配置）：
```bash
# DeepSeek API Key（必需）
DEEPSEEK_API_KEY=your_deepseek_api_key

# Assistant Cloud 配置（可选）
NEXT_PUBLIC_ASSISTANT_BASE_URL=your_assistant_cloud_url
```

### 3. 构建项目
```bash
npm run build
```

构建完成后会在 `.next/standalone` 目录生成独立部署包。

---

## 🚀 部署方式

### 方案一：Node.js 服务器部署（推荐）

#### 步骤：
1. **上传构建产物到服务器**
   ```bash
   # 需要上传的文件/目录：
   .next/standalone/     # 独立运行包
   .next/static/         # 静态资源
   public/               # 公共资源
   ```

2. **在服务器上运行**
   ```bash
   cd .next/standalone
   
   # 设置环境变量
   export DEEPSEEK_API_KEY=your_key
   export NEXT_PUBLIC_ASSISTANT_BASE_URL=your_url
   
   # 启动服务（默认 3000 端口）
   node server.js
   
   # 或指定端口
   PORT=8080 node server.js
   ```

3. **使用 PM2 守护进程（推荐）**
   ```bash
   # 安装 PM2
   npm install -g pm2
   
   # 启动应用
   cd .next/standalone
   pm2 start server.js --name "pmobile-assistant"
   
   # 查看状态
   pm2 status
   
   # 查看日志
   pm2 logs pmobile-assistant
   
   # 开机自启
   pm2 startup
   pm2 save
   ```

---

### 方案二：Docker 部署

创建 `Dockerfile`：
```dockerfile
FROM node:20-alpine AS base

# 1. 安装依赖
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# 2. 构建应用
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# 设置环境变量（构建时）
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# 3. 生产镜像
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# 复制构建产物
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

创建 `docker-compose.yml`：
```yaml
version: '3.8'

services:
  pmobile-assistant:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DEEPSEEK_API_KEY=${DEEPSEEK_API_KEY}
      - NEXT_PUBLIC_ASSISTANT_BASE_URL=${NEXT_PUBLIC_ASSISTANT_BASE_URL}
    restart: unless-stopped
```

#### Docker 部署命令：
```bash
# 构建镜像
docker build -t pmobile-assistant .

# 运行容器
docker run -d \
  -p 3000:3000 \
  -e DEEPSEEK_API_KEY=your_key \
  -e NEXT_PUBLIC_ASSISTANT_BASE_URL=your_url \
  --name pmobile-assistant \
  pmobile-assistant

# 或使用 docker-compose
docker-compose up -d
```

---

### 方案三：Nginx 反向代理配置

如果部署在子路径 `/assistant` 下，Nginx 配置示例：

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # 前端静态资源
    location /assistant/_next/static {
        alias /path/to/.next/static;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Next.js 应用（包括 API 路由）
    location /assistant {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 🔧 配置说明

### basePath 配置
- **当前配置**：`basePath: "/assistant"`
- **访问路径**：`https://yourdomain.com/assistant`
- **如果部署在根路径**：注释掉 `next.config.ts` 中的 `basePath` 配置

### output 模式
- **当前配置**：`output: "standalone"`
- **说明**：生成独立运行包，包含所有必需的依赖，适合 Docker 和服务器部署
- **优势**：打包体积小，启动快

---

## 📝 验证部署

部署成功后，访问以下路径验证：

```bash
# 如果使用 basePath: "/assistant"
https://yourdomain.com/assistant/

# 信用卡助手
https://yourdomain.com/assistant/pmb-credit-card

# 理财助手
https://yourdomain.com/assistant/pmb-finance

# API 健康检查（需要自行添加健康检查端点）
https://yourdomain.com/assistant/api/chat
```

---

## 🐛 常见问题

### 1. 404 错误
- **原因**：basePath 配置与实际访问路径不匹配
- **解决**：确保访问时加上 `/assistant` 前缀，或移除 `basePath` 配置

### 2. API 调用失败
- **原因**：环境变量未正确配置
- **解决**：检查 `DEEPSEEK_API_KEY` 是否设置

### 3. 静态资源 404
- **原因**：Nginx 配置错误或文件权限问题
- **解决**：检查 Nginx 配置和文件路径

### 4. 跨域问题
- **原因**：从其他域访问 API
- **解决**：配置 CORS 或使用反向代理

---

## 📊 性能优化建议

1. **启用 CDN**：将静态资源部署到 CDN
2. **启用 Gzip/Brotli 压缩**：减小传输体积
3. **配置缓存策略**：合理设置静态资源缓存时间
4. **使用 PM2 集群模式**：充分利用多核 CPU
   ```bash
   pm2 start server.js -i max --name "pmobile-assistant"
   ```

---

## 📞 技术支持

如有部署问题，请检查：
1. Node.js 版本 >= 20
2. 环境变量配置正确
3. 防火墙端口已开放
4. 日志文件（`pm2 logs` 或 `docker logs`）

