"use client";

import { makeAssistantToolUI } from "@assistant-ui/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { ArrowRight, ChevronDown, User, Utensils, Car, ShoppingBag, Gamepad2, RefreshCw, TrendingUp } from "lucide-react";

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

    return <IncomeExpenseCard data={result} />;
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
          title: "总收入(元)",
          amount: data.totalIncome,
          color: "#FF4D4F",
          period: data.period,
        };
      case "expense":
        return {
          title: "总支出(元)",
          amount: data.totalExpense,
          color: "#03B57A",
          period: data.period,
        };
      case "balance":
        return {
          title: "总收入(元)",
          amount: data.totalIncome,
          color: "#FF4D4F",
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
        <div className="bg-white rounded-lg overflow-hidden">
          {currentData.slice(0, detailShowCount).map((item: any, index: number) => (
            <div key={index} className="p-4 border-b border-gray-100 last:border-b-0">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="text-gray-800 font-medium text-sm mb-1">{item.name}</div>
                  <div className="text-gray-500 text-xs">{item.bank}</div>
                </div>
                <div className="text-right">
                  <div
                    className="font-semibold text-sm"
                    style={{
                      color: selectedView === "income" ? "#FF4D4F" : "#03B57A",
                    }}
                  >
                    {selectedView === "income" ? "+" : ""}
                    {formatCurrency(item.amount)}元
                  </div>
                  <div className="text-gray-400 text-xs">{item.time}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    } else {
      // 分类模式
      return (
        <div className="space-y-4">
          {currentData.slice(0, isExpanded ? currentData.length : 3).map((category: any, index: number) => {
            const IconComponent = getCategoryIcon(category.name);

            return (
              <div key={category.name} className="bg-white rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    <div
                      className="size-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: `${category.color}20` }}
                    >
                      <IconComponent className="size-4" style={{ color: category.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-800 font-medium text-sm">{category.name}</span>
                        <span className="text-gray-500 text-xs">
                          {category.percentage}% ({category.count}笔)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${category.percentage}%`,
                            backgroundColor: category.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <span className="text-lg font-semibold text-gray-800">
                      {formatCurrency(category.amount)}
                    </span>
                    <ArrowRight className="size-4 text-gray-400" />
                  </div>
                </div>
              </div>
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
        color: "#03B57A",
      },
      {
        name: "结余",
        value: parseFloat(balancePercentage),
        amount: data.balance,
        color: "#AAABFD",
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
        <div className="space-y-6">
          <div className="text-right">
            <div className="text-gray-500 text-sm mb-1">{expensePercentage}%</div>
            <div className="text-gray-700 text-sm font-medium mb-2">总支出(元)</div>
            <div className="text-lg font-bold" style={{ color: "#03B57A" }}>
              {formatCurrency(data.totalExpense)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-gray-500 text-sm mb-1">{balancePercentage}%</div>
            <div className="text-gray-700 text-sm font-medium mb-2">结余(元)</div>
            <div className="text-lg font-bold" style={{ color: "#AAABFD" }}>
              {formatCurrency(data.balance)}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const currentViewInfo = getCurrentViewInfo();

  return (
    <div className="w-full max-w-[400px] mx-auto space-y-4">
      <div
        className="p-6 space-y-6 relative"
        style={{
          background: "linear-gradient(270deg, #DDD2F9 0%, #D3E7FC 100%)",
          boxShadow: "0px 2px 14px 0px rgba(97,79,236,0.1)",
          borderRadius: "30px",
          border: "2px solid transparent",
          backgroundClip: "padding-box",
        }}
      >
        {/* 边框渐变效果 */}
        <div
          className="absolute inset-0 rounded-[30px] p-[2px]"
          style={{
            background: "linear-gradient(180deg, rgba(255, 255, 255, 1), rgba(255, 255, 255, 0))",
            mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            maskComposite: "xor",
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            pointerEvents: "none",
          }}
        />

        {/* 标题栏 - 收入/支出/结余切换 */}
        <div className="flex justify-center relative z-10">
          <div
            className="flex space-x-1"
            style={{
              boxShadow: "0px 10px 10px 0px rgba(105,88,240,0.06)",
              borderRadius: "20px",
              border: "1px solid #FFFFFF",
              padding: "4px",
            }}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedView("income");
                setDetailShowCount(5);
                setIsExpanded(false);
              }}
              className={cn(
                "px-4 py-1 rounded-full text-sm transition-all",
                selectedView === "income"
                  ? "text-gray-800 bg-white shadow-sm"
                  : "text-gray-600 hover:bg-white/50"
              )}
            >
              收入
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedView("expense");
                setDetailShowCount(5);
                setIsExpanded(false);
              }}
              className={cn(
                "px-4 py-1 rounded-full text-sm transition-all",
                selectedView === "expense"
                  ? "text-gray-800 bg-white shadow-sm"
                  : "text-gray-600 hover:bg-white/50"
              )}
            >
              支出
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedView("balance");
                setDetailShowCount(5);
                setIsExpanded(false);
              }}
              className={cn(
                "px-4 py-1 rounded-full text-sm transition-all",
                selectedView === "balance"
                  ? "text-gray-800 bg-white shadow-sm"
                  : "text-gray-600 hover:bg-white/50"
              )}
            >
              结余
            </Button>
          </div>
        </div>

        {/* 标题和时间，按类型/按明细切换 */}
        <div className="flex justify-between items-start relative z-10">
          <h2 className="text-gray-700 text-sm font-medium">{currentViewInfo.title}</h2>
          <div className="flex items-center space-x-2">
            <span className="text-gray-600 text-sm">{currentViewInfo.period}</span>
            {/* 只有在收入和支出视图时显示切换按钮 */}
            {selectedView !== "balance" && (
              <div className="flex space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setViewMode("type");
                    setDetailShowCount(5);
                  }}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs transition-all",
                    viewMode === "type" ? "text-blue-600 bg-blue-50" : "text-gray-600 hover:bg-white/50"
                  )}
                >
                  按类型
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setViewMode("detail");
                    setDetailShowCount(5);
                  }}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs transition-all",
                    viewMode === "detail" ? "text-blue-600 bg-blue-50" : "text-gray-600 hover:bg-white/50"
                  )}
                >
                  按明细
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* 总金额 */}
        <div className="text-3xl font-bold relative z-10" style={{ color: currentViewInfo.color }}>
          {formatCurrency(currentViewInfo.amount)}
        </div>

        {/* 内容区域 */}
        <div className="relative z-10">
          {selectedView === "balance" ? (
            renderBalancePieChart()
          ) : (
            <>
              {renderDetailList()}

              {/* 展开/查看更多按钮 - 移到卡片内 */}
              <div className="flex justify-center mt-4">
                {viewMode === "type" && getCurrentData().length > 3 ? (
                  // 按类型模式的展开按钮
                  <Button
                    variant="ghost"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-gray-600 hover:text-gray-800 flex items-center space-x-1"
                    size="sm"
                  >
                    <span>{isExpanded ? "收起" : "展开"}</span>
                    <ChevronDown
                      className={cn("w-4 h-4 transition-transform", isExpanded && "rotate-180")}
                    />
                  </Button>
                ) : viewMode === "detail" && getCurrentData().length > detailShowCount ? (
                  // 按明细模式的查看更多按钮
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setDetailShowCount((prev) => Math.min(prev + 5, getCurrentData().length));
                    }}
                    className="text-gray-600 hover:text-gray-800 flex items-center space-x-1"
                    size="sm"
                  >
                    <span>查看更多明细记录 ({getCurrentData().length - detailShowCount}条)</span>
                    <ArrowRight className="size-4" />
                  </Button>
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

