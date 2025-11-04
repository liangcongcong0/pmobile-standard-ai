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

  return {
    period: "2025年4月",
    totalIncome: 15231.21,
    totalExpense: 11231.21,
    balance: 4000.00,
    incomeDetails: [
      {
        name: "招商银行-张三",
        bank: "科蓝银行 (I244)",
        amount: 2000.00,
        time: "2025-04-20 15:12:34"
      },
      {
        name: "招商银行-张三",
        bank: "科蓝银行 (I244)",
        amount: 2000.00,
        time: "2025-04-19 15:12:34"
      },
      {
        name: "银证转账",
        bank: "科蓝银行 (I244)",
        amount: 2000.00,
        time: "2025-04-17 15:12:34"
      },
      {
        name: "工资收入",
        bank: "科蓝银行 (I244)",
        amount: 8000.00,
        time: "2025-04-05 10:00:00"
      },
      {
        name: "投资收益",
        bank: "科蓝银行 (I244)",
        amount: 1231.21,
        time: "2025-04-15 14:30:00"
      }
    ],
    expenseDetails: [
      {
        name: "向他人转账",
        bank: "科蓝银行 (I244)",
        amount: 8000.00,
        time: "2025-04-18 14:32:00"
      },
      {
        name: "餐饮",
        bank: "科蓝银行 (I244)",
        amount: 2000.00,
        time: "2025-04-17 12:15:00"
      },
      {
        name: "出行",
        bank: "科蓝银行 (I244)",
        amount: 1000.00,
        time: "2025-04-16 08:30:00"
      },
      {
        name: "购物消费",
        bank: "科蓝银行 (I244)",
        amount: 231.21,
        time: "2025-04-10 16:45:00"
      }
    ],
    incomeCategories: [
      {
        name: "他人转账",
        percentage: 52.52,
        count: 3,
        amount: 8000.00,
        color: "#FF4D4F"
      },
      {
        name: "股票",
        percentage: 26.26,
        count: 1,
        amount: 4000.00,
        color: "#FF7875"
      },
      {
        name: "公积金提取",
        percentage: 19.70,
        count: 1,
        amount: 3000.00,
        color: "#FFA39E"
      }
    ],
    expenseCategories: [
      {
        name: "向他人转账",
        percentage: 71.81,
        count: 1,
        amount: 8000.00,
        color: "#03B57A"
      },
      {
        name: "餐饮",
        percentage: 17.31,
        count: 5,
        amount: 2000.00,
        color: "#36CFC9"
      },
      {
        name: "出行",
        percentage: 8.65,
        count: 2,
        amount: 1000.00,
        color: "#5CDBD3"
      }
    ]
  };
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

