"use client";

import { useThreadRuntime, useMessage } from "@assistant-ui/react";
import { useState, useEffect } from "react";

// 全局状态：用于控制推荐问题的显示（点击后隐藏）
let globalRelatedQuestionsClicked = false;
const relatedQuestionsListeners = new Set<() => void>();

const setGlobalRelatedQuestionsClicked = (clicked: boolean) => {
  globalRelatedQuestionsClicked = clicked;
  relatedQuestionsListeners.forEach(listener => listener());
};

const useGlobalRelatedQuestionsClicked = () => {
  const [clicked, setClicked] = useState(globalRelatedQuestionsClicked);

  useEffect(() => {
    const listener = () => setClicked(globalRelatedQuestionsClicked);
    relatedQuestionsListeners.add(listener);
    return () => {
      relatedQuestionsListeners.delete(listener);
    };
  }, []);

  return clicked;
};

// 重置全局状态的函数（供外部调用）
export const resetRelatedQuestionsState = () => {
  setGlobalRelatedQuestionsClicked(false);
};

interface RelatedQuestionsProps {
  questions: string[];
  title?: string;
  isLoading?: boolean;
}

/**
 * 关联推荐问题组件
 * 
 * 特性：
 * - 只在最后一条消息中显示
 * - 点击任意问题后，所有推荐问题都会消失
 * - 在历史记录中不显示
 * - 工具重新执行时会重置状态
 * 
 * @param questions - 推荐问题列表
 * @param title - 标题，默认为"关联推荐"
 */
export const RelatedQuestions = ({
  questions,
  title = "关联推荐",
  isLoading = false
}: RelatedQuestionsProps) => {
  const runtime = useThreadRuntime();
  const message = useMessage();
  const hasBeenClicked = useGlobalRelatedQuestionsClicked();

  // 处理关联问题点击
  const handleQuestionClick = (question: string) => {
    // 发送用户消息
    runtime.append({
      role: "user",
      content: [{ type: "text", text: question }]
    });

    // 标记为已点击，隐藏所有推荐问题
    setGlobalRelatedQuestionsClicked(true);
  };

  // 只在最后一条消息且未被点击时显示
  const isLast = message.isLast;
  if (!isLast || hasBeenClicked) {
    return null;
  }

  // 加载状态
  if (isLoading) {
    return (
      <div className="mt-3 rounded-lg border border-border bg-background p-4">
        <p className="mb-3 text-xs text-muted-foreground">{title}</p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div
            className="h-3 w-3 animate-spin rounded-full border-2 border-t-transparent"
            style={{
              borderColor: '#9A86FC transparent transparent transparent'
            }}
          />
          <span>正在生成推荐问题...</span>
        </div>
      </div>
    );
  }

  // 没有问题时不显示
  if (!questions || questions.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 rounded-lg border border-border bg-background p-4">
      <p className="mb-3 text-xs text-muted-foreground">{title}</p>
      <div className="flex flex-wrap gap-2">
        {questions.map((question, index) => (
          <button
            key={index}
            onClick={() => handleQuestionClick(question)}
            className="rounded-full border border-border bg-muted/30 px-3 py-1.5 text-xs text-foreground transition-all hover:border-[#9A86FC] hover:bg-[#9A86FC]/10 hover:text-[#5465FA] active:scale-95"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
};
