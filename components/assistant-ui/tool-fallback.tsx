import type { ToolCallMessagePartComponent } from "@assistant-ui/react";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// 提取结果中的文本内容
const extractTextContent = (result: any): string | null => {
  if (!result) return null;

  // 如果结果本身就是字符串
  if (typeof result === "string") {
    return result;
  }

  // 如果结果是对象,尝试提取text字段
  if (typeof result === "object") {
    // 直接的text字段
    if (result.text && typeof result.text === "string") {
      return result.text;
    }

    // 嵌套的content.text
    if (result.content && typeof result.content === "object" && result.content.text) {
      return result.content.text;
    }

    // 数组中的text内容
    if (Array.isArray(result.content)) {
      const textContent = result.content
        .filter((item: any) => item.type === "text" && item.text)
        .map((item: any) => item.text)
        .join("\n\n");
      if (textContent) return textContent;
    }
  }

  return null;
};

export const ToolFallback: ToolCallMessagePartComponent = ({
  toolName,
  argsText,
  result,
}) => {
  console.log("[ToolFallback] 被调用，toolName:", toolName, "result:", result);
  const [isCollapsed, setIsCollapsed] = useState(true);

  // 提取文本内容
  const textContent = extractTextContent(result);

  return (
    <div className="aui-tool-fallback-root mb-4 flex w-full flex-col gap-3">
      {/* 工具调用详情 - 折叠面板 */}
      <div className="rounded-lg border border-border/50">
        <div
          className="aui-tool-fallback-header flex items-center gap-2 px-4 py-3 cursor-pointer hover:bg-muted/50 transition-colors"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <CheckIcon className="aui-tool-fallback-icon size-4 text-green-600 dark:text-green-400" />
          <p className="aui-tool-fallback-title flex-grow text-sm text-muted-foreground">
            工具调用: <span className="font-medium text-foreground">{toolName}</span>
          </p>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            {isCollapsed ? <ChevronDownIcon className="size-4" /> : <ChevronUpIcon className="size-4" />}
          </Button>
        </div>

        {!isCollapsed && (
          <div className="aui-tool-fallback-content flex flex-col gap-3 border-t border-border/50 p-4 bg-muted/20">
            {/* 参数 */}
            {argsText && (
              <div className="aui-tool-fallback-args-root">
                <p className="text-xs font-semibold text-muted-foreground mb-2">参数:</p>
                <pre className="aui-tool-fallback-args-value text-xs bg-background/50 rounded p-2 overflow-x-auto">
                  {argsText}
                </pre>
              </div>
            )}

            {/* 完整返回结果 */}
            {result !== undefined && (
              <div className="aui-tool-fallback-result-root">
                <p className="text-xs font-semibold text-muted-foreground mb-2">完整返回:</p>
                <pre className="aui-tool-fallback-result-content text-xs bg-background/50 rounded p-2 overflow-x-auto max-h-96 overflow-y-auto">
                  {typeof result === "string"
                    ? result
                    : JSON.stringify(result, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 文本内容卡片 - 如果有text则展示 */}
      {textContent && (
        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
            >
              {textContent}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};
