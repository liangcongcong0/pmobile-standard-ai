# RelatedQuestions 组件使用指南

## 概述

`RelatedQuestions` 是一个全局的关联推荐问题组件，用于在工具卡片下方显示推荐问题。

## 特性

- ✅ 只在最后一条消息中显示
- ✅ 点击任意问题后，所有推荐问题都会消失
- ✅ 在历史记录中不显示
- ✅ 工具重新执行时会重置状态

## 使用方法

### 1. 导入组件

```tsx
import { RelatedQuestions, resetRelatedQuestionsState } from "@/components/assistant-ui/related-questions";
```

### 2. 在工具 UI 中使用

```tsx
export const YourToolUI = makeAssistantToolUI<YourArgs, YourResult>({
  toolName: "yourToolName",
  render: ({ result, status }) => {
    // 当工具首次成功返回结果时，重置推荐问题点击状态
    useEffect(() => {
      if (result) {
        resetRelatedQuestionsState();
      }
    }, [result]);

    // ... 其他逻辑

    if (!result) {
      return null;
    }

    return (
      <>
        <YourCard data={result} />
        <RelatedQuestions 
          questions={[
            "问题1？",
            "问题2？",
            "问题3？"
          ]}
          title="关联推荐" // 可选，默认为"关联推荐"
        />
      </>
    );
  },
});
```

## API

### RelatedQuestions Props

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| questions | string[] | 是 | - | 推荐问题列表 |
| title | string | 否 | "关联推荐" | 标题文字 |

### resetRelatedQuestionsState()

重置全局状态，让推荐问题重新显示。通常在工具重新执行时调用。

```tsx
useEffect(() => {
  if (result) {
    resetRelatedQuestionsState();
  }
}, [result]);
```

## 示例

### 信用卡账单查询

```tsx
<RelatedQuestions 
  questions={[
    "最低还款额是多少？",
    "如何查询积分？",
    "信用卡额度如何提升？"
  ]}
/>
```

### 收支分析

```tsx
<RelatedQuestions 
  questions={[
    "如何优化收支结构？",
    "如何制定预算计划？",
    "如何提高储蓄率？"
  ]}
/>
```

### ECharts 图表

```tsx
<RelatedQuestions 
  questions={[
    "如何解读这个图表？",
    "数据趋势如何分析？",
    "有什么优化建议？"
  ]}
/>
```

## 注意事项

1. 必须在 `makeAssistantToolUI` 的 `render` 函数中使用
2. 必须调用 `resetRelatedQuestionsState()` 来重置状态
3. 推荐问题数组不能为空
4. 组件会自动处理点击事件和消息发送

## 工作原理

1. 组件使用 `useMessage()` hook 获取当前消息对象
2. 通过 `message.isLast` 判断是否是最后一条消息
3. 使用全局状态 `globalRelatedQuestionsClicked` 跟踪是否已点击
4. 点击任意问题后，设置全局状态为 `true`，所有推荐问题消失
5. 工具重新执行时，调用 `resetRelatedQuestionsState()` 重置状态
