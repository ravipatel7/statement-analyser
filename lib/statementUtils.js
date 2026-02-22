/**
 * Client-safe version of buildTransactionSummary.
 * Does NOT import anything from lib/ollama (which uses Node.js-only code).
 */
export function buildTransactionSummary(transactions) {
    if (!transactions || transactions.length === 0) return 'No structured transactions found.';

    const debits = transactions.filter(t => t.type === 'debit' || t.amount < 0);
    const credits = transactions.filter(t => t.type === 'credit' || t.amount > 0);
    const totalDebit = debits.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const totalCredit = credits.reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const txLines = transactions
        .slice(0, 50)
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
