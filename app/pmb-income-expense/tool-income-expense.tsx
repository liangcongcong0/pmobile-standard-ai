"use client";

import { makeAssistantTool, tool } from "@assistant-ui/react";
import { z } from "zod";

// Mock API：模拟查询收支数据
const mockQueryIncomeExpenseAPI = async (): Promise<{
  period: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  incomeDetails: Array<{
    name: string;
    bank: string;
    amount: number;
    time: string;
  }>;
  expenseDetails: Array<{
    name: string;
    bank: string;
    amount: number;
    time: string;
  }>;
  incomeCategories: Array<{
    name: string;
    percentage: number;
    count: number;
    amount: number;
    color: string;
  }>;
  expenseCategories: Array<{
    name: string;
    percentage: number;
    count: number;
    amount: number;
    color: string;
  }>;
}> => {
  // 模拟网络延迟
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // 从 JSON 文件读取 mock 数据
  const response = await fetch("./bankdata/income-expense.json");
  if (!response.ok) {
    throw new Error("Failed to fetch income expense data");
  }
  const data = await response.json();
  return data;
};

// 定义收支查询工具
const incomeExpenseTool = tool({
  description:
    "查询用户的收支分析报告。当用户询问收入、支出、账单、收支情况、财务分析等相关问题时，必须调用此工具。",
  parameters: z.object({
    confirm: z.boolean().optional().describe("是否确认查询收支"),
  }),
  execute: async (args) => {
    console.log("[IncomeExpenseTool] 开始执行查询...", args);
    try {
      const result = await mockQueryIncomeExpenseAPI();
      console.log("[IncomeExpenseTool] 查询成功, result:", result);
      return result;
    } catch (error) {
      console.error("[IncomeExpenseTool] 查询失败:", error);
      throw error;
    }
  },
});

// 创建并导出前端工具组件
export const IncomeExpenseTool = makeAssistantTool({
  ...incomeExpenseTool,
  toolName: "queryIncomeExpense",
});

