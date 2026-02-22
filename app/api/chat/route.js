import { chatWithStatement } from '@/lib/ollama';

export const runtime = 'nodejs';

export async function POST(request) {
    try {
        const { message, statementContext, history } = await request.json();

        if (!message) {
            return new Response(JSON.stringify({ error: 'No message provided' }), { status: 400 });
        }

        const stream = await chatWithStatement({ message, statementContext, history });

        // Create a streaming response
        const readable = new ReadableStream({
            async start(controller) {
                try {
                    for await (const chunk of stream) {
                        const text = chunk.message?.content || '';
                        if (text) {
                            controller.enqueue(new TextEncoder().encode(text));
                        }
                    }
                    controller.close();
                } catch (err) {
                    controller.error(err);
                }
            },
        });

        return new Response(readable, {
            headers: {
                'Content-Type': 'text/plain; charset=utf-8',
                'Transfer-Encoding': 'chunked',
                'Cache-Control': 'no-cache',
            },
        });
    } catch (err) {
        console.error('Chat error:', err);
        if (err.message?.includes('ECONNREFUSED') || err.message?.includes('fetch failed')) {
            return new Response(
                JSON.stringify({ error: 'Cannot connect to Ollama. Make sure Ollama is running: `ollama serve`' }),
                { status: 503, headers: { 'Content-Type': 'application/json' } }
            );
        }
        return new Response(
            JSON.stringify({ error: `Chat failed: ${err.message}` }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
}
