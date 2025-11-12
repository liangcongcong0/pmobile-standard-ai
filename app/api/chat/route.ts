// import { deepseek } from "@ai-sdk/deepseek";
import { createOpenAI } from "@ai-sdk/openai";
// Server-side usage (e.g., in your API route)
import { experimental_createMCPClient } from "@ai-sdk/mcp";
import { streamText, convertToModelMessages, type UIMessage, stepCountIs } from "ai";
import { frontendTools } from "@assistant-ui/react-ai-sdk";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { MCPConfig } from "@/lib/mcp-config";

export async function POST(req: Request) {
  const { messages, system, tools: frontendToolsData }: { messages: UIMessage[]; system?: string; tools?: unknown } = await req.json();
  
  // Create MCP client with HTTP transport
  const httpClient = await experimental_createMCPClient({
    transport: new StreamableHTTPClientTransport(
      new URL(MCPConfig.serverUrl),
    ),
  });

  try {
    // Get tools from the MCP server
    const mcpTools = await httpClient.tools();

    // Merge frontend tools and MCP tools
    // Priority: MCP tools override frontend tools if there's a name conflict
    const frontendToolsSet = frontendToolsData 
      ? frontendTools(frontendToolsData as Record<string, { description?: string; parameters: any }>)
      : {};
    const allTools = {
      ...frontendToolsSet, // Frontend tools (like displayECharts)
      ...(mcpTools as any), // MCP tools override frontend tools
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
      stopWhen: stepCountIs(5), // 允许最多 5 步：1步调用工具 + 4步生成响应
      onFinish: async () => {
        // Close the MCP client after the stream is finished
        // This ensures tools can execute during the stream
        await httpClient.close().catch(console.error);
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error: any) {
    // Close client on error
    await httpClient.close().catch(console.error);
    throw error;
  }
}