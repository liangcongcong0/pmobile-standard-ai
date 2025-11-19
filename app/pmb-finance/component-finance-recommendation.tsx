"use client";

import { makeAssistantToolUI, useThreadRuntime } from "@assistant-ui/react";
import { useEffect } from "react";
import { TrendingUp, Shield, Clock, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RelatedQuestions, resetRelatedQuestionsState } from "@/components/assistant-ui/related-questions";

type FinanceRecommendationArgs = {
  period?: string;
};

type Period = {
  id: string;
  label: string;
  duration: string;
  rate: number;
  rateLabel: string;
  description: string;
  risk: string;
  strategy: string;
  features: string[];
};

type Product = {
  id: string;
  name: string;
  bank: string;
  type: string;
  rate: number;
  rateLabel: string;
  riskLevel: string;
  minAmount: number;
  duration?: string;
  features: string[];
  historicalReturn: string;
};

type Recommendation = {
  title: string;
  subtitle: string;
  reason: string;
  totalProducts: number;
};

type FinanceRecommendationResult = {
  periods: Period[];
  products: {
    anytime: Product[];
    short: Product[];
    long: Product[];
  };
  recommendations: {
    anytime: Recommendation;
    short: Recommendation;
    long: Recommendation;
  };
  selectedPeriod?: string;
};

export const FinanceRecommendationToolUI = makeAssistantToolUI<FinanceRecommendationArgs, FinanceRecommendationResult>({
  toolName: "recommendFinanceProducts",
  render: ({ result, status, args }) => {
    console.log("[FinanceRecommendationToolUI] ==== 渲染被调用 ====");
    console.log("[FinanceRecommendationToolUI] args:", args);
    console.log("[FinanceRecommendationToolUI] status:", status);
    console.log("[FinanceRecommendationToolUI] result:", result);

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
          <span className="text-sm text-muted-foreground">正在为您匹配理财产品...</span>
        </div>
      );
    }

    // 错误状态
    if (status.type === "incomplete" && status.reason === "error") {
      return (
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
          <p className="text-sm text-destructive">查询失败：无法获取理财产品数据</p>
        </div>
      );
    }

    // 没有结果
    if (!result) {
      return null;
    }

    // 如果有选择的期限，显示产品列表和关联问题
    if (result.selectedPeriod) {
      return (
        <>
          <ProductListCard data={result} />
          <RelatedQuestions
            questions={[
              "如何选择理财产品？",
              "理财产品的风险如何评估？",
              "如何比较不同理财产品？",
              "理财产品收益如何计算？"
            ]}
          />
        </>
      );
    }

    // 否则显示期限选择
    return <PeriodSelectionCard data={result} />;
  },
});

// 期限选择卡片
const PeriodSelectionCard = ({ data }: { data: FinanceRecommendationResult }) => {
  const runtime = useThreadRuntime();

  // 处理期限选择
  const handlePeriodSelect = (period: Period) => {
    // 根据不同的期限生成对应的话术
    const messages: Record<string, string> = {
      anytime: "这笔钱可以随时要用",
      short: "这笔钱可以放1-6个月",
      long: "这笔钱可以放6个月以上"
    };

    const message = messages[period.id] || `选择${period.label}`;

    // 发送用户消息到聊天
    runtime.append({
      role: "user",
      content: [{ type: "text", text: message }]
    });
  };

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
          <Sparkles className="h-5 w-5" style={{ color: '#5465FA' }} />
          <h3 className="text-lg font-semibold text-foreground">小蓝慧选</h3>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          理财产品这么多，怎么找到适合自己的呢？先和小蓝说说你的需求吧~
        </p>
      </div>

      {/* 投资规划问题 */}
      <div className="border-b border-border bg-background px-4 py-3">
        <p className="text-base font-medium text-foreground">你对这笔钱的投资规划是?</p>
      </div>

      {/* 期限选项 */}
      <div className="p-4">
        <div className="grid grid-cols-3 gap-3">
          {data.periods.map((period) => (
            <button
              key={period.id}
              onClick={() => handlePeriodSelect(period)}
              className="flex flex-col items-center justify-center rounded-lg border border-border bg-muted/30 p-4 transition-all hover:border-[#9A86FC] hover:bg-muted/50 hover:shadow-sm cursor-pointer active:scale-95"
            >
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">{period.label}</p>
                <p
                  className="text-2xl font-bold mb-1"
                  style={{
                    background: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}
                >
                  {period.rateLabel}
                </p>
                <p className="text-xs text-muted-foreground">{period.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};

// 产品列表卡片
const ProductListCard = ({ data }: { data: FinanceRecommendationResult }) => {
  // 当工具首次成功返回结果时，重置推荐问题点击状态
  useEffect(() => {
    resetRelatedQuestionsState();
  }, []);

  // 获取选中期限的产品和推荐信息
  const selectedPeriod = data.selectedPeriod as 'anytime' | 'short' | 'long';
  const products = data.products[selectedPeriod];
  const recommendation = data.recommendations[selectedPeriod];
  const periodInfo = data.periods.find(p => p.id === selectedPeriod);

  // 控制显示的产品数量
  const displayProducts = products.slice(0, 3);
  const hasMore = products.length > 3;

  // 处理点击更多产品 - 跳转到理财产品页面
  const handleMoreProducts = () => {
    (window as any).AIJSBridge?.call('AIOpenStageHandler', { action: 'openStage', stageName: 'main.financeAllSearch' })
      .then((response: any) => {
        console.log('成功: ' + JSON.stringify(response));
      })
      .catch((error: any) => {
        console.log('错误: ' + error);
      });
  };
  const handleItemDetail = (product: Product) => () => {
    (window as any).AIJSBridge?.call('AIOpenStageHandler', { action: 'openStage', stageName: `main.financeDetail?product=${JSON.stringify(product)}` })
      .then((response: any) => {
        console.log('成功: ' + JSON.stringify(response));
      })
      .catch((error: any) => {
        console.log('错误: ' + error);
      });
    // const productInfo = `
    //   产品名称：${product.name}
    //   发行银行：${product.bank}
    //   产品类型：${product.type}
    //   年化收益率：${product.rateLabel}
    //   风险等级：${product.riskLevel}
    //   起购金额：¥${product.minAmount}
    //   ${product.duration ? `投资期限：${product.duration}` : ''}
    //   产品特点：${product.features.join('、')}
    //   历史表现：${product.historicalReturn}
    // `.trim();

    // alert(productInfo);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      {/* 卡片头部 */}
      <div
        className="border-b border-border px-4 py-3"
        style={{
          background: 'linear-gradient(148deg, rgba(154, 134, 252, 0.1) 0%, rgba(84, 101, 250, 0.1) 100%)'
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" style={{ color: '#5465FA' }} />
            <h3 className="text-lg font-semibold text-foreground">{recommendation.title}</h3>
          </div>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{recommendation.subtitle}</p>
      </div>

      {/* 推荐理由 */}
      {periodInfo && (
        <div
          className="border-b border-border p-4"
          style={{
            background: 'linear-gradient(148deg, rgba(154, 134, 252, 0.05) 0%, rgba(84, 101, 250, 0.05) 100%)'
          }}
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground">已选择：{periodInfo.label}</span>
              <span
                className="text-lg font-bold"
                style={{
                  background: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}
              >
                {periodInfo.rateLabel}
              </span>
              <span className="text-xs text-muted-foreground">平均年化</span>
            </div>
          </div>
          <div className="whitespace-pre-line text-sm text-muted-foreground">
            {recommendation.reason}
          </div>
        </div>
      )}

      {/* 产品列表 */}
      <div className="p-4">
        <div className="space-y-3">
          {displayProducts.map((product) => (
            <div
              key={product.id}
              className="rounded-lg border border-border bg-muted/30 p-4 transition-all hover:border-[#9A86FC] hover:shadow-sm"
              onClick={handleItemDetail(product)}
            >
              {/* 产品头部 */}
              <div className="mb-3 flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="text-base font-semibold text-foreground">{product.name}</h4>
                  <p className="mt-1 text-xs text-muted-foreground">{product.bank} · {product.type}</p>
                </div>
                <div className="text-right">
                  <p
                    className="text-2xl font-bold"
                    style={{
                      background: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text'
                    }}
                  >
                    {product.rateLabel}
                  </p>
                  <p className="text-xs text-muted-foreground">年化收益率</p>
                </div>
              </div>

              {/* 产品信息 */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="flex items-center gap-2 text-xs">
                  <Shield className="h-3.5 w-3.5" style={{ color: '#5465FA' }} />
                  <span className="text-muted-foreground">{product.riskLevel}</span>
                </div>
                {product.duration && (
                  <div className="flex items-center gap-2 text-xs">
                    <Clock className="h-3.5 w-3.5" style={{ color: '#5465FA' }} />
                    <span className="text-muted-foreground">期限 {product.duration}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-xs">
                  <TrendingUp className="h-3.5 w-3.5" style={{ color: '#5465FA' }} />
                  <span className="text-muted-foreground">起购 ¥{product.minAmount}</span>
                </div>
              </div>

              {/* 产品特点 */}
              <div className="flex flex-wrap gap-2 mb-3">
                {product.features.map((feature, idx) => (
                  <span
                    key={idx}
                    className="rounded-full px-2 py-1 text-xs"
                    style={{
                      background: 'linear-gradient(148deg, rgba(154, 134, 252, 0.15) 0%, rgba(84, 101, 250, 0.15) 100%)',
                      color: '#5465FA'
                    }}
                  >
                    {feature}
                  </span>
                ))}
              </div>

              {/* 历史表现 */}
              <p className="text-xs text-muted-foreground">{product.historicalReturn}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 展开/收起按钮 */}
      {hasMore && (
        <div className="border-t border-border bg-background px-4 py-3">
          <Button
            variant="ghost"
            className="w-full text-[#5465FA] hover:bg-[#9A86FC]/10"
            onClick={handleMoreProducts}
          >
            更多产品
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

