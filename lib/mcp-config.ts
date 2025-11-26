/**
 * MCP (Model Context Protocol) 服务配置
 */

/**
 * MCP 服务器配置接口
 */
export interface MCPServerConfig {
  name: string;
  url: string;
  enabled: boolean;
}

/**
 * MCP 服务配置
 */
export const MCPConfig = {
  /**
   * 主 MCP 服务器地址（向后兼容）
   * 可以通过环境变量 MCP_SERVER_URL 配置
   * 默认值: http://localhost:3000/mcp
   */
  serverUrl: process.env.MCP_SERVER_URL || "http://localhost:3000/mcp",

  /**
   * 多个 MCP 服务器配置
   * 可以通过环境变量配置多个服务器
   */
  servers: [
    {
      name: "main",
      url: process.env.MCP_SERVER_URL || "http://localhost:3000/mcp",
      enabled: false,
    },
    // 示例：添加更多 MCP 服务器
    {
      name: "creditcard",
      url: "https://hia.volcenginepaas.com/api/proxy/mcp?api_key=d45bjl7emqntugcasdng",
      enabled: true,
    },
    {
      name: "finance",
      url: "https://hia.volcenginepaas.com/api/proxy/mcp?api_key=d4g0itn7vokmr9n2apf0",
      enabled: true,
    },
    {
      name: "ebank1",
      url: "https://hia.volcenginepaas.com/api/proxy/mcp?api_key=d4im9jmvk7vukjlb36c0",
      enabled: true,
    },
  ] as MCPServerConfig[],
};

