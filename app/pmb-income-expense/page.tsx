"use client";

import { AssistantCloud } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { IncomeExpenseThread } from "./income-expense-thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";
import { IncomeExpenseConfig } from "./config";
import { IncomeExpenseTool } from "./tool-income-expense";
import { IncomeExpenseToolUI } from "./component-income-expense";

const cloud = new AssistantCloud({
  baseUrl: process.env["NEXT_PUBLIC_ASSISTANT_BASE_URL"]!,
  anonymous: true,
});

export default function IncomeExpensePage() {
  const runtime = useChatRuntime({
    cloud, // 启用 AssistantCloud 持久化存储
    // 注意：当使用 cloud 时，仍需提供 transport 用于实际的 AI 调用
    // cloud 负责线程管理和持久化，transport 负责与 AI 模型通信
    transport: new AssistantChatTransport({
      api: "/api/chat",
      body: {
        system: IncomeExpenseConfig.instruction,
        tools: IncomeExpenseConfig.tools,
      },
    }),
  });

  const breadcrumbs = [
    {
      label: "收支分析助手",
    },
    {
      label: "智能咨询",
    },
  ];

  return (
    <AppLayout runtime={runtime} breadcrumbs={breadcrumbs}>
      {/* 注册前端工具（包含执行逻辑） */}
      <IncomeExpenseTool />
      {/* 注册工具 UI */}
      <IncomeExpenseToolUI />
      <IncomeExpenseThread
        welcomeMessage={IncomeExpenseConfig.welcomeMessage}
        welcomeSubMessage={IncomeExpenseConfig.welcomeSubMessage}
        suggestions={IncomeExpenseConfig.suggestions}
      />
    </AppLayout>
  );
}

