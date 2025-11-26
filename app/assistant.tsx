"use client";

import { AssistantCloud } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";
import { AllToolsRegistry } from "@/components/assistant-ui/all-tools-registry";
import { allTools } from "@/lib/tools-registry";
import { MainConfig } from "@/app/main-config";
import { getApiUrl, onApiUrlChange } from "@/lib/api-config";
import "@/lib/assistantcloud-sanitize";
import { useState, useEffect } from "react";

const cloud = new AssistantCloud({
  baseUrl: process.env["NEXT_PUBLIC_ASSISTANT_BASE_URL"]!,
  anonymous: true,
});

export const Assistant = () => {
  const [apiUrl, setApiUrl] = useState<string | null>(null);

  useEffect(() => {
    return onApiUrlChange((newUrl) => {
      setApiUrl(`${newUrl}/api/chat`);
    });
  }, []);

  if (apiUrl === null) {
    return null; // 等待配置加载
  }

  return <AssistantContent key={apiUrl} apiUrl={apiUrl} />;
};

const AssistantContent = ({ apiUrl }: { apiUrl: string }) => {
  const runtime = useChatRuntime({
    cloud,
    transport: new AssistantChatTransport({
      api: apiUrl,
      body: {
        // 传递系统指令和所有工具到AI
        system: MainConfig.instruction,
        tools: allTools,
      },
    }),
  });

  const breadcrumbs = [
    {
      label: "手机银行",
    },
    {
      label: "智能助手",
    },
  ];

  return (
    <AppLayout runtime={runtime} breadcrumbs={breadcrumbs}>
      {/* 注册所有工具组件和UI组件 */}
      <AllToolsRegistry />
      <Thread
        welcomeMessage={MainConfig.welcomeMessage}
        welcomeSubMessage={MainConfig.welcomeSubMessage}
        suggestions={MainConfig.suggestions}
      />
    </AppLayout>
  );
};
