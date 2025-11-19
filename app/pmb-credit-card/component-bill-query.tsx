"use client";

import { makeAssistantToolUI } from "@assistant-ui/react";
import { useState, useEffect } from "react";
import { Calendar, CreditCard, FileText, Wallet, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RelatedQuestions, resetRelatedQuestionsState } from "@/components/assistant-ui/related-questions";

type BillQueryArgs = {
  confirm?: boolean;
};

type TransactionItem = {
  id: string;
  merchant: string;
  amount: number;
  type: string;
  time: string;
  date?: string;
};

type BillQueryResult = {
  issuedBills: {
    totalAmount: number;
    dueDate: string;
    transactionsByDate: Array<{
      date: string;
      totalAmount: number;
      transactions: Array<TransactionItem>;
    }>;
    transactionsByType: Array<{
      type: string;
      totalAmount: number;
      percentage: number;
      transactions: Array<TransactionItem>;
    }>;
  };
  unissuedBills: {
    totalAmount: number;
    billingDate: string;
    transactionsByDate: Array<{
      date: string;
      totalAmount: number;
      transactions: Array<TransactionItem>;
    }>;
    transactionsByType: Array<{
      type: string;
      totalAmount: number;
      percentage: number;
      transactions: Array<TransactionItem>;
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

    // 当工具首次成功返回结果时，重置推荐问题点击状态
    useEffect(() => {
      if (result) {
        resetRelatedQuestionsState();
      }
    }, [result]);

    // 加载状态
    if (status.type === "running") {
      return (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/50 p-4">
          <div
            className="h-4 w-4 animate-spin rounded-full border-2 border-t-transparent"
            style={{
              borderColor: '#9A86FC transparent transparent transparent'
            }}
          />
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

    return (
      <>
        <BillCard data={result} />
        <RelatedQuestions
          questions={[
            "最低还款额是多少？",
            "如何查询积分？",
            "信用卡额度如何提升？"
          ]}
        />
      </>
    );
  },
});

const BillCard = ({ data }: { data: BillQueryResult }) => {
  const [activeTab, setActiveTab] = useState<"issued" | "unissued">("issued");
  const [viewMode, setViewMode] = useState<"type" | "date">("type"); // 类型 or 日期
  const [showAll, setShowAll] = useState(false); // 是否展示全部

  const handleRepay = () => {
    // alert(JSON.stringify(data));
        (window as any).AIJSBridge?.call('AIOpenStageHandler', { action: 'openStage', stageName: `main.billRepaymentResult?surPayedAmt=${data.issuedBills.totalAmount}` })
          .then((response: any) => {
            console.log('成功: ' + JSON.stringify(response));
          })
          .catch((error: any) => {
            console.log('错误: ' + error);
          });
  };

  // 格式化日期显示（完整版，用于交易日期）
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    // 判断是否是今年
    const today = new Date();
    const isCurrentYear = year === today.getFullYear();

    // 判断是今天、昨天还是其他
    const todayStr = today.toISOString().split('T')[0];
    const yesterdayDate = new Date(today);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStr = yesterdayDate.toISOString().split('T')[0];

    if (dateStr === todayStr) {
      return `今天 ${month}月${day}日`;
    } else if (dateStr === yesterdayStr) {
      return `昨天 ${month}月${day}日`;
    } else if (isCurrentYear) {
      return `${month}月${day}日`;
    } else {
      return `${year}年${month}月${day}日`;
    }
  };

  // 格式化还款日/出账日（简洁版）
  const formatSimpleDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  const currentBillData = activeTab === "issued" ? data.issuedBills : data.unissuedBills;

  // 获取要显示的数据（限制前3条或全部）
  const getDisplayData = () => {
    if (viewMode === "type") {
      const typeData = currentBillData.transactionsByType;
      return showAll ? typeData : typeData.slice(0, 3);
    } else {
      const dateData = currentBillData.transactionsByDate;
      return showAll ? dateData : dateData.slice(0, 3);
    }
  };

  const displayData = getDisplayData();
  const hasMore = viewMode === "type"
    ? currentBillData.transactionsByType.length > 3
    : currentBillData.transactionsByDate.length > 3;

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      {/* 卡片头部 */}
      <div
        className="border-b border-border px-4 py-3"
        style={{
          background: 'linear-gradient(148deg, rgba(154, 134, 252, 0.1) 0%, rgba(84, 101, 250, 0.1) 100%)'
        }}
      >
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" style={{ color: '#5465FA' }} />
          <h3 className="text-lg font-semibold text-foreground">信用卡账单</h3>
        </div>
      </div>

      {/* 页签切换 */}
      <div className="flex border-b border-border bg-background">
        <button
          onClick={() => setActiveTab("issued")}
          className={cn(
            "flex-1 px-4 py-3 text-sm font-medium transition-colors relative",
            activeTab === "issued"
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
          style={activeTab === "issued" ? {
            borderBottom: '2px solid',
            borderImage: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%) 1',
            color: '#5465FA'
          } : {}}
        >
          已出账单
        </button>
        <button
          onClick={() => setActiveTab("unissued")}
          className={cn(
            "flex-1 px-4 py-3 text-sm font-medium transition-colors relative",
            activeTab === "unissued"
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
          style={activeTab === "unissued" ? {
            borderBottom: '2px solid',
            borderImage: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%) 1',
            color: '#5465FA'
          } : {}}
        >
          未出账单
        </button>
      </div>

      {/* 账单概览 */}
      <div
        className="border-b border-border p-4"
        style={{
          background: 'linear-gradient(148deg, rgba(154, 134, 252, 0.08) 0%, rgba(84, 101, 250, 0.08) 100%)'
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">
              {activeTab === "issued" ? "应还金额" : "当前消费"}
            </p>
            <p
              className="mt-1 text-3xl font-bold"
              style={{
                background: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              ¥{currentBillData.totalAmount.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" style={{ color: '#5465FA' }} />
              <span>
                {activeTab === "issued"
                  ? `还款日：${formatSimpleDate(data.issuedBills.dueDate)}`
                  : `出账日：${formatSimpleDate(data.unissuedBills.billingDate)}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 视图切换按钮 */}
      <div className="border-b border-border bg-background px-4 py-3">
        <div className="flex gap-2">
          <Button
            variant={viewMode === "type" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setViewMode("type");
              setShowAll(false);
            }}
            className={viewMode === "type" ? "text-white shadow-md" : "border-[#9A86FC] text-[#5465FA]"}
            style={viewMode === "type" ? {
              background: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)'
            } : {}}
          >
            按类型
          </Button>
          <Button
            variant={viewMode === "date" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setViewMode("date");
              setShowAll(false);
            }}
            className={viewMode === "date" ? "text-white shadow-md" : "border-[#9A86FC] text-[#5465FA]"}
            style={viewMode === "date" ? {
              background: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)'
            } : {}}
          >
            按日期
          </Button>
        </div>
      </div>

      {/* 按类型展示 */}
      {viewMode === "type" && (
        <div className="p-4">
          <div className="space-y-3">
            {displayData.map((typeData: any, index: number) => (
              <div
                key={`${typeData.type}-${index}`}
                className="rounded-lg border border-border bg-muted/30 p-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full"
                      style={{
                        background: 'linear-gradient(148deg, rgba(154, 134, 252, 0.15) 0%, rgba(84, 101, 250, 0.15) 100%)'
                      }}
                    >
                      <FileText className="h-5 w-5" style={{ color: '#5465FA' }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{typeData.type}</p>
                      <p className="text-xs text-muted-foreground">{typeData.percentage.toFixed(2)}%</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-semibold text-foreground">
                      ¥{typeData.totalAmount.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 按日期展示交易明细 */}
      {viewMode === "date" && (
        <div className="p-4">
          <div className="space-y-3">
            {displayData.map((dayData: any, index: number) => (
              <div
                key={`${dayData.date}-${index}`}
                className="rounded-lg border border-border bg-muted/30 p-3"
              >
                {/* 日期标题 */}
                <div className="mb-3 flex items-center justify-between pb-2 border-b border-border/50">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" style={{ color: '#5465FA' }} />
                    <span className="text-sm font-medium text-foreground">
                      {formatDate(dayData.date)}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    ¥{dayData.totalAmount.toFixed(2)}
                  </span>
                </div>

                {/* 该日期的交易列表 */}
                <div className="space-y-2">
                  {dayData.transactions.map((transaction: any) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between py-2"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-full"
                          style={{
                            background: 'linear-gradient(148deg, rgba(154, 134, 252, 0.15) 0%, rgba(84, 101, 250, 0.15) 100%)'
                          }}
                        >
                          <FileText className="h-4 w-4" style={{ color: '#5465FA' }} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {transaction.merchant}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{transaction.time}</span>
                            <span>·</span>
                            <span>{transaction.type}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-semibold text-foreground">
                          ¥{transaction.amount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 展开/收起按钮 */}
      {hasMore && (
        <div className="border-t border-border bg-background px-4 py-3">
          <Button
            variant="ghost"
            className="w-full text-[#5465FA] hover:bg-[#9A86FC]/10"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "收起" : "展开"}
            <ChevronRight className={cn("ml-2 h-4 w-4 transition-transform", showAll && "rotate-90")} />
          </Button>
        </div>
      )}

      {/* 操作按钮 - 仅保留去还款 */}
      {activeTab === "issued" && (
        <div className="border-t border-border bg-muted/20 p-4">
          <Button
            className="w-full border-0 text-white shadow-md hover:shadow-lg transition-all"
            style={{
              background: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)'
            }}
            onClick={handleRepay}
          >
            <Wallet className="mr-2 h-4 w-4" />
            去还款
            <ChevronRight className="ml-auto h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
};



