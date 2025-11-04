"use client";

import { AssistantCloud } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";
import { AllToolsRegistry } from "@/components/assistant-ui/all-tools-registry";
import { FinanceConfig } from "./config";
import { allTools } from "@/lib/tools-registry";

const cloud = new AssistantCloud({
  baseUrl: process.env["NEXT_PUBLIC_ASSISTANT_BASE_URL"]!,
  anonymous: true,
});

export default function FinancePage() {
  const runtime = useChatRuntime({
    cloud,
    transport: new AssistantChatTransport({
      api: "/api/chat",
      body: {
        system: FinanceConfig.instruction,
        tools: allTools, // 使用所有工具，支持跨模块调用
        initialMessages: [
          {
            id: "welcome",
            role: "assistant",
            content: `${FinanceConfig.welcomeMessage} ${FinanceConfig.welcomeSubMessage}`,
          },
        ],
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
      <Thread
        welcomeMessage={FinanceConfig.welcomeMessage}
        welcomeSubMessage={FinanceConfig.welcomeSubMessage}
        suggestions={FinanceConfig.suggestions}
      />
    </AppLayout>
  );
}
