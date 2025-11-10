# ECharts 图表展示工具使用指南

## 🎯 功能说明

这是一个通用的 ECharts 图表展示工具，让 AI 能够自动调用并渲染可视化图表，而不是将图表配置作为文本输出。

## 📦 工具组成

### 1. 工具执行层 (`tool-echarts-display.tsx`)
- 工具名称：`displayECharts`
- 接收 ECharts 配置并触发图表渲染

### 2. UI 渲染层 (`component-echarts-display.tsx`)
- 使用 ECharts 库渲染可交互的图表
- 支持加载状态、错误状态、响应式布局

## 🚀 使用方式

### 方式一：让 AI 直接调用（推荐）

当 MCP 工具返回图表数据时，在系统指令或响应中引导 AI 调用展示工具：

```typescript
// MCP 工具返回示例
{
  "content": [
    {
      "type": "text",
      "text": "我已为您分析了信用卡账单数据，现在为您展示可视化图表。"
    }
  ],
  "chartData": {
    "title": "10月6日 - 11月6日信用卡交易统计报告",
    "option": {
      "title": { "text": "信用卡交易分类", "left": "center" },
      "tooltip": { "trigger": "item" },
      "legend": { "orient": "vertical", "left": "left" },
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

**AI 会自动识别并调用：**
```javascript
displayECharts({
  option: chartData.option,
  title: "信用卡交易统计",
  description: "2025年10月6日至11月6日期间的交易分类统计"
})
```

### 方式二：在系统指令中明确要求

在 `config.tsx` 或 `main-config.tsx` 中添加指令：

```typescript
export const MainConfig = {
  instruction: `
你是一个专业的金融助手。

**重要规则：**
1. 当你获得图表数据（ECharts 配置）时，**必须调用 displayECharts 工具**展示图表
2. **不要**将图表配置以文本形式输出
3. 调用格式：
   - option: 完整的 ECharts 配置对象
   - title: 图表标题
   - description: 图表描述

示例：
用户询问账单分析时，如果数据包含图表配置，应该：
1. 先简要说明分析结果
2. 调用 displayECharts 工具展示图表
3. 再进行详细解读
  `,
  // ...
};
```

## 🔧 MCP 工具适配指南

### 修改 MCP 工具返回格式

如果您的 MCP 服务器返回 ECharts 配置，建议采用以下格式：

**方式一：分离数据和图表（推荐）**
```json
{
  "content": [
    {
      "type": "text",
      "text": "数据分析完成，正在为您生成可视化图表..."
    }
  ],
  "visualization": {
    "type": "echarts",
    "title": "信用卡交易统计",
    "description": "2025年10月6日至11月6日的交易分类",
    "option": {
      "title": { "text": "信用卡交易分类", "left": "center" },
      "series": [{ "type": "pie", "data": [...] }]
    }
  }
}
```

**方式二：在文本中标记**
```json
{
  "content": [
    {
      "type": "text",
      "text": "我已为您分析了账单。请展示图表：\n[CHART_DATA]"
    }
  ],
  "chartData": {
    // ECharts 配置
  }
}
```

## 📊 支持的图表类型

ECharts 支持所有常见图表类型：

- **饼图** (pie)：适合展示占比关系
- **柱状图** (bar)：适合对比数据
- **折线图** (line)：适合展示趋势
- **雷达图** (radar)：适合多维度对比
- **散点图** (scatter)：适合展示分布
- 更多类型见 [ECharts 官方文档](https://echarts.apache.org/zh/option.html)

## 🎨 自定义样式

工具已内置主题色（与应用主题一致）：
- 主色：`#5465FA` (蓝紫色)
- 辅色：`#9A86FC` (浅紫色)
- 渐变：`linear-gradient(148deg, #9A86FC 0%, #5465FA 100%)`

您可以在 ECharts 配置中覆盖这些颜色。

## 🧪 测试示例

创建一个简单的测试：

```typescript
// 在聊天中输入
"请展示一个饼图，数据是：苹果50%、香蕉30%、橙子20%"

// AI 应该调用
displayECharts({
  option: {
    series: [{
      type: 'pie',
      data: [
        { value: 50, name: '苹果' },
        { value: 30, name: '香蕉' },
        { value: 20, name: '橙子' }
      ]
    }]
  },
  title: "水果分布统计",
  description: "各类水果的占比情况"
})
```

## ⚠️ 注意事项

1. **必须注册工具**：确保在 `AllToolsRegistry` 中注册了工具和 UI 组件
2. **配置格式正确**：`option` 必须是有效的 ECharts 配置对象
3. **性能考虑**：避免一次渲染过多数据点（建议 < 10000 点）
4. **响应式支持**：图表会自动适配容器大小

## 🔍 调试

开启浏览器控制台，查看以下日志：

```
[EChartsDisplayTool] 开始渲染图表...
[EChartsDisplayToolUI] 渲染被调用
[EChartsCard] 解析配置...
```

如果图表没有显示，检查：
1. 是否正确安装了 `echarts` 依赖
2. `option` 配置是否有效
3. 工具是否已注册到 `AllToolsRegistry`
4. 浏览器控制台是否有错误信息

## 📚 相关文件

- 工具定义：`lib/tools-registry.ts` → `echartsTools`
- 工具逻辑：`app/pmb-echarts/tool-echarts-display.tsx`
- 工具UI：`app/pmb-echarts/component-echarts-display.tsx`
- 工具注册：`components/assistant-ui/all-tools-registry.tsx`

