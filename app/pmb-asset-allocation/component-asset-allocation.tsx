"use client";

import { makeAssistantToolUI } from "@assistant-ui/react";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type AssetAllocationArgs = {
  confirm?: boolean;
};

type AssetCategory = {
  name: string;
  percentage: number;
  amount: number;
  status?: "偏高" | "偏低" | undefined;
  color?: string;
};

type AssetInsurance = {
  count: number;
};

type AssetAllocationResult = {
  totalAmount: number;
  date: string;
  productTypes: AssetCategory[];
  assetAllocations: AssetCategory[];
  insurance?: AssetInsurance;
  riskWarning?: string;
};

export const AssetAllocationToolUI = makeAssistantToolUI<AssetAllocationArgs, AssetAllocationResult>({
  toolName: "queryAssetAllocation",
  render: ({ result, status }) => {
    console.log("[AssetAllocationToolUI] ==== 渲染被调用 ====");
    console.log("[AssetAllocationToolUI] status:", status);
    console.log("[AssetAllocationToolUI] result:", result);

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
          <span className="text-sm text-muted-foreground">正在查询资产配置信息...</span>
        </div>
      );
    }

    // 错误状态
    if (status.type === "incomplete" && status.reason === "error") {
      return (
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
          <p className="text-sm text-destructive">查询失败：无法获取资产配置数据</p>
        </div>
      );
    }

    // 没有结果
    if (!result) {
      return null;
    }

    return <AssetAllocationCard data={result} />;
  },
});

const AssetAllocationCard = ({
  data
}: {
  data: AssetAllocationResult;
}) => {
  const [activeView, setActiveView] = useState<"product" | "allocation">("allocation");

  const formatCurrency = (value: number) => {
    return value.toLocaleString("zh-CN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const getColorByIndex = (index: number) => {
    const colors = [
      "#4ADBB5", // 青绿色
      "#9CAEFF", // 蓝紫色
      "#FF9471", // 橙色
      "#FFDA75", // 黄色
    ];
    return colors[index % colors.length];
  };

  const getStatusColor = (status?: "偏高" | "偏低") => {
    if (!status) return "text-gray-600";
    return status === "偏高" ? "text-red-500" : "text-amber-500";
  };

  const renderPieChart = (categories: AssetCategory[]) => {
    const size = 160;
    const radius = size / 2;
    const innerRadius = radius * 0.6;
    const center = size / 2;

    let startAngle = 0;
    const paths = categories.map((category, index) => {
      const angle = category.percentage / 100 * 360;
      const endAngle = startAngle + angle;

      const x1 = center + radius * Math.cos((startAngle - 90) * Math.PI / 180);
      const y1 = center + radius * Math.sin((startAngle - 90) * Math.PI / 180);
      const x2 = center + radius * Math.cos((endAngle - 90) * Math.PI / 180);
      const y2 = center + radius * Math.sin((endAngle - 90) * Math.PI / 180);

      const largeArcFlag = angle > 180 ? 1 : 0;

      const pathData = `
        M ${center} ${center}
        L ${x1} ${y1}
        A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}
        Z
      `;

      const path = (
        <path
          key={index}
          d={pathData}
          fill={category.color || getColorByIndex(index)}
          stroke="#fff"
          strokeWidth={1}
        />
      );

      startAngle = endAngle;

      return path;
    });

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={center} cy={center} r={innerRadius} fill="white" />
        {paths}
      </svg>
    );
  };

  const currentCategories = activeView === "product" ? data.productTypes : data.assetAllocations;

  return (
    <div className="rounded-lg border border-border bg-card shadow-sm p-4 space-y-4">
      {/* 顶部信息 */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-sm text-muted-foreground">总资产(元)</h3>
          <p className="text-2xl font-bold text-red-500">{formatCurrency(data.totalAmount)}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{data.date}</p>
        </div>
      </div>

      {/* 切换按钮 */}
      <div className="flex gap-2">
        <Button
          variant={activeView === "product" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveView("product")}
        >
          按产品类型
        </Button>
        <Button
          variant={activeView === "allocation" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveView("allocation")}
        >
          按照资产配置
        </Button>
      </div>

      {/* 饼图和资产分类列表 */}
      <div className="bg-background p-4 rounded-lg border border-border">
        <div className="flex gap-4">
          <div className="shrink-0">
            {renderPieChart(currentCategories)}
          </div>
          <div className="flex-1 space-y-3">
            {currentCategories.map((item, index) => (
              <div key={index} className="flex flex-col">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span
                      className="w-3 h-3 rounded-sm mr-2 shrink-0"
                      style={{ backgroundColor: item.color || getColorByIndex(index) }}
                    />
                    <span className="text-sm whitespace-nowrap">{item.name}</span>
                    <span className="text-xs ml-2 text-muted-foreground whitespace-nowrap">
                      {item.percentage.toFixed(1)}%
                    </span>
                    {item.status && (
                      <span className={`text-xs ml-2 ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    )}
                  </div>
                  <ArrowRight className="w-4 h-4 ml-1 text-muted-foreground shrink-0" />
                </div>
                <div className="pl-5 text-sm font-medium">
                  {activeView === "allocation" && item.name === "保障" && data.insurance ? (
                    `${data.insurance.count}个保单`
                  ) : (
                    formatCurrency(item.amount)
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 风险提示 */}
        {activeView === "allocation" && data.riskWarning && (
          <div className="mt-4 pt-3 border-t border-border text-xs text-muted-foreground">
            {data.riskWarning}
          </div>
        )}
      </div>
    </div>
  );
};

