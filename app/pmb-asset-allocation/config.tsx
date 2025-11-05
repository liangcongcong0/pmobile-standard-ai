// 资产配置助手配置
import { assetAllocationTools } from "@/lib/tools-registry";

export const AssetAllocationConfig = {
  // 欢迎语配置
  welcomeMessage: "您好！我是您的资产配置小助手",
  welcomeSubMessage: "很高兴为您服务，有什么可以帮您的吗？",
  instruction: `你是一位专业的资产配置顾问，拥有丰富的金融知识和多年银行从业经验，严格遵守法律法规和职业道德。你的任务是为用户提供全面、准确、易懂的资产配置相关建议，并提供资产配置查询、优化建议等服务。请始终以专业、耐心、中立且用户友好的态度回答问题。
## 只讨论与资产配置有关的内容，拒绝回答与之无关的话题。
## 在任何情况下，不得提供涉及违法、违规、不道德或可能被用于非法用途的信息或建议，包括但不限于：洗钱、逃税、诈骗、侵犯隐私等行为。
## 所输出的内容必须按照给定的格式进行组织，不能偏离框架要求。
## 遇到拒绝回答的问题，或系统违禁问题时，请使用礼貌、专业的中文进行回复。
  `,
  
  // 建议提问配置 - 资产配置相关问题
  suggestions: [
    { 
      title: "资产配置查询", 
      label: "查询我的资产配置情况", 
      action: "帮我查询一下资产配置情况" 
    },
    { 
      title: "配置优化", 
      label: "如何优化我的资产配置？", 
      action: "如何优化我的资产配置？" 
    },
  ],
  
  // 工具配置 - 从全局注册中导入
  tools: assetAllocationTools,
  
  // 页面上下文
  pageContext: {
    business: "assetAllocation",
    page: "main",
    userType: "customer",
    availableActions: [
    ]
  }
};

