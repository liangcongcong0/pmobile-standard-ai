"use client";

import { AssistantCloud } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { FinanceThread } from "./finance-thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";
import { FinanceConfig } from "./config";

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
        tools: FinanceConfig.tools,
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
      <FinanceThread
        welcomeMessage={FinanceConfig.welcomeMessage}
        welcomeSubMessage={FinanceConfig.welcomeSubMessage}
        suggestions={FinanceConfig.suggestions}
      />
    </AppLayout>
  );
}
