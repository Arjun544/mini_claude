import { Server, Socket } from 'socket.io';
import { HumanMessage } from '@langchain/core/messages';
import { getChatAgent } from '../agents/agent';

interface ChatPayload {
    message: string;
    sessionId?: string;
}

export function registerChatSocket(io: Server) {
    io.on('connection', (socket: Socket) => {
        console.log(`🔌 Client connected: ${socket.id}`);

        // ── chat:message ──────────────────────────────────────────────────────────
        // Client sends:  { message: string, sessionId?: string }
        // Server emits:
        //   chat:token      → { content: string }   (one per token)
        //   chat:tool_start → { tool: string }
        //   chat:tool_end   → { tool: string }
        //   chat:done       → {}
        //   chat:error      → { message: string }

        socket.on('chat:message', async (payload: ChatPayload) => {
            const { message, sessionId = socket.id } = payload;

            if (!message?.trim()) {
                socket.emit('chat:error', { message: 'message is required' });
                return;
            }

            try {
                const agent = getChatAgent();

                const eventStream = agent.streamEvents(
                    { messages: [new HumanMessage(message)] },
                    {
                        version: 'v2',
                        configurable: { thread_id: sessionId },
                    }
                );

                for await (const event of eventStream) {
                    switch (event.event) {
                        case 'on_chat_model_stream': {
                            const chunk = event.data?.chunk;
                            const content =
                                typeof chunk?.content === 'string'
                                    ? chunk.content
                                    : Array.isArray(chunk?.content)
                                        ? (chunk.content as Array<{ text?: string }>)
                                            .map((c) => c.text ?? '')
                                            .join('')
                                        : '';
                            if (content) socket.emit('chat:token', { content });
                            break;
                        }
                        case 'on_tool_start':
                            socket.emit('chat:tool_start', { tool: event.name });
                            break;
                        case 'on_tool_end':
                            socket.emit('chat:tool_end', { tool: event.name });
                            break;
                    }
                }

                socket.emit('chat:done', {});
            } catch (error) {
                console.error('Socket chat error:', error);
                socket.emit('chat:error', { message: String(error) });
            }
        });

        socket.on('disconnect', () => {
            console.log(`❌ Client disconnected: ${socket.id}`);
        });
    });
}