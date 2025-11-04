# 收支分析模块

## 📋 模块概述

收支分析模块(`pmb-income-expense`)是一个独立的AI助手模块,提供智能收支分析功能。该模块完全参照信用卡模块(`pmb-credit-card`)的架构设计,并采用与 `financial-analysis.tsx` 一致的UI样式。

## 🎯 主要特性

### 1. 收支报告卡片
- **收入视图**: 展示总收入金额、收入明细和分类统计
- **支出视图**: 展示总支出金额、支出明细和分类统计
- **结余视图**: 通过饼图展示收支结余情况

### 2. 多种展示模式
- **按类型**: 以分类方式展示收支数据,包含百分比和金额
- **按明细**: 以明细列表方式展示具体交易记录

### 3. 交互功能
- 收入/支出/结余三个视图可点击切换
- 支持展开/收起功能查看更多数据
- 明细模式支持分页加载

## 📁 文件结构

```
app/pmb-income-expense/
├── page.tsx                      # 页面主入口
├── config.tsx                    # 配置文件(欢迎语、建议问题、工具配置)
├── income-expense-thread.tsx     # 对话界面组件
├── tool-income-expense.tsx       # 收支分析工具定义
├── component-income-expense.tsx  # 收支分析UI组件
└── README.md                     # 本文档
```

## 🔗 访问路径

```
http://localhost:3000/pmb-income-expense
```

## 🚀 使用方法

### 1. 访问页面
启动开发服务器后,访问 `/pmb-income-expense` 路径。

### 2. 触发收支分析
在对话框中输入相关问题,如:
- "帮我查询一下本月收支情况"
- "我的收入和支出是多少"
- "查看收支报告"
- "分析一下我的支出都花在哪里了"

AI助手会自动调用 `queryIncomeExpense` 工具并展示收支分析卡片。

### 3. 查看数据
- 点击顶部的"收入"、"支出"、"结余"按钮切换视图
- 在收入/支出视图中,点击"按类型"或"按明细"切换展示模式
- 点击"展开"按钮查看更多分类数据
- 在明细模式下,点击"查看更多明细记录"加载更多交易记录

## 🎨 样式设计

### 配色方案
- **收入颜色**: 红色系 (#FF4D4F, #FF7875, #FFA39E)
- **支出颜色**: 绿色系 (#03B57A, #36CFC9, #5CDBD3)
- **结余颜色**: 紫色 (#AAABFD)
- **渐变背景**: `linear-gradient(270deg, #DDD2F9 0%, #D3E7FC 100%)`

### UI特性
- 圆角卡片设计 (30px border-radius)
- 渐变边框效果
- 柔和阴影
- 平滑过渡动画

## 🔧 技术实现

### 工具定义 (tool-income-expense.tsx)
- 使用 `@assistant-ui/react` 的 `makeAssistantTool` 创建前端工具
- Mock API 模拟收支数据查询
- 工具名称: `queryIncomeExpense`

### UI组件 (component-income-expense.tsx)
- 使用 `makeAssistantToolUI` 创建工具UI
- 参考 `financial-analysis.tsx` 的设计风格
- 响应式设计,支持移动端展示
- 使用 Recharts 绘制饼图

### 数据结构

```typescript
{
  period: string;              // 时间周期(如"2025年4月")
  totalIncome: number;         // 总收入
  totalExpense: number;        // 总支出
  balance: number;             // 结余
  incomeDetails: Array<...>;   // 收入明细
  expenseDetails: Array<...>;  // 支出明细
  incomeCategories: Array<...>; // 收入分类统计
  expenseCategories: Array<...>; // 支出分类统计
}
```

## 📊 与其他模块的对比

| 特性 | pmb-credit-card | pmb-finance | pmb-income-expense |
|-----|-----------------|-------------|-------------------|
| 功能 | 信用卡账单查询 | 理财产品咨询 | 收支分析报告 |
| 路径 | `/pmb-credit-card` | `/pmb-finance` | `/pmb-income-expense` |
| 工具 | queryCreditCardBill | - | queryIncomeExpense |
| 卡片 | 账单卡片 | - | 收支卡片 |

## 🔄 扩展开发

### 添加新的分析维度
1. 在 `tool-income-expense.tsx` 中修改数据结构
2. 在 `component-income-expense.tsx` 中添加新的视图模式
3. 更新状态管理逻辑

### 接入真实API
将 `mockQueryIncomeExpenseAPI` 替换为实际的API调用:

```typescript
const mockQueryIncomeExpenseAPI = async (): Promise<...> => {
  const response = await fetch('/api/income-expense');
  return response.json();
};
```

## 📚 相关文档

- [快速开始指南](../../QUICK_START_INCOME_EXPENSE.md)
- [模块使用指南](../../INCOME_EXPENSE_MODULE_GUIDE.md)
- [实现总结](../../IMPLEMENTATION_SUMMARY_INCOME_EXPENSE.md)
- [Assistant UI 文档](https://github.com/assistant-ui/assistant-ui)

---

**创建时间**: 2025-01-03  
**模块版本**: v1.0.0  
**技术栈**: Next.js 15, React 19, TypeScript, Assistant UI, Recharts

