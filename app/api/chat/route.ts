import { deepseek } from "@ai-sdk/deepseek";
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

    const result = streamText({
      model: deepseek("deepseek-chat"),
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
  } catch (error) {
    // Close client on error
    await httpClient.close().catch(console.error);
    throw error;
  }
}