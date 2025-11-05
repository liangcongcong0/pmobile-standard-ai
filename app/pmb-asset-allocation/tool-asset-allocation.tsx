"use client";

import { makeAssistantTool, tool } from "@assistant-ui/react";
import { z } from "zod";

// Mock API：模拟查询资产配置数据
const mockQueryAssetAllocationAPI = async (): Promise<{
  totalAssets: number;
  liquidAssets: {
    name: string;
    iconColor: string;
    currentAmount: number;
    currentPercentage: number;
    targetAmount: number;
    targetPercentage: number;
    status: "high" | "low" | "normal";
    statusText: string;
    actionType: "recommend" | "view";
    actionText: string;
    description: string;
  };
  stableAssets: {
    name: string;
    iconColor: string;
    currentAmount: number;
    currentPercentage: number;
    targetAmount: number;
    targetPercentage: number;
    status: "high" | "low" | "normal";
    statusText: string;
    actionType: "recommend" | "view";
    actionText: string;
    description: string;
  };
  aggressiveAssets: {
    name: string;
    iconColor: string;
    currentAmount: number;
    currentPercentage: number;
    targetAmount: number;
    targetPercentage: number;
    status: "high" | "low" | "normal";
    statusText: string;
    actionType: "recommend" | "view";
    actionText: string;
    description: string;
  };
  insuranceAssets: {
    name: string;
    iconColor: string;
    items: Array<{
      name: string;
      status: "covered" | "notCovered";
      statusText: string;
    }>;
    description: string;
  };
}> => {
  // 模拟网络延迟
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // 从 JSON 文件读取 mock 数据
  const response = await fetch("/bankdata/asset-allocation.json");
  if (!response.ok) {
    throw new Error("Failed to fetch asset allocation data");
  }
  const data = await response.json();
  return data;
};


// 定义资产配置查询工具
const assetAllocationTool = tool({
  description:
    "查询用户的完整资产配置信息，包括活钱资产、稳健资产、进取资产和保障资产的当前配置情况。此工具会返回资产配置卡片，但调用后必须根据用户问题类型输出针对性的文字分析和总结。仅在用户明确要求查询资产配置、查看资产配置情况、或需要基于实际配置数据给出建议时调用。",
  parameters: z.object({
    confirm: z.boolean().optional().describe("是否确认查询资产配置"),
  }),
  execute: async (args) => {
    console.log("[AssetAllocationTool] 开始执行查询...", args);
    try {
      const result = await mockQueryAssetAllocationAPI();
      console.log("[AssetAllocationTool] 查询成功, result:", result);
      return result;
    } catch (error) {
      console.error("[AssetAllocationTool] 查询失败:", error);
      throw error;
    }
  },
});

// 创建并导出前端工具组件
export const AssetAllocationTool = makeAssistantTool({
  ...assetAllocationTool,
  toolName: "queryAssetAllocation",
});

