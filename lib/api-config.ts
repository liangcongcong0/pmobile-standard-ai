/**
 * API 配置 - 运行时动态配置版本 (支持APP部署)
 * 
 * 配置优先级:
 * 1. config.json 文件 (推荐 - 适合APP部署)
 * 2. window.ENV 对象 (适合Web部署)
 * 3. NEXT_PUBLIC_API_BASE_URL (构建时配置)
 * 4. 空字符串 (使用相对路径)
 */

let cachedApiBaseUrl: string | null = null;

/**
 * 从config.json加载配置
 * 这样APP只需替换config.json文件即可修改API地址
 */
async function loadConfigFromFile(): Promise<string> {
    try {
        const response = await fetch('./config.json');
        if (response.ok) {
            const config = await response.json();
            return config.apiBaseUrl || '';
        }
    } catch (error) {
        console.warn('Failed to load config.json, using fallback', error);
    }
    return '';
}

/**
 * 运行时获取 API 基础 URL
 * 优先级：config.json > window.ENV > 构建时配置
 */
function getApiBaseUrl(): string {
    // 浏览器环境
    if (typeof window !== 'undefined') {
        // 优先从 window.ENV 获取（用于scripts注入的场景）
        const windowEnv = (window as any).ENV;
        if (windowEnv?.API_BASE_URL) {
            return windowEnv.API_BASE_URL;
        }
    }

    // 回退到构建时配置
    return process.env.NEXT_PUBLIC_API_BASE_URL || '';
}

// 初始化时使用同步方式，后续异步加载
// 初始化时使用同步方式，后续异步加载
export let API_BASE_URL = getApiBaseUrl();
let isConfigLoaded = false;

// 异步加载配置（仅在浏览器环境）
if (typeof window !== 'undefined') {
    loadConfigFromFile().then(url => {
        isConfigLoaded = true;
        if (url && url !== API_BASE_URL) {
            API_BASE_URL = url;
            cachedApiBaseUrl = url;
            console.log('[API Config] Loaded from config.json:', url);
        }
        // 总是通知监听器，标志着配置加载完成
        notifyListeners(API_BASE_URL);
    });
}

// 导出便捷函数 - 动态获取 API URL
// 这个函数会优先使用 config.json 中加载的值，而不是构建时的值
export function getApiUrl(endpoint: 'chat' | 'suggestQuestions'): string {
    const baseUrl = cachedApiBaseUrl || API_BASE_URL;
    return `${baseUrl}/api/${endpoint === 'chat' ? 'chat' : 'suggest-questions'}`;
}

// 运行时更新 API 地址（可选，用于动态切换）
export function updateApiBaseUrl(newUrl: string): void {
    API_BASE_URL = newUrl;
    cachedApiBaseUrl = newUrl;
    if (typeof window !== 'undefined') {
        (window as any).ENV = {
            ...(window as any).ENV,
            API_BASE_URL: newUrl,
        };
        console.log('[API Config] Updated API URL:', newUrl);
        notifyListeners(newUrl);
    }
}

// 监听 API 地址变化
type Listener = (newUrl: string) => void;
const listeners: Listener[] = [];

export function onApiUrlChange(listener: Listener): () => void {
    listeners.push(listener);
    // 如果配置已加载，立即回调
    if (isConfigLoaded) {
        listener(API_BASE_URL);
    }
    return () => {
        const index = listeners.indexOf(listener);
        if (index > -1) {
            listeners.splice(index, 1);
        }
    };
}

function notifyListeners(url: string) {
    listeners.forEach(listener => listener(url));
}
