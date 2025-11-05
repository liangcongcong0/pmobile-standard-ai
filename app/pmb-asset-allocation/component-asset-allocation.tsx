"use client";

import { makeAssistantToolUI, useThread } from "@assistant-ui/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type AssetAllocationArgs = {
  confirm?: boolean;
};

type AssetAllocationResult = {
  totalAssets: number;
  liquidAssets: {
    name: string;
    iconColor: string;
    currentAmount: number;
    currentPercentage: number;
    targetAmount: number;
    targetPercentage: number;
    status: "high" | "low" | "normal";
    statusText: string;
    actionType: "recommend" | "view";
    actionText: string;
    description: string;
  };
  stableAssets: {
    name: string;
    iconColor: string;
    currentAmount: number;
    currentPercentage: number;
    targetAmount: number;
    targetPercentage: number;
    status: "high" | "low" | "normal";
    statusText: string;
    actionType: "recommend" | "view";
    actionText: string;
    description: string;
  };
  aggressiveAssets: {
    name: string;
    iconColor: string;
    currentAmount: number;
    currentPercentage: number;
    targetAmount: number;
    targetPercentage: number;
    status: "high" | "low" | "normal";
    statusText: string;
    actionType: "recommend" | "view";
    actionText: string;
    description: string;
  };
  insuranceAssets: {
    name: string;
    iconColor: string;
    items: Array<{
      name: string;
      status: "covered" | "notCovered";
      statusText: string;
    }>;
    description: string;
  };
};

export const AssetAllocationToolUI = makeAssistantToolUI<AssetAllocationArgs, AssetAllocationResult>({
  toolName: "queryAssetAllocation",
  render: ({ result, status, args }) => {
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

    return <AssetAllocationCard data={result} args={args} />;
  },
});

const AssetAllocationCard = ({ 
  data, 
  args
}: { 
  data: AssetAllocationResult;
  args?: AssetAllocationArgs;
}) => {
  const thread = useThread();

  // 获取用户问题类型，用于生成不同的总结
  const messages = thread?.messages || [];
  const lastUserMessage = messages
    .filter((msg: any) => msg.role === "user")
    .slice(-1)[0];
  // 处理 content 可能是数组或字符串的情况
  const content = lastUserMessage?.content;
  const userQuestion = typeof content === 'string' 
    ? content 
    : Array.isArray(content) 
      ? content.map((part: any) => typeof part === 'string' ? part : part?.text || '').join('')
      : '';

  const formatCurrency = (value: number) => {
    return value.toLocaleString("zh-CN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // 生成总结文字（直接渲染，不通过AI）
  const generateSummaryText = (data: AssetAllocationResult, userQuestion: string): string => {
    const isOptimization = userQuestion.includes("优化") || userQuestion.includes("如何");
    
    if (isOptimization) {
      // 优化配置类型的总结
      const coveredInsurances = data.insuranceAssets.items.filter(item => item.status === "covered").map(item => item.name).join("、");
      const uncoveredInsurances = data.insuranceAssets.items.filter(item => item.status === "notCovered").map(item => item.name);
      
      return `根据您的资产配置情况，我为您提供以下优化建议：

问题分析：
1. 活钱资产配置${data.liquidAssets.status === "high" ? "偏高" : data.liquidAssets.status === "low" ? "偏低" : "正常"}：当前${formatCurrency(data.liquidAssets.currentAmount)}元（${data.liquidAssets.currentPercentage}%），目标${formatCurrency(data.liquidAssets.targetAmount)}元（${data.liquidAssets.targetPercentage}%），${data.liquidAssets.status === "high" ? "超出" : data.liquidAssets.status === "low" ? "缺少" : ""}${data.liquidAssets.status !== "normal" ? formatCurrency(Math.abs(data.liquidAssets.currentAmount - data.liquidAssets.targetAmount)) + "元" : ""}
2. 稳健资产配置${data.stableAssets.status === "high" ? "偏高" : data.stableAssets.status === "low" ? "偏低" : "正常"}：当前${formatCurrency(data.stableAssets.currentAmount)}元（${data.stableAssets.currentPercentage}%），目标${formatCurrency(data.stableAssets.targetAmount)}元（${data.stableAssets.targetPercentage}%），${data.stableAssets.status === "high" ? "超出" : data.stableAssets.status === "low" ? "缺少" : ""}${data.stableAssets.status !== "normal" ? formatCurrency(Math.abs(data.stableAssets.currentAmount - data.stableAssets.targetAmount)) + "元" : ""}
3. 进取资产配置${data.aggressiveAssets.status === "high" ? "偏高" : data.aggressiveAssets.status === "low" ? "偏低" : "正常"}：当前${formatCurrency(data.aggressiveAssets.currentAmount)}元（${data.aggressiveAssets.currentPercentage}%），目标${formatCurrency(data.aggressiveAssets.targetAmount)}元（${data.aggressiveAssets.targetPercentage}%），${data.aggressiveAssets.status === "high" ? "超出" : data.aggressiveAssets.status === "low" ? "缺少" : ""}${data.aggressiveAssets.status !== "normal" ? formatCurrency(Math.abs(data.aggressiveAssets.currentAmount - data.aggressiveAssets.targetAmount)) + "元" : ""}
${uncoveredInsurances.length > 0 ? `4. 保障资产：${uncoveredInsurances.join("、")}未配置，建议尽快配置` : ""}

优化建议：
${data.liquidAssets.status === "high" ? `1. 将活钱资产从${formatCurrency(data.liquidAssets.currentAmount)}元调整至${formatCurrency(data.liquidAssets.targetAmount)}元，减少${formatCurrency(data.liquidAssets.currentAmount - data.liquidAssets.targetAmount)}元\n` : ""}${data.stableAssets.status === "high" ? `2. 将稳健资产从${formatCurrency(data.stableAssets.currentAmount)}元调整至${formatCurrency(data.stableAssets.targetAmount)}元，减少${formatCurrency(data.stableAssets.currentAmount - data.stableAssets.targetAmount)}元\n` : ""}${data.aggressiveAssets.status === "low" ? `3. 将进取资产从${formatCurrency(data.aggressiveAssets.currentAmount)}元增加至${formatCurrency(data.aggressiveAssets.targetAmount)}元，增加${formatCurrency(data.aggressiveAssets.targetAmount - data.aggressiveAssets.currentAmount)}元（从活钱和稳健资产中调配）\n` : ""}${uncoveredInsurances.length > 0 ? `4. 优先配置${uncoveredInsurances.join("、")}，完善保障资产` : ""}

优化理由：通过调整配置比例，可以在保持流动性的同时，提升整体资产收益潜力。`;
    } else {
      // 查询资产配置类型的总结
      const coveredInsurances = data.insuranceAssets.items.filter(item => item.status === "covered").map(item => item.name).join("、");
      const uncoveredInsurances = data.insuranceAssets.items.filter(item => item.status === "notCovered").map(item => item.name);
      
      return `根据您的资产配置情况，我来为您总结一下：

总资产：${formatCurrency(data.totalAssets)}元

配置情况：
- 活钱资产：${formatCurrency(data.liquidAssets.currentAmount)}元，占比${data.liquidAssets.currentPercentage}%（目标${data.liquidAssets.targetPercentage}%），${data.liquidAssets.status === "high" ? "当前配置偏高" : data.liquidAssets.status === "low" ? "当前配置偏低" : "配置正常"}
- 稳健资产：${formatCurrency(data.stableAssets.currentAmount)}元，占比${data.stableAssets.currentPercentage}%（目标${data.stableAssets.targetPercentage}%），${data.stableAssets.status === "high" ? "当前配置偏高" : data.stableAssets.status === "low" ? "当前配置偏低" : "配置正常"}
- 进取资产：${formatCurrency(data.aggressiveAssets.currentAmount)}元，占比${data.aggressiveAssets.currentPercentage}%（目标${data.aggressiveAssets.targetPercentage}%），${data.aggressiveAssets.status === "high" ? "当前配置偏高" : data.aggressiveAssets.status === "low" ? "当前配置偏低" : "配置正常"}
- 保障资产：${coveredInsurances}${coveredInsurances ? "已配置" : ""}${uncoveredInsurances.length > 0 ? `，${uncoveredInsurances.join("、")}未配置` : ""}

总体评价：${data.liquidAssets.status === "high" || data.stableAssets.status === "high" ? "您的资产配置中活钱资产和稳健资产占比偏高" : ""}${data.aggressiveAssets.status === "low" ? "，进取资产占比偏低" : ""}，${data.liquidAssets.status === "high" || data.stableAssets.status === "high" || data.aggressiveAssets.status === "low" ? "建议适当调整以提升整体收益" : "配置基本合理"}。${uncoveredInsurances.length > 0 ? `保障资产方面，建议尽快配置${uncoveredInsurances.join("、")}以完善保障体系。` : ""}`;
    }
  };

  const summaryText = generateSummaryText(data, userQuestion);

  const handleAction = (actionType: "recommend" | "view", assetName: string) => {
    if (actionType === "recommend") {
      alert(`跳转到${assetName}推荐产品页面`);
    } else {
      alert(`跳转到${assetName}持仓页面`);
    }
  };

  // 渲染资产卡片（活钱资产、稳健资产、进取资产）
  const renderAssetCard = (
    asset: AssetAllocationResult["liquidAssets"] | AssetAllocationResult["stableAssets"] | AssetAllocationResult["aggressiveAssets"]
  ) => {
    const statusColors = {
      high: {
        bg: "bg-red-50",
        border: "border-red-200",
        text: "text-red-600",
      },
      low: {
        bg: "bg-yellow-50",
        border: "border-yellow-200",
        text: "text-yellow-600",
      },
      normal: {
        bg: "bg-green-50",
        border: "border-green-200",
        text: "text-green-600",
      },
    };

    const statusColor = statusColors[asset.status];

    return (
      <div className="rounded-lg border border-border bg-card shadow-sm p-4 space-y-4">
        {/* 头部：标题和状态标签 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: asset.iconColor }}
            />
            <h3 className="text-base font-semibold text-foreground">{asset.name}</h3>
          </div>
          {asset.status !== "normal" && (
            <div
              className={cn(
                "px-2 py-0.5 rounded text-xs font-medium border",
                statusColor.bg,
                statusColor.border,
                statusColor.text
              )}
            >
              {asset.statusText}
            </div>
          )}
        </div>

        {/* 当前配置和目标配置 */}
        <div className="flex items-center gap-3">
          {/* 当前配置 */}
          <div className="flex-1">
            <div className="text-2xl font-bold text-foreground mb-1">
              {formatCurrency(asset.currentAmount)}元
            </div>
            <div className="text-sm text-muted-foreground">
              目前占比{asset.currentPercentage}%
            </div>
          </div>

          {/* 箭头 */}
          <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />

          {/* 目标配置 */}
          <div className="flex-1">
            <button
              className="text-sm text-blue-600 hover:text-blue-700 mb-1 block"
              onClick={() => handleAction(asset.actionType, asset.name)}
            >
              {asset.actionText}
            </button>
            <div className="text-2xl font-bold text-foreground mb-1">
              {formatCurrency(asset.targetAmount)}元
            </div>
            <div className="text-sm text-muted-foreground">
              目标占比{asset.targetPercentage}%
            </div>
          </div>
        </div>

        {/* 描述 */}
        <div className="text-xs text-muted-foreground pt-2 border-t border-border">
          {asset.description}
        </div>
      </div>
    );
  };

  // 渲染保障资产卡片
  const renderInsuranceCard = (insurance: AssetAllocationResult["insuranceAssets"]) => {
    return (
      <div className="rounded-lg border border-border bg-card shadow-sm p-4 space-y-4">
        {/* 头部 */}
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: insurance.iconColor }}
          />
          <h3 className="text-base font-semibold text-foreground">{insurance.name}</h3>
        </div>

        {/* 保险项网格 */}
        <div className="grid grid-cols-2 gap-3">
          {insurance.items.map((item, index) => (
            <div
              key={index}
              className="rounded-lg border border-border bg-background p-3 text-center"
            >
              <div className="text-sm font-medium text-foreground mb-1">
                {item.name}
              </div>
              <div
                className={cn(
                  "text-xs",
                  item.status === "covered"
                    ? "text-muted-foreground"
                    : "text-red-600"
                )}
              >
                {item.statusText}
              </div>
            </div>
          ))}
        </div>

        {/* 描述 */}
        <div className="text-xs text-muted-foreground pt-2 border-t border-border">
          {insurance.description}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 资产配置卡片 */}
      {renderAssetCard(data.liquidAssets)}
      {renderAssetCard(data.stableAssets)}
      {renderAssetCard(data.aggressiveAssets)}
      {renderInsuranceCard(data.insuranceAssets)}
      
      {/* AI总结文字 - 直接渲染在卡片下方 */}
      {summaryText && (
        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
            {summaryText}
          </div>
        </div>
      )}
    </div>
  );
};

