"use client";

import { useEffect, useRef, useState } from "react";
import { AssistantCloud, useThreadRuntime } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";
import { AllToolsRegistry } from "@/components/assistant-ui/all-tools-registry";
import { FinanceConfig } from "./config";
import { allTools } from "@/lib/tools-registry";
import { getApiUrl, onApiUrlChange } from "@/lib/api-config";

const cloud = new AssistantCloud({
  baseUrl: process.env["NEXT_PUBLIC_ASSISTANT_BASE_URL"]!,
  anonymous: true,
});

export default function FinancePage() {
  const [apiUrl, setApiUrl] = useState<string | null>(null);

  useEffect(() => {
    return onApiUrlChange((newUrl) => {
      setApiUrl(`${newUrl}/api/chat`);
    });
  }, []);

  if (apiUrl === null) {
    return null;
  }

  return <FinancePageContent key={apiUrl} apiUrl={apiUrl} />;
}

function FinancePageContent({ apiUrl }: { apiUrl: string }) {
  const runtime = useChatRuntime({
    cloud,
    transport: new AssistantChatTransport({
      api: apiUrl,
      body: {
        system: FinanceConfig.instruction,
        tools: allTools, // 使用所有工具，支持跨模块调用
      },
    }),
  });

  const breadcrumbs = [
    {
      label: "理财助手",
    },
    {
      label: "智能咨询",
    },
  ];

  return (
    <AppLayout runtime={runtime} breadcrumbs={breadcrumbs}>
      {/* 注册所有工具组件和UI组件 */}
      <AllToolsRegistry />
      <FinanceThreadWrapper />
    </AppLayout>
  );
}

// 内部组件，可以访问 runtime context
function FinanceThreadWrapper() {
  const hasInitialized = useRef(false);
  const threadRuntime = useThreadRuntime();

  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    const getFinanceName = async () => {
      try {
        const resp = await (window as any).AIJSBridge?.call(
          "AIOpenStageHandler",
          {
            action: "sessionGetString",
            key: "financeName",
          }
        );
        const financeName = resp?.data;

        // 只有在成功获取到有效的 financeName 时才自动发送消息
        if (financeName && typeof financeName === "string" && financeName.trim()) {
          console.log("financeName", financeName);

          // 使用 threadRuntime.append 发送消息
          threadRuntime.append({
            role: "user",
            content: [
              {
                type: "text",
                text: `请帮我分析这个理财产品：${financeName}`,
              },
            ],
          });
        } else {
          console.log("未获取到理财产品名称，显示默认欢迎页面");
        }
      } catch (error) {
        console.error("获取理财产品名称失败:", error);
        // 出错时不做任何操作，保持默认欢迎页面
      }
    };

    // 延迟执行，确保组件已完全挂载
    setTimeout(getFinanceName, 100);
  }, [threadRuntime]);

  return (
    <Thread
      welcomeMessage={FinanceConfig.welcomeMessage}
      welcomeSubMessage={FinanceConfig.welcomeSubMessage}
      suggestions={FinanceConfig.suggestions}
    />
  );
}
