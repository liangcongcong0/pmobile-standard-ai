import { deepseek } from "@ai-sdk/deepseek";
import { streamText, UIMessage, convertToModelMessages } from "ai";
import { frontendTools } from "@assistant-ui/react-ai-sdk";

export async function POST(req: Request) {
  const { messages, system, tools }: { messages: UIMessage[]; system?: string; tools?: any } = await req.json();
  
  const result = streamText({
    model: deepseek("deepseek-chat"),
    system,
    messages: convertToModelMessages(messages),
    // 使用 frontendTools 接收前端定义的工具
    tools: tools ? frontendTools(tools) : undefined,
  });

  return result.toUIMessageStreamResponse();
}
