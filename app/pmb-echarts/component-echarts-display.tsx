"use client";

import { makeAssistantToolUI } from "@assistant-ui/react";
import { useEffect, useRef, useState } from "react";
import * as echarts from "echarts";
import { BarChart3 } from "lucide-react";

type EChartsDisplayArgs = {
  option: any;
  title?: string;
  description?: string;
  summary?: string;
};

type EChartsDisplayResult = {
  success: boolean;
  option: any;
  title?: string;
  description?: string;
  summary?: string;
  timestamp: string;
};

export const EChartsDisplayToolUI = makeAssistantToolUI<
  EChartsDisplayArgs,
  EChartsDisplayResult
>({
  toolName: "displayECharts",
  render: ({ result, status, args }) => {
    console.log("[EChartsDisplayToolUI] 渲染被调用");
    console.log("[EChartsDisplayToolUI] status:", status);
    console.log("[EChartsDisplayToolUI] result:", result);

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
          <span className="text-sm text-muted-foreground">
            正在生成图表...
          </span>
        </div>
      );
    }

    // 错误状态
    if (status.type === "incomplete" && status.reason === "error") {
      return (
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
          <p className="text-sm text-destructive">图表渲染失败</p>
        </div>
      );
    }

    // 没有结果
    if (!result || !result.option) {
      return null;
    }

    return <EChartsCard result={result} />;
  },
});

const EChartsCard = ({ result }: { result: EChartsDisplayResult }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<echarts.ECharts | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!chartRef.current || !result.option) return;

    setIsLoading(true);

    try {
      // 初始化或获取已有的图表实例
      if (!chartInstanceRef.current) {
        chartInstanceRef.current = echarts.init(chartRef.current);
      }

      // 解析配置（如果是字符串）
      let option = result.option;
      if (typeof option === "string") {
        try {
          option = JSON.parse(option);
        } catch (e) {
          console.error("[EChartsCard] 解析配置失败:", e);
          setIsLoading(false);
          return;
        }
      }

      // 设置图表配置
      chartInstanceRef.current.setOption(option, true);
      setIsLoading(false);

      // 处理窗口大小变化
      const handleResize = () => {
        chartInstanceRef.current?.resize();
      };
      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
      };
    } catch (error) {
      console.error("[EChartsCard] 渲染图表失败:", error);
      setIsLoading(false);
    }
  }, [result.option]);

  // 组件卸载时销毁图表实例
  useEffect(() => {
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.dispose();
        chartInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      {/* 卡片头部 */}
      <div
        className="border-b border-border px-4 py-3"
        style={{
          background:
            "linear-gradient(148deg, rgba(154, 134, 252, 0.1) 0%, rgba(84, 101, 250, 0.1) 100%)",
        }}
      >
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" style={{ color: "#5465FA" }} />
          <h3 className="text-lg font-semibold text-foreground">
            {result.title || "数据可视化"}
          </h3>
        </div>
        {result.description && (
          <p className="mt-1 text-sm text-muted-foreground">
            {result.description}
          </p>
        )}
      </div>

      {/* 图表容器 */}
      <div className="relative bg-background p-4">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80">
            <div
              className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent"
              style={{
                borderColor: "#9A86FC transparent transparent transparent",
              }}
            />
          </div>
        )}
        <div
          ref={chartRef}
          className="w-full"
          style={{ height: "400px", minHeight: "300px" }}
        />
      </div>

      {/* 数据分析总结 - 样式与对话消息保持一致 */}
      {result.summary && (
        <div className="border-t border-border bg-background px-4 py-4">
          <div className="leading-7 break-words text-foreground text-sm">
            {result.summary}
          </div>
        </div>
      )}
    </div>
  );
};

