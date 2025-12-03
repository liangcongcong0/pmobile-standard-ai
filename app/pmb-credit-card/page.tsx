"use client";

import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";
import { AllToolsRegistry } from "@/components/assistant-ui/all-tools-registry";
import { CreditCardConfig } from "./config";
import { allTools } from "@/lib/tools-registry";
import { getApiUrl, onApiUrlChange } from "@/lib/api-config";
import { useState, useEffect } from "react";

export default function CreditCardPage() {
  const [apiUrl, setApiUrl] = useState<string | null>(null);

  useEffect(() => {
    return onApiUrlChange((newUrl) => {
      setApiUrl(`${newUrl}/api/chat`);
    });
  }, []);

  if (apiUrl === null) {
    return null;
  }

  return <CreditCardPageContent key={apiUrl} apiUrl={apiUrl} />;
}

function CreditCardPageContent({ apiUrl }: { apiUrl: string }) {
  const runtime = useChatRuntime({
    transport: new AssistantChatTransport({
      api: apiUrl,
      body: {
        system: CreditCardConfig.instruction,
        tools: allTools, // 使用所有工具，支持跨模块调用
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
      {/* 注册所有工具组件和UI组件 */}
      <AllToolsRegistry />
      <Thread
        welcomeMessage={CreditCardConfig.welcomeMessage}
        welcomeSubMessage={CreditCardConfig.welcomeSubMessage}
        suggestions={CreditCardConfig.suggestions}
      />
    </AppLayout>
  );
}

