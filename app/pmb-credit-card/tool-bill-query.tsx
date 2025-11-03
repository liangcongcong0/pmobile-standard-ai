"use client";

import { makeAssistantTool, tool } from "@assistant-ui/react";
import { z } from "zod";

// Mock API：模拟查询信用卡账单数据
const mockQueryBillAPI = async (): Promise<{
  issuedBills: {
    totalAmount: number;
    dueDate: string;
    categories: Array<{
      type: string;
      amount: number;
      count: number;
      transactions: Array<{
        id: string;
        merchant: string;
        amount: number;
        date: string;
        type: string;
      }>;
    }>;
  };
  unissuedBills: {
    totalAmount: number;
    billingDate: string;
    categories: Array<{
      type: string;
      amount: number;
      count: number;
      transactions: Array<{
        id: string;
        merchant: string;
        amount: number;
        date: string;
        type: string;
      }>;
    }>;
  };
}> => {
  // 模拟网络延迟
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Mock 数据：生成已出账单和未出账单数据
  const today = new Date();
  const lastMonth = new Date(today);
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  // 生成已出账单（上月）
  const issuedTransactions = [
    { merchant: "天猫超市", amount: 328.50, type: "购物消费" },
    { merchant: "盒马鲜生", amount: 156.80, type: "购物消费" },
    { merchant: "星巴克", amount: 45.00, type: "餐饮美食" },
    { merchant: "必胜客", amount: 198.00, type: "餐饮美食" },
    { merchant: "中国石化", amount: 500.00, type: "汽车交通" },
    { merchant: "滴滴出行", amount: 38.50, type: "汽车交通" },
    { merchant: "万达影城", amount: 86.00, type: "文化娱乐" },
    { merchant: "健身房", amount: 299.00, type: "运动健康" },
  ];

  // 生成未出账单（本月）
  const unissuedTransactions = [
    { merchant: "京东商城", amount: 468.00, type: "购物消费" },
    { merchant: "711便利店", amount: 32.50, type: "购物消费" },
    { merchant: "海底捞", amount: 358.00, type: "餐饮美食" },
    { merchant: "瑞幸咖啡", amount: 28.00, type: "餐饮美食" },
    { merchant: "中国石化", amount: 450.00, type: "汽车交通" },
    { merchant: "美团打车", amount: 42.50, type: "汽车交通" },
  ];

  // 按交易类型分类已出账单
  const issuedCategories = groupByType(issuedTransactions, lastMonth);
  const issuedTotal = issuedTransactions.reduce((sum, t) => sum + t.amount, 0);

  // 按交易类型分类未出账单
  const unissuedCategories = groupByType(unissuedTransactions, today);
  const unissuedTotal = unissuedTransactions.reduce((sum, t) => sum + t.amount, 0);

  return {
    issuedBills: {
      totalAmount: parseFloat(issuedTotal.toFixed(2)),
      dueDate: getNextMonthDate(10).toISOString().split("T")[0], // 下个月10号还款
      categories: issuedCategories,
    },
    unissuedBills: {
      totalAmount: parseFloat(unissuedTotal.toFixed(2)),
      billingDate: getNextMonthDate(1).toISOString().split("T")[0], // 下个月1号出账
      categories: unissuedCategories,
    },
  };
};

// 按类型分组交易
function groupByType(
  transactions: Array<{ merchant: string; amount: number; type: string }>,
  baseDate: Date
) {
  const groups = new Map<
    string,
    Array<{ id: string; merchant: string; amount: number; date: string; type: string }>
  >();

  transactions.forEach((t, index) => {
    const date = new Date(baseDate);
    date.setDate(date.getDate() - (transactions.length - index) * 2);

    const transaction = {
      id: `txn-${Date.now()}-${index}`,
      merchant: t.merchant,
      amount: t.amount,
      date: date.toISOString().split("T")[0],
      type: t.type,
    };

    if (!groups.has(t.type)) {
      groups.set(t.type, []);
    }
    groups.get(t.type)!.push(transaction);
  });

  return Array.from(groups.entries()).map(([type, txns]) => ({
    type,
    amount: parseFloat(txns.reduce((sum, t) => sum + t.amount, 0).toFixed(2)),
    count: txns.length,
    transactions: txns,
  }));
}

// 获取下个月指定日期
function getNextMonthDate(day: number): Date {
  const date = new Date();
  date.setMonth(date.getMonth() + 1);
  date.setDate(day);
  return date;
}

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

