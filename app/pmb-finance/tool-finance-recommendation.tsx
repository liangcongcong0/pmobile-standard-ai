"use client";

import { makeAssistantTool, tool } from "@assistant-ui/react";
import { z } from "zod";

// Mock API：模拟查询理财产品推荐数据
const mockFinanceRecommendationAPI = async (period?: string): Promise<any> => {
  // 模拟网络延迟
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // 从 JSON 文件读取 mock 数据
  const response = await fetch("./bankdata/finance-products.json");
  if (!response.ok) {
    throw new Error("Failed to fetch finance products data");
  }
  const data = await response.json();

  // 如果指定了期限，返回包含该期限的数据
  if (period) {
    return {
      ...data,
      selectedPeriod: period
    };
  }

  // 否则返回期限选择界面数据
  return data;
};

// 定义理财产品推荐工具
const financeRecommendationTool = tool({
  description:
    "推荐理财产品。当用户询问理财推荐、理财产品、如何理财、投资规划等相关问题时，必须调用此工具。可以先展示期限选择，用户选择后展示对应的产品列表。",
  parameters: z.object({
    period: z.enum(["anytime", "short", "long"]).optional().describe("投资期限：anytime-随时要用，short-放1-6个月，long-放6个月以上"),
  }),
  execute: async (args) => {
    console.log("[FinanceRecommendationTool] 开始执行查询...", args);
    try {
      const result = await mockFinanceRecommendationAPI(args.period);
      console.log("[FinanceRecommendationTool] 查询成功, result:", result);
      return result;
    } catch (error) {
      console.error("[FinanceRecommendationTool] 查询失败:", error);
      throw error;
    }
  },
});

// 创建并导出前端工具组件
export const FinanceRecommendationTool = makeAssistantTool({
  ...financeRecommendationTool,
  toolName: "recommendFinanceProducts",
});

