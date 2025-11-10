"use client";

/**
 * 统一工具注册组件
 * 在所有模块页面中使用，确保所有工具的 UI 组件都被注册
 */
import { BillQueryTool } from "@/app/pmb-credit-card/tool-bill-query";
import { BillQueryToolUI } from "@/app/pmb-credit-card/component-bill-query";
import { IncomeExpenseTool } from "@/app/pmb-income-expense/tool-income-expense";
import { IncomeExpenseToolUI } from "@/app/pmb-income-expense/component-income-expense";
import { AssetAllocationTool } from "@/app/pmb-asset-allocation/tool-asset-allocation";
import { AssetAllocationToolUI } from "@/app/pmb-asset-allocation/component-asset-allocation";
import { EChartsDisplayTool } from "@/app/pmb-echarts/tool-echarts-display";
import { EChartsDisplayToolUI } from "@/app/pmb-echarts/component-echarts-display";
import { FinanceRecommendationTool } from "@/app/pmb-finance/tool-finance-recommendation";
import { FinanceRecommendationToolUI } from "@/app/pmb-finance/component-finance-recommendation";

export const AllToolsRegistry = () => {
  return (
    <>
      {/* 注册所有工具组件（包含执行逻辑） */}
      <BillQueryTool />
      <IncomeExpenseTool />
      <AssetAllocationTool />
      <EChartsDisplayTool />
      <FinanceRecommendationTool />
      {/* 注册所有工具 UI */}
      <BillQueryToolUI />
      <IncomeExpenseToolUI />
      <AssetAllocationToolUI />
      <EChartsDisplayToolUI />
      <FinanceRecommendationToolUI />
    </>
  );
};

