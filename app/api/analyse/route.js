import { NextResponse } from 'next/server';
import { analyseStatement } from '@/lib/ollama';

export const runtime = 'nodejs';

export async function POST(request) {
    try {
        const { transactions, rawText } = await request.json();

        if (!transactions && !rawText) {
            return NextResponse.json({ error: 'No statement data provided' }, { status: 400 });
        }

        const analysis = await analyseStatement({ transactions, rawText });

        return NextResponse.json({ success: true, analysis });
    } catch (err) {
        console.error('Analyse error:', err);
        // Provide specific guidance for common Ollama errors
        if (err.message?.includes('ECONNREFUSED') || err.message?.includes('fetch failed')) {
            return NextResponse.json(
                { error: 'Cannot connect to Ollama. Make sure Ollama is running: `ollama serve`' },
                { status: 503 }
            );
        }
        return NextResponse.json(
            { error: `Analysis failed: ${err.message}` },
            { status: 500 }
        );
    }
}
