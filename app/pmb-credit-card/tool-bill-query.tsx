"use client";

import { makeAssistantTool, tool } from "@assistant-ui/react";
import { z } from "zod";

// Mock API：模拟查询信用卡账单数据（按日期和类型分组）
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

  // 生成已出账单（上月交易，按日期倒序）
  const issuedTransactionsByDate = [
    {
      date: "2025-10-28",
      transactions: [
        { merchant: "天猫超市", amount: 328.50, type: "购物消费", time: "14:32" },
        { merchant: "星巴克", amount: 45.00, type: "餐饮美食", time: "10:15" },
      ],
    },
    {
      date: "2025-10-27",
      transactions: [
        { merchant: "中国石化", amount: 500.00, type: "汽车交通", time: "18:20" },
        { merchant: "必胜客", amount: 198.00, type: "餐饮美食", time: "12:45" },
      ],
    },
    {
      date: "2025-10-25",
      transactions: [
        { merchant: "盒马鲜生", amount: 156.80, type: "购物消费", time: "19:30" },
        { merchant: "滴滴出行", amount: 38.50, type: "汽车交通", time: "08:15" },
      ],
    },
    {
      date: "2025-10-23",
      transactions: [
        { merchant: "万达影城", amount: 86.00, type: "文化娱乐", time: "20:00" },
        { merchant: "健身房", amount: 299.00, type: "运动健康", time: "18:30" },
      ],
    },
  ];

  // 生成未出账单（本月交易，按日期倒序）
  const unissuedTransactionsByDate = [
    {
      date: "2025-11-03",
      transactions: [
        { merchant: "京东商城", amount: 468.00, type: "购物消费", time: "15:20" },
        { merchant: "瑞幸咖啡", amount: 28.00, type: "餐饮美食", time: "09:30" },
      ],
    },
    {
      date: "2025-11-02",
      transactions: [
        { merchant: "海底捞", amount: 358.00, type: "餐饮美食", time: "19:00" },
        { merchant: "美团打车", amount: 42.50, type: "汽车交通", time: "22:15" },
      ],
    },
    {
      date: "2025-11-01",
      transactions: [
        { merchant: "711便利店", amount: 32.50, type: "购物消费", time: "07:45" },
        { merchant: "中国石化", amount: 450.00, type: "汽车交通", time: "17:30" },
      ],
    },
  ];

  // 处理已出账单
  const issuedBillsData = issuedTransactionsByDate.map((day) => ({
    date: day.date,
    totalAmount: parseFloat(
      day.transactions.reduce((sum, t) => sum + t.amount, 0).toFixed(2)
    ),
    transactions: day.transactions.map((t, idx) => ({
      id: `issued-${day.date}-${idx}`,
      merchant: t.merchant,
      amount: t.amount,
      type: t.type,
      time: t.time,
    })),
  }));

  const issuedTotal = issuedBillsData.reduce((sum, day) => sum + day.totalAmount, 0);

  // 处理未出账单
  const unissuedBillsData = unissuedTransactionsByDate.map((day) => ({
    date: day.date,
    totalAmount: parseFloat(
      day.transactions.reduce((sum, t) => sum + t.amount, 0).toFixed(2)
    ),
    transactions: day.transactions.map((t, idx) => ({
      id: `unissued-${day.date}-${idx}`,
      merchant: t.merchant,
      amount: t.amount,
      type: t.type,
      time: t.time,
    })),
  }));

  const unissuedTotal = unissuedBillsData.reduce(
    (sum, day) => sum + day.totalAmount,
    0
  );

  // 按类型分组数据生成
  const groupByType = (billsData: any[]) => {
    const typeMap = new Map<string, any[]>();
    
    billsData.forEach(day => {
      day.transactions.forEach((txn: any) => {
        if (!typeMap.has(txn.type)) {
          typeMap.set(txn.type, []);
        }
        typeMap.get(txn.type)!.push({ ...txn, date: day.date });
      });
    });

    const total = billsData.reduce((sum, day) => sum + day.totalAmount, 0);

    return Array.from(typeMap.entries()).map(([type, transactions]) => {
      const typeTotal = transactions.reduce((sum, t) => sum + t.amount, 0);
      return {
        type,
        totalAmount: parseFloat(typeTotal.toFixed(2)),
        percentage: parseFloat(((typeTotal / total) * 100).toFixed(2)),
        transactions,
      };
    }).sort((a, b) => b.totalAmount - a.totalAmount); // 按金额降序
  };

  const issuedByType = groupByType(issuedBillsData);
  const unissuedByType = groupByType(unissuedBillsData);

  return {
    issuedBills: {
      totalAmount: parseFloat(issuedTotal.toFixed(2)),
      dueDate: "2025-12-10", // 还款日
      transactionsByDate: issuedBillsData,
      transactionsByType: issuedByType,
    },
    unissuedBills: {
      totalAmount: parseFloat(unissuedTotal.toFixed(2)),
      billingDate: "2025-12-01", // 出账日
      transactionsByDate: unissuedBillsData,
      transactionsByType: unissuedByType,
    },
  };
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

