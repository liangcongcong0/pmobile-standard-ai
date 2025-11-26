/**
 * API 服务器 - 独立部署方案
 * 
 * 这个文件提供了 API 路由的独立服务器实现
 * 用于配合静态前端的混合部署方案
 */

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || 'localhost';
const port = parseInt(process.env.PORT || '3001', 10);

// 创建 Next.js app 实例，只包含 API 路由
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    createServer(async (req, res) => {
        try {
            const parsedUrl = parse(req.url, true);
            const { pathname } = parsedUrl;

            // 只处理 API 路由
            if (pathname && pathname.startsWith('/api/')) {
                await handle(req, res, parsedUrl);
            } else {
                // 非 API 路由返回 404
                res.statusCode = 404;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Not Found' }));
            }
        } catch (err) {
            console.error('Error occurred handling', req.url, err);
            res.statusCode = 500;
            res.end('Internal Server Error');
        }
    })
        .once('error', (err) => {
            console.error(err);
            process.exit(1);
        })
        .listen(port, () => {
            console.log(
                `> API Server ready on http://${hostname}:${port}`
            );
        });
});
