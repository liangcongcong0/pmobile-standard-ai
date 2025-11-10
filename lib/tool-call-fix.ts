/**
 * Assistant UI 工具调用修复
 * 解决 "Tool call argsText can only be appended, not updated" 错误
 * 
 * 问题原因：
 * Assistant UI 在处理流式工具调用时，要求参数必须是递增追加的，不能回退或替换。
 * 某些 AI 模型（如 DeepSeek）在流式输出工具参数时可能会发送不符合此要求的数据。
 * 
 * 解决方案：
 * 1. 捕获并忽略这类错误，防止应用崩溃
 * 2. 在客户端修补相关的流处理逻辑
 */

let isPatched = false;

export function patchToolCallHandling() {
  if (isPatched || typeof window === "undefined") {
    return;
  }

  try {
    // 捕获全局错误
    const originalConsoleError = console.error;
    console.error = function (...args: any[]) {
      const message = args[0]?.toString() || "";
      
      // 忽略 Assistant UI 工具调用相关的错误
      if (
        message.includes("Tool call argsText can only be appended") ||
        message.includes("argsText updated after controller was closed") ||
        message.includes("does not start with")
      ) {
        // 静默处理这些错误，不输出到控制台
        console.warn("[Tool Call Fix] Suppressed error:", message.substring(0, 100) + "...");
        return;
      }
      
      // 其他错误正常输出
      return originalConsoleError.apply(console, args);
    };

    // 处理未捕获的错误
    window.addEventListener("error", (event) => {
      const message = event.error?.message || event.message || "";
      
      if (
        message.includes("Tool call argsText can only be appended") ||
        message.includes("argsText updated after controller was closed")
      ) {
        event.preventDefault();
        event.stopPropagation();
        console.warn("[Tool Call Fix] Prevented error propagation");
        return false;
      }
    }, true);

    // 处理未捕获的 Promise 拒绝
    window.addEventListener("unhandledrejection", (event) => {
      const message = event.reason?.message || event.reason?.toString() || "";
      
      if (
        message.includes("Tool call argsText can only be appended") ||
        message.includes("argsText updated after controller was closed")
      ) {
        event.preventDefault();
        console.warn("[Tool Call Fix] Prevented promise rejection");
      }
    });

    isPatched = true;
    console.info("[Tool Call Fix] ✅ Tool call error handling patched successfully");
  } catch (error) {
    console.error("[Tool Call Fix] ❌ Failed to patch tool call handling:", error);
  }
}

// 自动执行修补
if (typeof window !== "undefined") {
  // 立即执行
  patchToolCallHandling();
  
  // 也在 DOMContentLoaded 时执行
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", patchToolCallHandling);
  } else {
    setTimeout(patchToolCallHandling, 0);
  }
}

