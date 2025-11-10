"use client";

import { makeAssistantTool, tool } from "@assistant-ui/react";
import { z } from "zod";

/**
 * ECharts 图表展示工具
 * 用于接收 ECharts 配置并触发图表渲染
 */
const echartsDisplayTool = tool({
  description:
    "展示 ECharts 图表。当你需要向用户展示图表、可视化数据时（如饼图、柱状图、折线图等），必须调用此工具。接收 ECharts 配置对象。",
  parameters: z.object({
    option: z.any().describe("ECharts 图表配置对象，完整的 option 配置"),
    title: z.string().optional().describe("图表标题，用于卡片顶部展示"),
    description: z.string().optional().describe("图表描述，简要说明图表内容"),
    summary: z.string().optional().describe("数据分析总结，将显示在图表下方"),
  }),
  execute: async ({ option, title, description, summary }) => {
    console.log("[EChartsDisplayTool] 开始渲染图表...");
    console.log("[EChartsDisplayTool] option:", option);
    console.log("[EChartsDisplayTool] title:", title);
    console.log("[EChartsDisplayTool] description:", description);
    console.log("[EChartsDisplayTool] summary:", summary);

    // 工具执行成功，返回配置供UI组件使用
    return {
      success: true,
      option,
      title,
      description,
      summary,
      timestamp: new Date().toISOString(),
    };
  },
});

// 创建并导出前端工具组件
export const EChartsDisplayTool = makeAssistantTool({
  ...echartsDisplayTool,
  toolName: "displayECharts",
});

