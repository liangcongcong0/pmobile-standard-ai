import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

// CORS headers
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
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
    try {
        const {
            messages,
            lastAssistantMessage,
            toolName,
            toolResult
        } = await req.json();

        // 配置火山引擎模型
        const volcengineApiKey = process.env.VOLCENGINE_API_KEY;
        const volcengineBaseUrl = process.env.VOLCENGINE_BASE_URL || "https://ark.cn-beijing.volces.com/api/v3";
        const volcengineEndpointId = process.env.VOLCENGINE_ENDPOINT_ID || "ep-20251110180006-ncggr";

        if (!volcengineApiKey) {
            throw new Error("VOLCENGINE_API_KEY 环境变量未设置");
        }

        const volcengineClient = createOpenAI({
            apiKey: volcengineApiKey,
            baseURL: volcengineBaseUrl,
        });

        // 构建推荐问题生成提示词
        const systemPrompt = `你是一个专业的手机银行智能助手。根据用户与AI的对话内容，生成3 - 5个用户可能感兴趣的后续问题。

要求：
1. 问题应该与当前对话主题紧密相关
2. 问题应该具有实用性和引导性，帮助用户深入了解或解决相关问题
3. 问题应该简短明了（不超过15个字）
4. 问题应该覆盖不同的关注点（如详细信息、操作指引、相关服务等）
5. 禁止重复或相似的问题
6. 如果是工具调用场景，应基于工具返回的结果生成相关问题

请直接返回JSON格式的问题列表，格式如下：
{ "questions": ["问题1", "问题2", "问题3"] } `;

        // 构建用户提示词
        let userPrompt = `最后的AI回复内容：
${lastAssistantMessage || "无"}

`;

        // 如果有工具调用信息，添加到提示词中
        if (toolName) {
            userPrompt += `工具名称：${toolName}
`;
            if (toolResult) {
                userPrompt += `工具结果摘要：${JSON.stringify(toolResult).substring(0, 500)}
`;
            }
        }

        // 如果有对话历史，添加上下文
        if (messages && Array.isArray(messages) && messages.length > 0) {
            const recentMessages = messages.slice(-3); // 只取最近3条消息作为上下文
            userPrompt += `
对话上下文：
${recentMessages.map((m: any) => `${m.role}: ${typeof m.content === 'string' ? m.content : JSON.stringify(m.content)}`).join('\n')}
`;
        }

        userPrompt += `
请基于以上信息，生成3 - 5个推荐问题。`;

        const result = await generateText({
            model: volcengineClient.chat(volcengineEndpointId),
            system: systemPrompt,
            prompt: userPrompt,
            temperature: 0.7,
        });

        // 解析返回结果
        let questions: string[] = [];
        try {
            const parsed = JSON.parse(result.text);
            questions = parsed.questions || [];
        } catch (parseError) {
            console.error("解析推荐问题失败:", parseError);
            // 尝试从文本中提取问题
            const lines = result.text.split('\n').filter(line => line.trim());
            questions = lines
                .filter(line => line.match(/^\d+[.、]|^[-*]/))
                .map(line => line.replace(/^\d+[.、]|^[-*]\s*/, '').trim())
                .slice(0, 5);
        }

        // 验证问题数量和质量
        if (questions.length === 0) {
            // 返回默认问题
            questions = getDefaultQuestions(toolName);
        }

        // 限制问题数量在 3-5 个
        if (questions.length > 5) {
            questions = questions.slice(0, 5);
        } else if (questions.length < 3) {
            // 如果问题太少，补充默认问题
            const defaults = getDefaultQuestions(toolName);
            questions = [...questions, ...defaults].slice(0, 5);
        }

        return Response.json({ questions }, {
            headers: corsHeaders
        });
    } catch (error: any) {
        console.error("生成推荐问题失败:", error);

        // 返回默认问题而不是错误
        try {
            const { toolName } = await req.json();
            return Response.json({
                questions: getDefaultQuestions(toolName)
            }, {
                headers: corsHeaders
            });
        } catch {
            return Response.json({
                questions: getDefaultQuestions()
            }, {
                headers: corsHeaders
            });
        }
    }
}

// 根据工具名称或场景返回默认问题
function getDefaultQuestions(toolName?: string): string[] {
    const defaultQuestions: Record<string, string[]> = {
        queryCreditCardBill: [
            "最低还款额是多少？",
            "如何查询积分？",
            "信用卡额度如何提升？",
        ],
        // 可以为其他工具添加默认问题
        default: [
            "还有什么相关信息？",
            "如何进行操作？",
            "有什么注意事项？"
        ]
    };

    return defaultQuestions[toolName || "default"] || defaultQuestions.default;
}
