'use client';

import { useState } from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import SummaryCards from '@/components/SummaryCards';
import InsightsPanel from '@/components/InsightsPanel';
import TransactionTable from '@/components/TransactionTable';
import ChatInterface from '@/components/ChatInterface';
import { buildTransactionSummary } from '@/lib/statementUtils';

export default function ResultsDashboard({ data, onReset }) {
    const { filename, transactions, rawText, analysis } = data;
    const [activeTab, setActiveTab] = useState('overview');

    const statementContext = buildTransactionSummary(transactions);

    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'transactions', label: `Transactions (${transactions.length})` },
        { id: 'chat', label: '💬 Ask AI' },
    ];

    return (
        <div className="min-h-screen bg-[#0a0f1e] text-white">
            {/* Background glow */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -right-40 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl" />
            </div>

            {/* Header */}
            <header className="relative z-10 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0">
                <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onReset}
                        className="text-slate-400 hover:text-white -ml-2"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1.5" />
                        New Statement
                    </Button>

                    <Separator orientation="vertical" className="h-5 bg-slate-700" />

                    <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-violet-400 shrink-0" />
                        <span className="text-sm text-slate-300 truncate font-medium">{filename}</span>
                        <Badge variant="outline" className="bg-violet-500/10 text-violet-300 border-violet-500/30 text-xs shrink-0">
                            {transactions.length} txns
                        </Badge>
                    </div>
                </div>

                {/* Tab bar */}
                <div className="max-w-7xl mx-auto px-4 flex gap-0">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-all duration-200 ${activeTab === tab.id
                                ? 'border-violet-500 text-white'
                                : 'border-transparent text-slate-500 hover:text-slate-300'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </header>

            {/* Main content */}
            <main className="relative z-10 max-w-7xl mx-auto px-4 py-8 space-y-6">
                {/* Summary cards — always visible */}
                <SummaryCards analysis={analysis} />

                {activeTab === 'overview' && (
                    <div className="animate-fade-in">
                        <InsightsPanel analysis={analysis} />
                    </div>
                )}

                {activeTab === 'transactions' && (
                    <div className="animate-fade-in">
                        <TransactionTable transactions={transactions} />
                    </div>
                )}

                {activeTab === 'chat' && (
                    <div className="animate-fade-in max-w-3xl mx-auto">
                        <ChatInterface statementContext={statementContext} />
                    </div>
                )}
            </main>
        </div>
    );
}
