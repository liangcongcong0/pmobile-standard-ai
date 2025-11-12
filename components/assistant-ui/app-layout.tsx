"use client";

import * as React from "react";
import { AssistantRuntimeProvider } from "@assistant-ui/react";
import { useChatRuntime } from "@assistant-ui/react-ai-sdk";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { AppHeader, BreadcrumbItem } from "./app-header";
import "@/lib/stream-fix";
import "@/lib/tool-call-fix";
import "@/lib/assistantcloud-sanitize";

export interface AppLayoutProps {
  children: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  runtime: ReturnType<typeof useChatRuntime>;
}

export function AppLayout({ children, breadcrumbs, runtime }: AppLayoutProps) {
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <SidebarProvider>
        <div className="flex h-dvh w-full pr-0.5">
          <AppSidebar />
          <SidebarInset>
            <AppHeader breadcrumbs={breadcrumbs} />
            <div className="flex-1 overflow-hidden">
              {children}
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </AssistantRuntimeProvider>
  );
}

