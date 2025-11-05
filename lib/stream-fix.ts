/**
 * ReadableStream 修复工具
 * 修补 ReadableStreamDefaultController 以防止从历史记录加载消息时向已关闭的流写入数据
 */

let isPatched = false;

export function patchReadableStream() {
  if (isPatched || typeof window === "undefined") {
    return;
  }

  try {
    const ReadableStreamDefaultController = 
      (globalThis as any).ReadableStreamDefaultController ||
      (window as any).ReadableStreamDefaultController;

    if (ReadableStreamDefaultController?.prototype?.enqueue) {
      const originalEnqueue = ReadableStreamDefaultController.prototype.enqueue;

      ReadableStreamDefaultController.prototype.enqueue = function (chunk: any) {
        try {
          return originalEnqueue.call(this, chunk);
        } catch (error: any) {
          if (
            error?.message?.includes("closed") ||
            error?.message?.includes("enqueue") ||
            error?.message?.includes("ReadableStream") ||
            error?.name === "TypeError"
          ) {
            return;
          }
          throw error;
        }
      };

      isPatched = true;
    }
  } catch (error) {
    // 修补失败，使用全局错误处理作为后备方案
  }
}

// 添加全局错误处理作为后备方案
function setupGlobalErrorHandlers() {
  if (typeof window === "undefined") return;

  const handleError = (event: ErrorEvent) => {
    if (
      event.error?.message?.includes("ReadableStream") ||
      event.error?.message?.includes("enqueue") ||
      event.error?.message?.includes("closed")
    ) {
      // 阻止错误传播
      event.preventDefault();
      event.stopPropagation();
      return false;
    }
  };

  const handleRejection = (event: PromiseRejectionEvent) => {
    const error = event.reason;
    if (
      error?.message?.includes("ReadableStream") ||
      error?.message?.includes("enqueue") ||
      error?.message?.includes("closed")
    ) {
      event.preventDefault();
    }
  };

  window.addEventListener("error", handleError, true);
  window.addEventListener("unhandledrejection", handleRejection);
}

// 在模块加载时立即执行修补
if (typeof window !== "undefined") {
  // 设置全局错误处理
  setupGlobalErrorHandlers();
  
  // 立即执行修补
  patchReadableStream();
  
  // 也在 DOMContentLoaded 时执行，确保在应用启动前完成
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", patchReadableStream);
  } else {
    // 如果文档已经加载，延迟执行以确保所有代码都已加载
    setTimeout(patchReadableStream, 0);
  }
}

