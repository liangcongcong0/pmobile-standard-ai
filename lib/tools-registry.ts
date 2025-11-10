/**
 * 全局工具注册中心
 * 集中管理所有模块的工具定义，供主页面和各模块按需使用
 */

// 信用卡模块工具
export const creditCardTools = {
  queryCreditCardBill: {
    name: "查询信用卡账单",
    description: "查询用户的信用卡账单信息，包括已出账单和未出账单",
    parameters: {
      type: "object",
      properties: {},
      required: []
    }
  }
};

// 收支分析模块工具
export const incomeExpenseTools = {
  queryIncomeExpense: {
    name: "查询收支分析",
    description: "查询用户的收支分析报告，包括收入、支出、结余等信息",
    parameters: {
      type: "object",
      properties: {},
      required: []
    }
  }
};

// 理财模块工具
export const financeTools = {
  recommendFinanceProducts: {
    name: "推荐理财产品",
    description: "推荐理财产品。根据用户的投资期限（随时要用、放1-6个月、放6个月以上）推荐合适的理财产品",
    parameters: {
      type: "object",
      properties: {
        period: {
          type: "string",
          enum: ["anytime", "short", "long"],
          description: "投资期限：anytime-随时要用，short-放1-6个月，long-放6个月以上"
        }
      },
      required: []
    }
  }
};

// 资产配置模块工具
export const assetAllocationTools = {
  queryAssetAllocation: {
    name: "查询资产配置",
    description: "查询用户的资产配置信息，包括活钱资产、稳健资产、进取资产和保障资产",
    parameters: {
      type: "object",
      properties: {},
      required: []
    }
  }
};

// ECharts 图表展示工具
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
        },
        summary: {
          type: "string",
          description: "数据分析总结，将显示在图表下方，用于解读数据和提供建议"
        }
      },
      required: ["option"]
    }
  }
};

/**
 * 所有工具的合并注册表
 * 主页面可以使用此对象访问所有工具
 */
export const allTools = {
  ...creditCardTools,
  ...incomeExpenseTools,
  ...financeTools,
  ...assetAllocationTools,
  ...echartsTools,
};

/**
 * 获取指定模块的工具
 */
export function getModuleTools(module: 'creditCard' | 'incomeExpense' | 'finance' | 'assetAllocation' | 'echarts') {
  switch (module) {
    case 'creditCard':
      return creditCardTools;
    case 'incomeExpense':
      return incomeExpenseTools;
    case 'finance':
      return financeTools;
    case 'assetAllocation':
      return assetAllocationTools;
    case 'echarts':
      return echartsTools;
    default:
      return {};
  }
}

