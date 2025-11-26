/**
 * CORS 中间件
 * 用于处理跨域请求
 */

// 获取允许的源
function getAllowedOrigins(): string[] {
    const corsOrigin = process.env.CORS_ORIGIN;
    if (!corsOrigin) {
        // 如果未配置，允许所有源（仅用于开发环境）
        return ['*'];
    }
    // 支持多个源，用逗号分隔
    return corsOrigin.split(',').map(origin => origin.trim());
}

// 检查源是否被允许
function isOriginAllowed(origin: string | null): boolean {
    if (!origin) return true; // 同源请求

    const allowed = getAllowedOrigins();
    if (allowed.includes('*')) return true;

    return allowed.some(allowedOrigin => {
        // 支持通配符子域名，如 *.example.com
        if (allowedOrigin.startsWith('*.')) {
            const domain = allowedOrigin.substring(2);
            return origin.endsWith(domain);
        }
        return origin === allowedOrigin;
    });
}

// 生成 CORS 响应头
export function getCorsHeaders(request: Request): Record<string, string> {
    const origin = request.headers.get('origin');
    const headers: Record<string, string> = {
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
        'Access-Control-Max-Age': '86400', // 24 hours
    };

    // 设置 Access-Control-Allow-Origin
    if (origin && isOriginAllowed(origin)) {
        headers['Access-Control-Allow-Origin'] = origin;
        headers['Access-Control-Allow-Credentials'] = 'true';
    } else {
        const allowed = getAllowedOrigins();
        if (allowed.includes('*')) {
            headers['Access-Control-Allow-Origin'] = '*';
        }
    }

    return headers;
}

// OPTIONS 请求处理器
export function handleCorsPreFlight(request: Request): Response {
    return new Response(null, {
        status: 204,
        headers: getCorsHeaders(request),
    });
}

// 包装 Response 添加 CORS 头
export function withCors(response: Response, request: Request): Response {
    const corsHeaders = getCorsHeaders(request);

    // 创建新的 Headers 对象
    const headers = new Headers(response.headers);
    Object.entries(corsHeaders).forEach(([key, value]) => {
        headers.set(key, value);
    });

    // 返回新的 Response
    return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
    });
}
