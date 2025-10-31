"use client";

import { AssistantCloud } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { AppLayout } from "@/components/assistant-ui/app-layout";

const cloud = new AssistantCloud({
  baseUrl: process.env["NEXT_PUBLIC_ASSISTANT_BASE_URL"]!,
  anonymous: true,
});

export const Assistant = () => {
  const runtime = useChatRuntime({
    cloud,
    transport: new AssistantChatTransport({
      api: "/api/chat", // API route
    }),
  });

  const breadcrumbs = [
    {
      label: "Build Your Own ChatGPT UX",
      href: "https://www.assistant-ui.com/docs/getting-started",
    },
    {
      label: "Starter Template",
    },
  ];

  return (
    <AppLayout runtime={runtime} breadcrumbs={breadcrumbs}>
      <Thread />
    </AppLayout>
  );
};
