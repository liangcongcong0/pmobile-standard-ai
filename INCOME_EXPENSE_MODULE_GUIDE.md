# 收支分析模块安装和使用指南

## 📋 功能说明

收支分析模块是仿照信用卡模块创建的新功能模块,提供以下核心功能:

1. **收入分析**: 展示总收入、收入明细、收入分类统计
2. **支出分析**: 展示总支出、支出明细、支出分类统计  
3. **结余分析**: 通过饼图展示收支结余情况

## 🚀 安装步骤

### 1. 安装必需依赖

收支分析模块使用 `recharts` 绘制饼图,需要先安装该依赖:

```bash
cd /Users/liangcongcong/workSpace/code/MADP/VX/pmobile-standard-ai
npm install recharts
```

或使用 pnpm:

```bash
pnpm add recharts
```

### 2. 验证文件结构

确保以下文件已创建:

```
app/pmb-finance/
├── page.tsx                      # ✅ 已更新,注册了工具和UI组件
├── config.tsx                    # ✅ 已更新,添加了工具配置
├── finance-thread.tsx            # ✅ 已存在,无需修改
├── tool-income-expense.tsx       # ✅ 新建,工具定义
├── component-income-expense.tsx  # ✅ 新建,UI组件
└── README.md                     # ✅ 新建,模块文档
```

## 🎯 启动和测试

### 1. 启动开发服务器

```bash
cd /Users/liangcongcong/workSpace/code/MADP/VX/pmobile-standard-ai
npm run dev
```

### 2. 访问页面

在浏览器中打开:
```
http://localhost:3000/pmb-finance
```

### 3. 测试功能

在对话框中输入以下测试问题:

- ✅ "帮我查询一下收支情况"
- ✅ "查看我的收支报告"  
- ✅ "我的收入和支出是多少"
- ✅ "本月账单分析"

AI助手会自动调用收支分析工具并展示卡片。

## 📊 界面功能说明

### 视图切换
- 点击顶部 **收入** / **支出** / **结余** 按钮切换不同视图

### 展示模式 (仅收入/支出视图)
- **按类型**: 显示分类统计,包含百分比和进度条
- **按明细**: 显示具体交易记录列表

### 交互功能
- **展开/收起**: 在按类型模式下,点击展开查看更多分类
- **查看更多**: 在按明细模式下,点击加载更多交易记录

## 🎨 设计特性

### 样式特点
- 圆角卡片设计 (30px)
- 渐变背景: `#DDD2F9 → #D3E7FC`
- 白色渐变边框
- 柔和阴影效果
- 平滑过渡动画

### 配色方案
- **收入**: 红色系 (#FF4D4F, #FF7875, #FFA39E)
- **支出**: 绿色系 (#03B57A, #36CFC9, #5CDBD3)
- **结余**: 紫色 (#AAABFD)

## 🔧 开发说明

### Mock数据
当前使用的是模拟数据,位于 `tool-income-expense.tsx` 的 `mockQueryIncomeExpenseAPI` 函数。

### 接入真实API
如需接入真实API,修改 `tool-income-expense.tsx`:

```typescript
const mockQueryIncomeExpenseAPI = async (): Promise<...> => {
  // 替换为实际API调用
  const response = await fetch('/api/income-expense', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response.json();
};
```

### 自定义数据结构
如需修改数据结构,需要同时更新:
1. `tool-income-expense.tsx` - API返回类型
2. `component-income-expense.tsx` - `IncomeExpenseResult` 类型定义

## 📁 模块对比

| 特性 | 信用卡模块 | 收支分析模块 |
|------|-----------|------------|
| 路径 | `/pmb-credit-card` | `/pmb-finance` |
| 工具名 | `queryCreditCardBill` | `queryIncomeExpense` |
| 主视图 | 已出账单/未出账单 | 收入/支出/结余 |
| 展示模式 | 按类型/按日期 | 按类型/按明细 |
| 图表 | - | 饼图 |

## ✅ 功能清单

- [x] 工具定义 (tool-income-expense.tsx)
- [x] UI组件 (component-income-expense.tsx)
- [x] 页面集成 (page.tsx)
- [x] 配置更新 (config.tsx)
- [x] 模块文档 (README.md)
- [ ] recharts 依赖安装
- [ ] 本地测试验证
- [ ] 真实API接入 (可选)

## 🐛 常见问题

### Q: 页面报错 "Cannot find module 'recharts'"
**A**: 运行 `npm install recharts` 或 `pnpm add recharts`

### Q: 卡片样式显示异常
**A**: 确保项目中有正确的 Tailwind CSS 配置和 globals.css

### Q: AI 没有调用工具
**A**: 检查 `config.tsx` 中的 `instruction` 是否包含工具使用说明

### Q: 如何修改Mock数据
**A**: 编辑 `tool-income-expense.tsx` 中的 `mockQueryIncomeExpenseAPI` 函数

## 📞 技术支持

如有问题,请检查:
1. Node.js 版本 (推荐 v18+)
2. 依赖安装完整性
3. 浏览器控制台错误信息
4. Next.js 开发服务器日志

## 📝 更新日志

### v1.0.0 (2025-01-03)
- ✅ 创建收支分析模块
- ✅ 实现收入/支出/结余三视图
- ✅ 添加按类型/按明细展示模式
- ✅ 集成饼图展示结余
- ✅ 仿照信用卡模块设计

