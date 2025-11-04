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

// 理财模块工具（当前为空，预留扩展）
export const financeTools = {
  // 未来可以在这里添加理财相关的工具
};

/**
 * 所有工具的合并注册表
 * 主页面可以使用此对象访问所有工具
 */
export const allTools = {
  ...creditCardTools,
  ...incomeExpenseTools,
  ...financeTools,
};

/**
 * 获取指定模块的工具
 */
export function getModuleTools(module: 'creditCard' | 'incomeExpense' | 'finance') {
  switch (module) {
    case 'creditCard':
      return creditCardTools;
    case 'incomeExpense':
      return incomeExpenseTools;
    case 'finance':
      return financeTools;
    default:
      return {};
  }
}

