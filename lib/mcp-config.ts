/**
 * MCP (Model Context Protocol) 服务配置
 */

/**
 * MCP 服务配置
 */
export const MCPConfig = {
  /**
   * MCP 服务器地址
   * 可以通过环境变量 MCP_SERVER_URL 配置
   * 默认值: http://localhost:3000/mcp
   */
  serverUrl: process.env.MCP_SERVER_URL || "http://localhost:3000/mcp",
};

