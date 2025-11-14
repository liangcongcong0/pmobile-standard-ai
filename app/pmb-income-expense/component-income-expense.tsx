"use client";

import { makeAssistantToolUI } from "@assistant-ui/react";
import { useState, useEffect } from "react";
import { RelatedQuestions, resetRelatedQuestionsState } from "@/components/assistant-ui/related-questions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { ArrowRight, ChevronDown, User, Utensils, Car, ShoppingBag, Gamepad2, RefreshCw, TrendingUp, Wallet } from "lucide-react";

type IncomeExpenseArgs = {
  confirm?: boolean;
};

type IncomeExpenseResult = {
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
};

export const IncomeExpenseToolUI = makeAssistantToolUI<IncomeExpenseArgs, IncomeExpenseResult>({
  toolName: "queryIncomeExpense",
  render: ({ result, status }) => {
    console.log("[IncomeExpenseToolUI] ==== 渲染被调用 ====");
    console.log("[IncomeExpenseToolUI] status:", status);
    console.log("[IncomeExpenseToolUI] result:", result);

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
              borderColor: "#9A86FC transparent transparent transparent",
            }}
          />
          <span className="text-sm text-muted-foreground">正在查询收支数据...</span>
        </div>
      );
    }

    // 错误状态
    if (status.type === "incomplete" && status.reason === "error") {
      return (
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
          <p className="text-sm text-destructive">查询失败：无法获取收支数据</p>
        </div>
      );
    }

    // 没有结果
    if (!result) {
      return null;
    }

    return (
      <>
        <IncomeExpenseCard data={result} />
        <RelatedQuestions 
          questions={[
            "如何优化收支结构？",
            "如何制定预算计划？",
            "如何提高储蓄率？"
          ]}
        />
      </>
    );
  },
});

const IncomeExpenseCard = ({ data }: { data: IncomeExpenseResult }) => {
  const [selectedView, setSelectedView] = useState<"income" | "expense" | "balance">("income");
  const [viewMode, setViewMode] = useState<"type" | "detail">("type");
  const [isExpanded, setIsExpanded] = useState(false);
  const [detailShowCount, setDetailShowCount] = useState(5);

  const formatCurrency = (value: number) => {
    return value.toLocaleString("zh-CN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const getCategoryIcon = (name: string) => {
    const iconMap: { [key: string]: any } = {
      工资收入: User,
      投资收益: TrendingUp,
      他人转账: RefreshCw,
      股票: TrendingUp,
      公积金提取: User,
      餐饮美食: Utensils,
      购物消费: ShoppingBag,
      交通出行: Car,
      娱乐休闲: Gamepad2,
      向他人转账: RefreshCw,
      餐饮: Utensils,
      出行: Car,
    };
    return iconMap[name] || User;
  };

  // 获取当前选中视图的信息
  const getCurrentViewInfo = () => {
    switch (selectedView) {
      case "income":
        return {
          title: "总收入",
          amount: data.totalIncome,
          period: data.period,
        };
      case "expense":
        return {
          title: "总支出",
          amount: data.totalExpense,
          period: data.period,
        };
      case "balance":
        return {
          title: "收支结余",
          amount: data.balance,
          period: data.period,
        };
    }
  };

  // 获取当前选中视图的数据
  const getCurrentData = () => {
    if (selectedView === "income") {
      return viewMode === "detail" ? data.incomeDetails : data.incomeCategories;
    } else if (selectedView === "expense") {
      return viewMode === "detail" ? data.expenseDetails : data.expenseCategories;
    }
    return [];
  };

  // 渲染明细列表
  const renderDetailList = () => {
    const currentData = getCurrentData();
    if (!Array.isArray(currentData) || currentData.length === 0) return null;

    if (viewMode === "detail") {
      // 明细模式
      return (
        <div className="space-y-0">
          {currentData.slice(0, detailShowCount).map((item: any, index: number) => (
            <div key={index}>
              <div className="flex justify-between items-start py-3">
                <div className="flex-1">
                  <div className="text-foreground font-medium text-sm mb-1">{item.name}</div>
                  <div className="text-muted-foreground text-xs">{item.bank}</div>
                </div>
                <div className="text-right ml-4">
                  <div className="font-semibold text-sm text-foreground">
                    {selectedView === "income" ? "+" : "-"}
                    ¥{formatCurrency(item.amount)}
                  </div>
                  <div className="text-muted-foreground text-xs mt-1">{item.time}</div>
                </div>
              </div>
              {index < Math.min(detailShowCount - 1, currentData.length - 1) && (
                <Separator />
              )}
            </div>
          ))}
        </div>
      );
    } else {
      // 分类模式
      return (
        <div className="space-y-3">
          {currentData.slice(0, isExpanded ? currentData.length : 3).map((category: any, index: number) => {
            const IconComponent = getCategoryIcon(category.name);

            return (
              <Card key={category.name} className="border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      <div 
                        className="size-10 rounded-full flex items-center justify-center"
                        style={{
                          background: 'linear-gradient(148deg, rgba(154, 134, 252, 0.15) 0%, rgba(84, 101, 250, 0.15) 100%)'
                        }}
                      >
                        <IconComponent className="size-5" style={{ color: '#5465FA' }} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-foreground font-medium text-sm">{category.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {category.percentage}% · {category.count}笔
                          </Badge>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all duration-300"
                            style={{
                              width: `${category.percentage}%`,
                              background: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)'
                            }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="ml-4">
                      <span className="text-lg font-semibold text-foreground">
                        ¥{formatCurrency(category.amount)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      );
    }
  };

  // 渲染结余饼图
  const renderBalancePieChart = () => {
    const expensePercentage = ((data.totalExpense / data.totalIncome) * 100).toFixed(2);
    const balancePercentage = ((data.balance / data.totalIncome) * 100).toFixed(2);

    const pieData = [
      {
        name: "总支出",
        value: parseFloat(expensePercentage),
        amount: data.totalExpense,
        color: "#9A86FC",
      },
      {
        name: "结余",
        value: parseFloat(balancePercentage),
        amount: data.balance,
        color: "#5465FA",
      },
    ];

    return (
      <div className="flex items-center justify-between">
        {/* 饼图 */}
        <div className="relative size-32">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={35}
                outerRadius={55}
                stroke="none"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* 数据标签 */}
        <div className="space-y-6 flex-1 pl-6">
          <div className="flex items-center justify-between">
            <div className="text-muted-foreground text-sm">总支出</div>
            <div className="text-right">
              <div className="text-muted-foreground text-xs mb-1">{expensePercentage}%</div>
              <div className="text-lg font-bold text-foreground">
                ¥{formatCurrency(data.totalExpense)}
              </div>
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="text-muted-foreground text-sm">结余</div>
            <div className="text-right">
              <div className="text-muted-foreground text-xs mb-1">{balancePercentage}%</div>
              <div className="text-lg font-bold text-foreground">
                ¥{formatCurrency(data.balance)}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const currentViewInfo = getCurrentViewInfo();

  return (
    <Card className="overflow-hidden border-border shadow-sm">
      {/* 卡片头部 */}
      <CardHeader 
        className="border-b border-border px-4 py-3"
        style={{
          background: 'linear-gradient(148deg, rgba(154, 134, 252, 0.1) 0%, rgba(84, 101, 250, 0.1) 100%)'
        }}
      >
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5" style={{ color: '#5465FA' }} />
          <h3 className="text-lg font-semibold text-foreground">收支分析</h3>
        </div>
      </CardHeader>

      {/* 页签切换 */}
      <div className="flex border-b border-border bg-background">
        <button
          onClick={() => {
            setSelectedView("income");
            setDetailShowCount(5);
            setIsExpanded(false);
          }}
          className={cn(
            "flex-1 px-4 py-3 text-sm font-medium transition-colors relative",
            selectedView === "income"
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
          style={selectedView === "income" ? {
            borderBottom: '2px solid',
            borderImage: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%) 1',
            color: '#5465FA'
          } : {}}
        >
          收入
        </button>
        <button
          onClick={() => {
            setSelectedView("expense");
            setDetailShowCount(5);
            setIsExpanded(false);
          }}
          className={cn(
            "flex-1 px-4 py-3 text-sm font-medium transition-colors relative",
            selectedView === "expense"
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
          style={selectedView === "expense" ? {
            borderBottom: '2px solid',
            borderImage: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%) 1',
            color: '#5465FA'
          } : {}}
        >
          支出
        </button>
        <button
          onClick={() => {
            setSelectedView("balance");
            setDetailShowCount(5);
            setIsExpanded(false);
          }}
          className={cn(
            "flex-1 px-4 py-3 text-sm font-medium transition-colors relative",
            selectedView === "balance"
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
          style={selectedView === "balance" ? {
            borderBottom: '2px solid',
            borderImage: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%) 1',
            color: '#5465FA'
          } : {}}
        >
          结余
        </button>
      </div>

      <CardContent className="p-4 space-y-4">
        {/* 标题和时间，按类型/按明细切换 */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-sm font-medium text-muted-foreground mb-1">{currentViewInfo.title}</h2>
            <div className="text-2xl font-bold text-foreground">
              ¥{formatCurrency(currentViewInfo.amount)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted-foreground mb-1">统计周期</div>
            <div className="text-sm font-medium text-foreground">{currentViewInfo.period}</div>
          </div>
        </div>

        {/* 只有在收入和支出视图时显示切换按钮 */}
        {selectedView !== "balance" && (
          <div className="flex gap-2">
            <Button
              variant={viewMode === "type" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setViewMode("type");
                setDetailShowCount(5);
              }}
              className={viewMode === "type" ? "text-white shadow-md flex-1" : "border-[#9A86FC] text-[#5465FA] flex-1"}
              style={viewMode === "type" ? {
                background: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)'
              } : {}}
            >
              按类型
            </Button>
            <Button
              variant={viewMode === "detail" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setViewMode("detail");
                setDetailShowCount(5);
              }}
              className={viewMode === "detail" ? "text-white shadow-md flex-1" : "border-[#9A86FC] text-[#5465FA] flex-1"}
              style={viewMode === "detail" ? {
                background: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)'
              } : {}}
            >
              按明细
            </Button>
          </div>
        )}

        <Separator />

        {/* 内容区域 */}
        <div>
          {selectedView === "balance" ? (
            renderBalancePieChart()
          ) : (
            <>
              {renderDetailList()}

              {/* 展开/查看更多按钮 */}
              <div className="flex justify-center mt-4">
                {viewMode === "type" && getCurrentData().length > 3 ? (
                  <Button
                    variant="ghost"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-muted-foreground hover:text-foreground flex items-center gap-1"
                    size="sm"
                  >
                    <span>{isExpanded ? "收起" : "展开"}</span>
                    <ChevronDown
                      className={cn("w-4 h-4 transition-transform", isExpanded && "rotate-180")}
                    />
                  </Button>
                ) : viewMode === "detail" && getCurrentData().length > detailShowCount ? (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setDetailShowCount((prev) => Math.min(prev + 5, getCurrentData().length));
                    }}
                    className="text-muted-foreground hover:text-foreground flex items-center gap-1"
                    size="sm"
                  >
                    <span>查看更多 ({getCurrentData().length - detailShowCount}条)</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ) : null}
              </div>
            </>
          )}
        </div>
      </CardContent>

    </Card>
  );
};

