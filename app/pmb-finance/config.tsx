// 理财助手配置
export const FinanceConfig = {
  // 欢迎语配置
  welcomeMessage: "您好！我是您的理财小助手",
  welcomeSubMessage: "很高兴为您服务，有什么可以帮您的吗？",
  instruction: "你是专业的银行理财顾问助手。请始终以客户利益为先，提供准确的理财产品信息和风险提示。",
  
  // 建议提问配置 - 理财相关问题
  suggestions: [
    { 
      title: "理财推荐", 
      label: "帮我推荐适合的理财产品", 
      action: "帮我推荐适合我的理财产品" 
    },
    { 
      title: "风险评估", 
      label: "如何评估我的风险承受能力？", 
      action: "如何评估我的风险承受能力？" 
    },
    { 
      title: "收益计算", 
      label: "10万元理财一年能赚多少钱？", 
      action: "10万元理财一年能赚多少钱？" 
    },
    { 
      title: "产品对比", 
      label: "对比不同理财产品的优缺点", 
      action: "帮我对比不同理财产品的优缺点" 
    },
  ],
  
  // 工具配置
  tools: {
    recommendProduct: {
      name: "推荐理财产品",
      description: "根据客户的风险偏好和投资期限推荐合适的理财产品",
      parameters: {
        type: "object",
        properties: {
          riskLevel: {
            type: "string",
            description: "风险等级：保守型、稳健型、平衡型、成长型、激进型",
            enum: ["conservative", "stable", "balanced", "growth", "aggressive"]
          },
          investmentAmount: {
            type: "number",
            description: "投资金额"
          },
          investmentPeriod: {
            type: "number",
            description: "投资期限（天数）"
          }
        },
        required: ["riskLevel"]
      }
    },
    calculateExpectedReturn: {
      name: "计算预期收益",
      description: "根据购买金额和持有期限计算预期收益",
      parameters: {
        type: "object",
        properties: {
          amount: {
            type: "number",
            description: "购买金额"
          },
          days: {
            type: "number", 
            description: "持有天数"
          },
          rate: {
            type: "number",
            description: "预期年化收益率"
          }
        },
        required: ["amount", "days", "rate"]
      }
    },
    riskAssessment: {
      name: "风险评估",
      description: "进行投资风险承受能力评估",
      parameters: {
        type: "object",
        properties: {},
        required: []
      }
    }
  },
  
  // 页面上下文
  pageContext: {
    business: "finance",
    page: "main",
    userType: "customer",
    availableActions: [
      "recommend",
      "query",
      "riskAssessment",
      "compare"
    ]
  }
};


