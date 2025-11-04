"use client";

import { AssistantCloud } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";
import { allTools } from "@/lib/tools-registry";
import { MainConfig } from "@/app/main-config";
// 导入所有工具组件
import { BillQueryTool } from "@/app/pmb-credit-card/tool-bill-query";
import { BillQueryToolUI } from "@/app/pmb-credit-card/component-bill-query";
import { IncomeExpenseTool } from "@/app/pmb-income-expense/tool-income-expense";
import { IncomeExpenseToolUI } from "@/app/pmb-income-expense/component-income-expense";

const cloud = new AssistantCloud({
  baseUrl: process.env["NEXT_PUBLIC_ASSISTANT_BASE_URL"]!,
  anonymous: true,
});

export const Assistant = () => {
  const runtime = useChatRuntime({
    cloud,
    transport: new AssistantChatTransport({
      api: "/api/chat", // API route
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
      {/* 注册所有工具组件（包含执行逻辑） */}
      <BillQueryTool />
      <IncomeExpenseTool />
      {/* 注册所有工具 UI */}
      <BillQueryToolUI />
      <IncomeExpenseToolUI />
      <Thread
        welcomeMessage={MainConfig.welcomeMessage}
        welcomeSubMessage={MainConfig.welcomeSubMessage}
        suggestions={MainConfig.suggestions}
      />
    </AppLayout>
  );
};
