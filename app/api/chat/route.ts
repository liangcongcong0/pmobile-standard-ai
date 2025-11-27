// import { deepseek } from "@ai-sdk/deepseek";
import { createOpenAI } from "@ai-sdk/openai";
// Server-side usage (e.g., in your API route)
import { experimental_createMCPClient } from "@ai-sdk/mcp";
import { streamText, convertToModelMessages, type UIMessage, stepCountIs } from "ai";
import { frontendTools } from "@assistant-ui/react-ai-sdk";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { MCPConfig } from "@/lib/mcp-config";

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// Handle CORS preflight
export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function POST(req: Request) {
  const { messages, system, tools: frontendToolsData }: { messages: UIMessage[]; system?: string; tools?: unknown } = await req.json();

  // Create multiple MCP clients from config
  const mcpClients: Array<{ client: any; name: string }> = [];

  // Initialize all enabled MCP servers
  for (const serverConfig of MCPConfig.servers) {
    if (!serverConfig.enabled) {
      console.log(`MCP server ${serverConfig.name} is disabled, skipping...`);
      continue;
    }

    try {
      const client = await experimental_createMCPClient({
        transport: new StreamableHTTPClientTransport(
          new URL(serverConfig.url),
        ),
      });
      mcpClients.push({ client, name: serverConfig.name });
      console.log(`MCP server ${serverConfig.name} connected successfully`);
    } catch (error) {
      console.error(`Failed to connect to MCP server ${serverConfig.name}:`, error);
    }
  }

  try {
    // Collect tools from all MCP servers
    const allMcpTools: Record<string, any> = {};

    for (const { client, name } of mcpClients) {
      try {
        const tools = await client.tools();
        // Add prefix to avoid name conflicts between servers
        Object.entries(tools as Record<string, any>).forEach(([toolName, toolDef]) => {
          const prefixedName = `${name}_${toolName}`;
          allMcpTools[prefixedName] = toolDef;
        });
        console.log(`Loaded ${Object.keys(tools as object).length} tools from ${name}`);
      } catch (error) {
        console.error(`Failed to load tools from MCP server ${name}:`, error);
      }
    }

    // Merge frontend tools and MCP tools
    // Priority: MCP tools override frontend tools if there's a name conflict
    const frontendToolsSet = frontendToolsData
      ? frontendTools(frontendToolsData as Record<string, { description?: string; parameters: any }>)
      : {};
    const allTools = {
      ...frontendToolsSet, // Frontend tools (like displayECharts)
      ...allMcpTools, // MCP tools from all servers
    };


    // 配置火山引擎模型（通过 Endpoint ID 调用）
    // 环境变量配置：
    // VOLCENGINE_API_KEY: 火山引擎 API Key（必需）
    // VOLCENGINE_BASE_URL: 豆包模型 API 端点（可选，默认为 https://ark.cn-beijing.volces.com/api/v3）
    // VOLCENGINE_ENDPOINT_ID: Endpoint ID（可选，默认为 ep-20251110180006-ncggr）
    // 注意：使用 Endpoint ID 时，直接将 Endpoint ID 作为 model 参数传递即可
    const volcengineApiKey = process.env.VOLCENGINE_API_KEY;

    let volcengineBaseUrl = process.env.VOLCENGINE_BASE_URL || "https://ark.cn-beijing.volces.com/api/v3";

    // Endpoint ID 作为 model 参数使用
    const volcengineEndpointId = process.env.VOLCENGINE_ENDPOINT_ID || "ep-20251110180006-ncggr";

    if (!volcengineApiKey) {
      throw new Error("VOLCENGINE_API_KEY 环境变量未设置，请在 .env.local 中配置");
    }

    // 创建火山引擎模型客户端（OpenAI 兼容 API）
    // createOpenAI 会自动在 baseURL 后添加 /chat/completions
    const volcengineClient = createOpenAI({
      apiKey: volcengineApiKey,
      baseURL: volcengineBaseUrl,
    });

    const result = streamText({
      // model: deepseek("deepseek-chat"),
      model: volcengineClient.chat(volcengineEndpointId), // 使用 Chat Completions 接口，Endpoint ID 作为 model 名称
      system,
      tools: Object.keys(allTools).length > 0 ? allTools : undefined,
      messages: convertToModelMessages(messages),
      // stopWhen: stepCountIs(5), // 允许最多 5 步：1步调用工具 + 4步生成响应
      onFinish: async () => {
        // Close all MCP clients after the stream is finished
        await Promise.all(
          mcpClients.map(({ client }) => client.close().catch(console.error))
        );
      },
    });

    // Get the streaming response and add CORS headers
    const response = result.toUIMessageStreamResponse();
    Object.entries(corsHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
    return response;
  } catch (error: any) {
    // Close all clients on error
    await Promise.all(
      mcpClients.map(({ client }) => client.close().catch(console.error))
    );
    throw error;
  }
}