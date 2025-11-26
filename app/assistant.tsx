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
import { getApiUrl } from "@/lib/api-config";
import "@/lib/assistantcloud-sanitize";

const cloud = new AssistantCloud({
  baseUrl: process.env["NEXT_PUBLIC_ASSISTANT_BASE_URL"]!,
  anonymous: true,
});

export const Assistant = () => {
  const runtime = useChatRuntime({
    cloud,
    transport: new AssistantChatTransport({
      api: getApiUrl("chat"), // API route (configurable)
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
