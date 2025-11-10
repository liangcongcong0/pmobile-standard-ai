# 理财产品推荐功能

## 功能概述

理财产品推荐功能是 pmb-finance 模块的核心功能，通过智能识别用户的投资期限需求，为用户推荐最合适的理财产品。

## 功能特点

- **智能推荐**：根据用户的投资规划（随时要用、放1-6个月、放6个月以上）提供个性化推荐
- **期限选择卡片**：直观展示不同期限的平均年化收益率
- **产品详情展示**：完整显示产品信息，包括收益率、风险等级、投资期限、起购金额等
- **推荐理由说明**：清晰解释推荐逻辑，帮助用户理解产品选择依据

## 文件结构

```
pmb-finance/
├── config.tsx                              # 模块配置（系统指令、建议提问）
├── page.tsx                                # 页面入口
├── component-finance-recommendation.tsx     # 理财推荐 UI 组件
├── tool-finance-recommendation.tsx         # 理财推荐工具定义
└── README.md                               # 功能说明文档
```

## Mock 数据

Mock 数据存储在 `public/bankdata/finance-products.json`，包含：

- **periods**: 投资期限选项（随时要用、放1-6个月、放6个月以上）
- **products**: 各期限对应的理财产品列表
- **recommendations**: 各期限的推荐理由和说明

### 数据结构

```json
{
  "periods": [
    {
      "id": "anytime",
      "label": "随时要用",
      "rate": 1.37,
      "strategy": "主投货币基金"
    }
  ],
  "products": {
    "anytime": [...],
    "short": [...],
    "long": [...]
  },
  "recommendations": {
    "anytime": {
      "title": "活期理财推荐",
      "reason": "..."
    }
  }
}
```

## 使用流程

1. **用户询问理财**：用户发送"选理财"、"理财推荐"等消息
2. **展示期限选择**：系统调用 `recommendFinanceProducts` 工具（无参数），展示期限选择卡片
3. **用户点击选择期限**：用户点击期限卡片（如"随时要用"、"放1-6个月"、"放6个月以上"）
4. **自动发送话术**：点击后自动发送对应话术到聊天（如"这笔钱可以放1-6个月"）
5. **展示产品列表**：AI 识别话术后调用 `recommendFinanceProducts` 工具（传入 period 参数），展示对应的理财产品列表

## 工具调用示例

### 第一步：展示期限选择

```typescript
// 不传参数，展示期限选择卡片
recommendFinanceProducts()
```

### 第二步：根据用户选择展示产品

```typescript
// 用户选择"随时要用"
recommendFinanceProducts({ period: "anytime" })

// 用户选择"放1-6个月"
recommendFinanceProducts({ period: "short" })

// 用户选择"放6个月以上"
recommendFinanceProducts({ period: "long" })
```

## UI 组件说明

### PeriodSelectionCard (期限选择卡片)

- 显示标题："小招慧选"
- 显示问题："你对这笔钱的投资规划是?"
- 显示三个期限选项，每个显示：
  - 期限标签（如"随时要用"）
  - 平均年化收益率（如"1.37%"）
  - 描述文字（"平均年化"）
- **点击交互**：
  - 使用 `useThreadRuntime` hook 获取 runtime
  - 点击卡片时调用 `runtime.append()` 发送用户消息
  - 自动生成对应话术：
    - "随时要用" → "这笔钱可以随时要用"
    - "放1-6个月" → "这笔钱可以放1-6个月"
    - "放6个月以上" → "这笔钱可以放6个月以上"
  - 卡片使用 `<button>` 标签，支持键盘访问
  - 添加了 `hover:shadow-sm` 和 `active:scale-95` 动画效果

### ProductListCard (产品列表卡片)

- 显示推荐标题和副标题
- 显示选择的期限和收益率
- 显示推荐理由（包括选择逻辑说明）
- 展示理财产品列表（默认显示前3个，可展开查看全部）
- 每个产品包含：
  - 产品名称和发行机构
  - 年化收益率
  - 风险等级
  - 投资期限（如有）
  - 起购金额
  - 产品特点标签
  - 历史表现说明

## 配置说明

### 系统指令 (config.tsx)

系统指令定义了 AI 助手的行为规范和推荐流程：

- 定义了理财推荐的完整流程
- 说明了何时调用工具以及如何传参
- 强调了专业能力和风险提示
- 限定了回答范围（只讨论理财相关内容）

### 工具注册 (tools-registry.ts)

在 `lib/tools-registry.ts` 中注册了 `recommendFinanceProducts` 工具：

```typescript
export const financeTools = {
  recommendFinanceProducts: {
    name: "推荐理财产品",
    description: "推荐理财产品。根据用户的投资期限推荐合适的理财产品",
    parameters: {
      type: "object",
      properties: {
        period: {
          type: "string",
          enum: ["anytime", "short", "long"]
        }
      }
    }
  }
};
```

### 组件注册 (all-tools-registry.tsx)

在 `components/assistant-ui/all-tools-registry.tsx` 中注册了工具和 UI 组件：

```typescript
import { FinanceRecommendationTool } from "@/app/pmb-finance/tool-finance-recommendation";
import { FinanceRecommendationToolUI } from "@/app/pmb-finance/component-finance-recommendation";

// ...在 AllToolsRegistry 中添加
<FinanceRecommendationTool />
<FinanceRecommendationToolUI />
```

## 样式说明

组件使用了统一的渐变色主题：

- 主色调：`#9A86FC` 到 `#5465FA` 的渐变
- 卡片圆角：`rounded-lg`
- 边框颜色：`border-border`
- 悬停效果：`hover:border-[#9A86FC]`

## 扩展建议

1. **添加产品对比功能**：支持多个产品的横向对比
2. **添加收益计算器**：帮助用户计算预期收益
3. **添加风险评估问卷**：更精准地匹配用户风险偏好
4. **集成真实 API**：替换 mock 数据为真实的理财产品数据
5. **添加产品收藏功能**：支持用户收藏感兴趣的产品
6. **添加产品购买流程**：直接跳转到产品购买页面

## 注意事项

1. **风险提示**：所有理财产品推荐都应包含适当的风险提示
2. **合规要求**：确保推荐内容符合金融监管要求
3. **数据更新**：定期更新 mock 数据中的收益率等信息
4. **错误处理**：妥善处理网络请求失败等异常情况
5. **用户体验**：保持加载状态的友好提示，避免用户等待焦虑

