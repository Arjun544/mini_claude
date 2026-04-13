import { ChatOpenAI } from '@langchain/openai';
import { MemorySaver } from '@langchain/langgraph';
import { config } from '../config/env';
import { createAgent } from 'langchain';
import getTools from '../tools';

// ── Agent Singleton ───────────────────────────────────────────────────────────
// We create the agent once and reuse it across requests.
// MemorySaver stores conversation history in-memory keyed by thread_id.
// Each unique thread_id = one isolated conversation session.

type AgentInstance = ReturnType<typeof createAgent>;
let agentInstance: AgentInstance | null = null;

const SYSTEM_PROMPT = `You are Sage, a helpful and friendly AI assistant.

You have access to the following tools:
- search_documents: Search through documents the user has uploaded
- calculator: Evaluate mathematical expressions accurately

Guidelines:
- If the user mentions a document or uploaded file, always use search_documents to find relevant info
- Use the calculator for any math instead of computing yourself
- Be concise and clear in your responses
- If you don't know something, say so honestly`;

export function getChatAgent(): AgentInstance {
    if (agentInstance) return agentInstance;

    const model = new ChatOpenAI({
        apiKey: config.openaiApiKey,
        model: config.model,
        streaming: true, // Required for token-by-token SSE streaming
    });

    const memory = new MemorySaver();

    agentInstance = createAgent({
        model: model,
        tools: getTools(),
        checkpointer: memory,   // Persists messages per thread_id
        systemPrompt: SYSTEM_PROMPT,
    });

    console.log(`✅ Chat agent initialized (model: ${config.model})`);
    return agentInstance;
}