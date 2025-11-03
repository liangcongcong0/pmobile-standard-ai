"use client";

import { AssistantCloud } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { CreditCardThread } from "./credit-card-thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";
import { CreditCardConfig } from "./config";

const cloud = new AssistantCloud({
  baseUrl: process.env["NEXT_PUBLIC_ASSISTANT_BASE_URL"]!,
  anonymous: true,
});

export default function CreditCardPage() {
  const runtime = useChatRuntime({
    cloud,
    transport: new AssistantChatTransport({
      api: "/api/chat",
      body: {
        system: CreditCardConfig.instruction,
        initialMessages: [
          {
            id: "welcome",
            role: "assistant",
            content: `${CreditCardConfig.welcomeMessage} ${CreditCardConfig.welcomeSubMessage}`,
          },
        ],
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
      <CreditCardThread
        welcomeMessage={CreditCardConfig.welcomeMessage}
        welcomeSubMessage={CreditCardConfig.welcomeSubMessage}
        suggestions={CreditCardConfig.suggestions}
      />
    </AppLayout>
  );
}

