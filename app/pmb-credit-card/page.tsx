"use client";

import { AssistantCloud } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { CreditCardThread } from "./credit-card-thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";
import { CreditCardConfig } from "./config";
import { BillQueryTool } from "./tool-bill-query";
import { BillQueryToolUI } from "./component-bill-query";

const cloud = new AssistantCloud({
  baseUrl: process.env["NEXT_PUBLIC_ASSISTANT_BASE_URL"]!,
  anonymous: true,
});

export default function CreditCardPage() {
  const runtime = useChatRuntime({
    cloud, // 启用 AssistantCloud 持久化存储
    // 注意：当使用 cloud 时，仍需提供 transport 用于实际的 AI 调用
    // cloud 负责线程管理和持久化，transport 负责与 AI 模型通信
    transport: new AssistantChatTransport({
      api: "/api/chat",
      body: {
        system: CreditCardConfig.instruction,
        tools: CreditCardConfig.tools,
      },
    }),
  });

  const breadcrumbs = [
    {
      label: "信用卡助手",
    },
    {
      label: "智能咨询",
    },
  ];

  return (
    <AppLayout runtime={runtime} breadcrumbs={breadcrumbs}>
      {/* 注册前端工具（包含执行逻辑） */}
      <BillQueryTool />
      {/* 注册工具 UI */}
      <BillQueryToolUI />
      <CreditCardThread
        welcomeMessage={CreditCardConfig.welcomeMessage}
        welcomeSubMessage={CreditCardConfig.welcomeSubMessage}
        suggestions={CreditCardConfig.suggestions}
      />
    </AppLayout>
  );
}

