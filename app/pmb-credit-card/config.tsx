// 信用卡助手配置
export const CreditCardConfig = {
  // 欢迎语配置
  welcomeMessage: "您好！我是您的信用卡小助手",
  welcomeSubMessage: "很高兴为您服务，有什么可以帮您的吗？",
  instruction: "你是专业的银行信用卡顾问助手。请始终以客户利益为先，提供准确的信用卡产品信息和使用建议。",
  
  // 建议提问配置 - 信用卡相关问题
  suggestions: [
    { 
      title: "账单查询", 
      label: "查询我的信用卡账单", 
      action: "帮我查询一下信用卡账单" 
    },
    { 
      title: "信用卡推荐", 
      label: "帮我推荐适合的信用卡", 
      action: "帮我推荐适合我的信用卡" 
    },
    { 
      title: "权益对比", 
      label: "不同信用卡的权益有什么区别？", 
      action: "不同信用卡的权益有什么区别？" 
    },
    { 
      title: "积分查询", 
      label: "如何查询和使用信用卡积分？", 
      action: "如何查询和使用信用卡积分？" 
    },
  ],
  
  // 工具配置
  tools: {
    queryCreditCardBill: {
      name: "查询信用卡账单",
      description: "查询用户的信用卡账单信息，包括已出账单和未出账单",
      parameters: {
        type: "object",
        properties: {},
        required: []
      }
    }
  },
  
  // 页面上下文
  pageContext: {
    business: "creditCard",
    page: "main",
    userType: "customer",
    availableActions: [
    ]
  }
};


