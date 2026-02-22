import { Ollama } from 'ollama';

const ollama = new Ollama({ host: 'http://localhost:11434' });

// Default model — change to whatever you have pulled locally
export const MODEL = process.env.OLLAMA_MODEL || 'llama3.2';

/**
 * Run a one-shot analysis of the full statement.
 * Returns structured insight text from the LLM.
 */
export async function analyseStatement({ transactions, rawText }) {
    const transactionSummary = buildTransactionSummary(transactions);

    const prompt = `You are a financial analyst AI. Analyse the following bank/credit card statement and provide:
1. A brief summary (2-3 sentences)
2. Total amount debited (spent)
3. Total amount credited (received/income)
4. Net balance change
5. Top 5 spending categories (infer from transaction descriptions)
6. Top 3 largest individual transactions
7. 3-5 actionable financial insights or observations

Statement data:
${transactionSummary}

${rawText && rawText.length < 4000 ? `\nRaw text excerpt:\n${rawText.substring(0, 2000)}` : ''}

Respond in structured JSON format:
{
  "summary": "...",
  "totalDebited": number,
  "totalCredited": number,
  "netBalance": number,
  "currency": "INR or USD or detected currency",
  "topCategories": [{ "name": "...", "amount": number, "percentage": number }],
  "largestTransactions": [{ "date": "...", "description": "...", "amount": number }],
  "insights": ["insight 1", "insight 2", ...]
}`;

    const response = await ollama.chat({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        format: 'json',
    });

    try {
        return JSON.parse(response.message.content);
    } catch {
        // If JSON parsing fails, return a structured error with raw content
        return {
            summary: response.message.content,
            totalDebited: 0,
            totalCredited: 0,
            netBalance: 0,
            currency: 'INR',
            topCategories: [],
            largestTransactions: [],
            insights: ['Could not parse structured response. See summary above.'],
        };
    }
}

/**
 * Stream a chat response given a user message and statement context.
 * Returns a ReadableStream of text chunks.
 */
export async function chatWithStatement({ message, statementContext, history }) {
    const systemPrompt = `You are a helpful financial assistant. The user has uploaded a bank/credit card statement and wants to ask questions about it.

Here is the statement context:
${statementContext}

Answer questions accurately based on this data. Be concise but helpful. If you cannot find specific data, say so.`;

    const messages = [
        { role: 'system', content: systemPrompt },
        ...(history || []),
        { role: 'user', content: message },
    ];

    const stream = await ollama.chat({
        model: MODEL,
        messages,
        stream: true,
    });

    return stream;
}

/**
 * Build a compact text summary of transactions for LLM context.
 */
export function buildTransactionSummary(transactions) {
    if (!transactions || transactions.length === 0) return 'No structured transactions found.';

    const debits = transactions.filter(t => t.type === 'debit' || t.amount < 0);
    const credits = transactions.filter(t => t.type === 'credit' || t.amount > 0);
    const totalDebit = debits.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const totalCredit = credits.reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const txLines = transactions
        .slice(0, 50) // first 50 for context
        .map(t => `${t.date || 'N/A'} | ${t.description || 'N/A'} | ${t.type === 'debit' || t.amount < 0 ? '-' : '+'}${Math.abs(t.amount).toFixed(2)}`)
        .join('\n');

    return `Total Transactions: ${transactions.length}
Total Debited: ${totalDebit.toFixed(2)}
Total Credited: ${totalCredit.toFixed(2)}
Net: ${(totalCredit - totalDebit).toFixed(2)}

Transaction List (first 50):
Date | Description | Amount
${txLines}`;
}
