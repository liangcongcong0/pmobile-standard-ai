"use client";

import { makeAssistantTool, tool } from "@assistant-ui/react";
import { z } from "zod";

// Mock API：模拟查询信用卡账单数据
const mockQueryBillAPI = async (): Promise<{
  issuedBills: {
    totalAmount: number;
    dueDate: string;
    transactionsByDate: Array<{
      date: string;
      totalAmount: number;
      transactions: Array<{
        id: string;
        merchant: string;
        amount: number;
        type: string;
        time: string;
        date?: string;
      }>;
    }>;
    transactionsByType: Array<{
      type: string;
      totalAmount: number;
      percentage: number;
      transactions: Array<{
        id: string;
        merchant: string;
        amount: number;
        type: string;
        time: string;
        date?: string;
      }>;
    }>;
  };
  unissuedBills: {
    totalAmount: number;
    billingDate: string;
    transactionsByDate: Array<{
      date: string;
      totalAmount: number;
      transactions: Array<{
        id: string;
        merchant: string;
        amount: number;
        type: string;
        time: string;
        date?: string;
      }>;
    }>;
    transactionsByType: Array<{
      type: string;
      totalAmount: number;
      percentage: number;
      transactions: Array<{
        id: string;
        merchant: string;
        amount: number;
        type: string;
        time: string;
        date?: string;
      }>;
    }>;
  };
}> => {
  // 模拟网络延迟
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // 从 JSON 文件读取 mock 数据
  const response = await fetch("./bankdata/credit-card-bill.json");
  if (!response.ok) {
    throw new Error("Failed to fetch credit card bill data");
  }
  const data = await response.json();
  return data;
};


// 定义账单查询工具
const billQueryTool = tool({
  description:
    "查询用户的信用卡账单信息。当用户询问账单、消费记录、还款金额、账单明细等相关问题时，必须调用此工具。",
  parameters: z.object({
    confirm: z.boolean().optional().describe("是否确认查询账单"),
  }),
  execute: async (args) => {
    console.log("[BillQueryTool] 开始执行查询...", args);
    try {
      const result = await mockQueryBillAPI();
      console.log("[BillQueryTool] 查询成功, result:", result);
      return result;
    } catch (error) {
      console.error("[BillQueryTool] 查询失败:", error);
      throw error;
    }
  },
});

// 创建并导出前端工具组件
export const BillQueryTool = makeAssistantTool({
  ...billQueryTool,
  toolName: "queryCreditCardBill",
});

