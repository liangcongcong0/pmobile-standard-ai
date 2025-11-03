"use client";

import { makeAssistantToolUI } from "@assistant-ui/react";
import { useState } from "react";
import { Calendar, CreditCard, FileText, Wallet, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BillQueryArgs = {
  confirm?: boolean;
};

type BillQueryResult = {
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
};

export const BillQueryToolUI = makeAssistantToolUI<BillQueryArgs, BillQueryResult>({
  toolName: "queryCreditCardBill",
  render: ({ result, status, args }) => {
    console.log("[BillQueryToolUI] ==== 渲染被调用 ====");
    console.log("[BillQueryToolUI] args:", args);
    console.log("[BillQueryToolUI] status:", status);
    console.log("[BillQueryToolUI] result:", result);
    console.log("[BillQueryToolUI] result type:", typeof result);
    console.log("[BillQueryToolUI] result keys:", result ? Object.keys(result) : "null");
    
    // 加载状态
    if (status.type === "running") {
      return (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/50 p-4">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground">正在查询账单信息...</span>
        </div>
      );
    }

    // 错误状态
    if (status.type === "incomplete" && status.reason === "error") {
      return (
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
          <p className="text-sm text-destructive">查询失败：无法获取账单数据</p>
        </div>
      );
    }

    // 没有结果
    if (!result) {
      return null;
    }

    return <BillCard data={result} />;
  },
});

const BillCard = ({ data }: { data: BillQueryResult }) => {
  const [activeTab, setActiveTab] = useState<"issued" | "unissued">("issued");

  const handleViewDetails = () => {
    alert("手机银行信用卡账单明细页");
  };

  const handleRepay = () => {
    alert("手机银行信用卡还款页面");
  };

  // 格式化日期显示
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  const currentBillData = activeTab === "issued" ? data.issuedBills : data.unissuedBills;

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      {/* 卡片头部 */}
      <div className="border-b border-border bg-muted/30 px-4 py-3">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">信用卡账单</h3>
        </div>
      </div>

      {/* 页签切换 */}
      <div className="flex border-b border-border bg-background">
        <button
          onClick={() => setActiveTab("issued")}
          className={cn(
            "flex-1 px-4 py-3 text-sm font-medium transition-colors",
            activeTab === "issued"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          已出账单
        </button>
        <button
          onClick={() => setActiveTab("unissued")}
          className={cn(
            "flex-1 px-4 py-3 text-sm font-medium transition-colors",
            activeTab === "unissued"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          未出账单
        </button>
      </div>

      {/* 账单概览 */}
      <div className="border-b border-border bg-gradient-to-br from-primary/5 to-primary/10 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">
              {activeTab === "issued" ? "应还金额" : "当前消费"}
            </p>
            <p className="mt-1 text-3xl font-bold text-foreground">
              ¥{currentBillData.totalAmount.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>
                {activeTab === "issued"
                  ? `还款日：${formatDate(data.issuedBills.dueDate)}`
                  : `出账日：${formatDate(data.unissuedBills.billingDate)}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 按交易类型分类 */}
      <div className="p-4">
        <h4 className="mb-3 text-sm font-medium text-foreground">按交易类型分类</h4>
        <div className="space-y-3">
          {currentBillData.categories.map((category, index) => (
            <div
              key={`${category.type}-${index}`}
              className="rounded-lg border border-border bg-muted/30 p-3 transition-colors hover:bg-muted/50"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{category.type}</p>
                    <p className="text-xs text-muted-foreground">{category.count} 笔交易</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-semibold text-foreground">
                    ¥{category.amount.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* 交易明细列表 */}
              <div className="mt-3 space-y-2 border-t border-border/50 pt-3">
                {category.transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">{transaction.date}</span>
                      <span className="text-foreground">{transaction.merchant}</span>
                    </div>
                    <span className="font-medium text-foreground">
                      ¥{transaction.amount.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="border-t border-border bg-muted/20 p-4">
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleViewDetails}
          >
            <FileText className="mr-2 h-4 w-4" />
            查看明细
            <ChevronRight className="ml-auto h-4 w-4" />
          </Button>
          {activeTab === "issued" && (
            <Button
              variant="default"
              className="w-full"
              onClick={handleRepay}
            >
              <Wallet className="mr-2 h-4 w-4" />
              去还款
              <ChevronRight className="ml-auto h-4 w-4" />
            </Button>
          )}
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          * 以上数据仅供参考，实际金额以银行系统为准
        </p>
      </div>
    </div>
  );
};

