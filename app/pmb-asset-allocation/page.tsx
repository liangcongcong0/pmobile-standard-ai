"use client";

import { AssistantCloud } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";
import { AllToolsRegistry } from "@/components/assistant-ui/all-tools-registry";
import { AssetAllocationConfig } from "./config";
import { allTools } from "@/lib/tools-registry";
import { getApiUrl, onApiUrlChange } from "@/lib/api-config";
import { useState, useEffect } from "react";

const cloud = new AssistantCloud({
  baseUrl: process.env["NEXT_PUBLIC_ASSISTANT_BASE_URL"]!,
  anonymous: true,
});

export default function AssetAllocationPage() {
  const [apiUrl, setApiUrl] = useState<string | null>(null);

  useEffect(() => {
    return onApiUrlChange((newUrl) => {
      setApiUrl(`${newUrl}/api/chat`);
    });
  }, []);

  if (apiUrl === null) {
    return null;
  }

  return <AssetAllocationPageContent key={apiUrl} apiUrl={apiUrl} />;
}

function AssetAllocationPageContent({ apiUrl }: { apiUrl: string }) {
  const runtime = useChatRuntime({
    cloud, // 启用 AssistantCloud 持久化存储
    // 注意：当使用 cloud 时，仍需提供 transport 用于实际的 AI 调用
    // cloud 负责线程管理和持久化，transport 负责与 AI 模型通信
    transport: new AssistantChatTransport({
      api: apiUrl,
      body: {
        system: AssetAllocationConfig.instruction,
        tools: allTools, // 使用所有工具，支持跨模块调用
      },
    }),
  });

  const breadcrumbs = [
    {
      label: "资产配置助手",
    },
    {
      label: "智能咨询",
    },
  ];

  return (
    <AppLayout runtime={runtime} breadcrumbs={breadcrumbs}>
      {/* 注册所有工具组件和UI组件 */}
      <AllToolsRegistry />
      <Thread
        welcomeMessage={AssetAllocationConfig.welcomeMessage}
        welcomeSubMessage={AssetAllocationConfig.welcomeSubMessage}
        suggestions={AssetAllocationConfig.suggestions}
      />
    </AppLayout>
  );
}

