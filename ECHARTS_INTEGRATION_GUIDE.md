# ECharts 可视化工具集成指南

## 📋 概述

本指南说明如何让 AI 自动将 MCP 工具返回的图表数据渲染为可交互的 ECharts 图表，而不是以文本形式输出。

## ✅ 已完成的集成步骤

### 1. 工具创建 ✓

已创建以下文件：
- `app/pmb-echarts/tool-echarts-display.tsx` - 工具执行逻辑
- `app/pmb-echarts/component-echarts-display.tsx` - UI 渲染组件
- `app/pmb-echarts/README.md` - 详细使用文档

### 2. 工具注册 ✓

已在以下位置注册工具：
- ✅ `lib/tools-registry.ts` - 添加了 `echartsTools` 配置
- ✅ `components/assistant-ui/all-tools-registry.tsx` - 注册了工具和 UI 组件
- ✅ `app/main-config.tsx` - 添加了数据可视化规则

### 3. 依赖安装 ✓

- ✅ 已安装 `echarts` 依赖包

## 🎯 工作流程

### 完整的调用链路

```
用户输入
  ↓
AI 决策（调用哪个工具）
  ↓
[步骤1] 调用数据查询工具（如 queryCreditCardBill）
  ↓
MCP 服务器返回数据（包含图表配置）
  ↓
[步骤2] AI 识别图表数据 → 调用 displayECharts 工具
  ↓
前端渲染 ECharts 图表
  ↓
用户看到可交互的可视化图表
```

## 📝 使用示例

### 示例 1：信用卡账单可视化

**用户输入：**
```
"帮我分析一下本月信用卡账单"
```

**AI 应该执行的步骤：**

```typescript
// 步骤 1: 调用账单查询工具
queryCreditCardBill()

// 步骤 2: 收到返回结果后，如果包含图表配置
displayECharts({
  option: {
    title: { 
      text: "10月6日 - 11月6日信用卡交易统计报告",
      left: "center" 
    },
    tooltip: { trigger: "item" },
    legend: { orient: "vertical", left: "left" },
    series: [{
      type: "pie",
      data: [
        { value: 2440.16, name: "消费交易" },
        { value: 1947.54, name: "退款交易" },
        { value: 4810.81, name: "取现交易" },
        { value: 381.42, name: "费用交易" }
      ]
    }]
  },
  title: "信用卡交易统计",
  description: "2025年10月6日至11月6日期间的交易分类统计"
})
```

**AI 的回复应该类似：**
```
我已为您查询了信用卡账单。在2025年10月6日至11月6日期间，您的信用卡交易情况如下：

[此处会显示交互式饼图]

从图表可以看出：
- 取现交易金额最高，达4810.81元，反映出可能现金需求较大
- 消费交易金额为2440.16元，占比第二
- 退款交易1947.54元，建议核对退款明细
- 费用交易381.42元相对较少

建议：
1. 减少取现操作，因为取现通常会产生手续费和利息
2. 关注消费类型，合理规划日常支出
3. 及时还款，避免产生额外费用
```

### 示例 2：MCP 工具返回格式

**方式一：直接在响应中包含图表配置（推荐）**

如果您的 MCP 服务器返回数据时包含图表配置：

```json
{
  "summary": "账单查询成功",
  "data": {
    "totalAmount": 9579.93,
    "transactions": [...],
    "chartConfig": {
      "title": { "text": "交易统计", "left": "center" },
      "series": [{
        "type": "pie",
        "data": [
          { "value": 2440.16, "name": "消费交易" },
          { "value": 1947.54, "name": "退款交易" },
          { "value": 4810.81, "name": "取现交易" },
          { "value": 381.42, "name": "费用交易" }
        ]
      }]
    }
  }
}
```

AI 会自动识别 `chartConfig` 并调用 `displayECharts` 工具。

**方式二：返回提示信息**

在返回数据中添加提示：

```json
{
  "content": [
    {
      "type": "text",
      "text": "账单数据已准备好，建议使用图表展示。使用 displayECharts 工具渲染以下配置：\n"
    }
  ],
  "visualization": {
    "type": "echarts",
    "config": { /* ECharts 配置 */ }
  }
}
```

## 🔧 配置要点

### 1. 系统指令配置

在 `app/main-config.tsx` 中已添加：

```typescript
## 🎨 数据可视化规则（重要）
### 当你获得包含 ECharts 图表配置的数据时，**必须**调用 displayECharts 工具展示可交互的图表
### **禁止**将 ECharts 配置对象作为文本输出给用户
### 正确的处理流程：
1. 先用简短的自然语言概述分析结果
2. 立即调用 displayECharts 工具展示图表（必须提供 option、title、description 参数）
3. 再对图表进行详细的数据解读和建议
```

### 2. 工具定义

在 `lib/tools-registry.ts` 中：

```typescript
export const echartsTools = {
  displayECharts: {
    name: "展示图表",
    description: "展示 ECharts 图表。当需要向用户展示图表、可视化数据时（如饼图、柱状图、折线图等），使用此工具。",
    parameters: {
      type: "object",
      properties: {
        option: {
          type: "object",
          description: "ECharts 图表配置对象，完整的 option 配置"
        },
        title: {
          type: "string",
          description: "图表标题，用于卡片顶部展示"
        },
        description: {
          type: "string",
          description: "图表描述，简要说明图表内容"
        }
      },
      required: ["option"]
    }
  }
};
```

## 🧪 测试步骤

### 测试 1：基本功能测试

1. 启动开发服务器：
```bash
npm run dev
```

2. 在聊天界面输入：
```
"查询我的信用卡账单"
```

3. 预期结果：
   - ✅ AI 调用 `queryCreditCardBill` 工具
   - ✅ AI 识别返回的图表数据
   - ✅ AI 调用 `displayECharts` 工具
   - ✅ 显示可交互的 ECharts 图表
   - ✅ AI 提供数据解读

### 测试 2：直接测试图表工具

在聊天中输入：
```
"请展示一个饼图，数据是：苹果50个、香蕉30个、橙子20个"
```

预期：AI 应该直接调用 `displayECharts` 工具展示饼图。

### 测试 3：检查工具调用

打开浏览器开发者工具 → Console，查看日志：

```
[EChartsDisplayTool] 开始渲染图表...
[EChartsDisplayToolUI] 渲染被调用
[EChartsCard] 解析配置...
```

## 🐛 常见问题排查

### 问题 1：AI 仍然以文本输出图表配置

**原因：** 系统指令不够明确

**解决：**
1. 检查 `app/main-config.tsx` 中的可视化规则是否已添加
2. 在 MCP 返回数据时添加明确的提示：`"请使用 displayECharts 工具展示图表"`
3. 增加 few-shot 示例

### 问题 2：图表不显示

**排查步骤：**
1. 检查 `echarts` 是否已安装：
   ```bash
   npm list echarts
   ```
2. 检查工具是否已注册到 `AllToolsRegistry`
3. 查看浏览器控制台是否有错误
4. 验证 `option` 配置是否有效

### 问题 3：图表样式不正确

**解决：**
- 检查 ECharts 配置的 `option` 对象是否完整
- 参考 [ECharts 官方文档](https://echarts.apache.org/zh/option.html)
- 在浏览器控制台输出 `option` 对象进行调试

## 📊 支持的图表类型

| 类型 | ECharts Type | 适用场景 |
|------|--------------|---------|
| 饼图 | `pie` | 占比分析（账单分类、资产配置） |
| 柱状图 | `bar` | 对比分析（月度消费对比） |
| 折线图 | `line` | 趋势分析（收支趋势） |
| 堆叠柱状图 | `bar` + `stack` | 多维度对比 |
| 雷达图 | `radar` | 多维度评分 |
| 散点图 | `scatter` | 分布分析 |

## 🎨 自定义主题

工具已内置与应用一致的主题色：

```javascript
const theme = {
  primary: '#5465FA',
  secondary: '#9A86FC',
  gradient: 'linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)'
};
```

在 ECharts 配置中可以使用：

```javascript
{
  color: ['#5465FA', '#9A86FC', '#7B68EE', '#9370DB'],
  series: [{ /* ... */ }]
}
```

## 📚 相关文件

```
pmobile-standard-ai/
├── app/
│   ├── pmb-echarts/
│   │   ├── tool-echarts-display.tsx      # 工具逻辑
│   │   ├── component-echarts-display.tsx # UI 组件
│   │   └── README.md                     # 详细文档
│   └── main-config.tsx                   # 系统指令配置
├── lib/
│   └── tools-registry.ts                 # 工具注册
├── components/
│   └── assistant-ui/
│       └── all-tools-registry.tsx        # 组件注册
└── ECHARTS_INTEGRATION_GUIDE.md          # 本文档
```

## 🚀 下一步优化建议

1. **MCP 服务器适配**
   - 修改 MCP 工具返回格式，明确标记图表数据
   - 添加图表类型提示（pie/bar/line）

2. **增强 AI 理解**
   - 添加 few-shot 示例到系统指令
   - 在工具描述中提供更多使用场景

3. **用户体验优化**
   - 添加图表下载功能
   - 支持图表样式自定义
   - 添加图表数据导出

4. **性能优化**
   - 大数据量时启用数据采样
   - 添加图表懒加载

## 📞 技术支持

如有问题，请查看：
1. `app/pmb-echarts/README.md` - 详细使用文档
2. [ECharts 官方文档](https://echarts.apache.org/zh/index.html)
3. [Assistant UI 文档](https://assistant-ui.com/)

---

**最后更新：** 2025-11-10  
**状态：** ✅ 已完成集成，可以开始测试

