'use client';

import { useState } from 'react';
import { CreditCard, Shield, Zap, MessageSquare } from 'lucide-react';
import UploadZone from '@/components/UploadZone';
import { Badge } from '@/components/ui/badge';
import ResultsDashboard from './results/ResultsDashboard';

const FEATURES = [
    { icon: CreditCard, title: 'PDF & Excel', desc: 'Import any bank statement format' },
    { icon: Zap, title: 'AI Analysis', desc: 'Instant insights via local Ollama' },
    { icon: MessageSquare, title: 'Ask Questions', desc: 'Chat about your finances' },
    { icon: Shield, title: '100% Private', desc: 'Runs entirely on your machine' },
];

export default function Home() {
    const [statementData, setStatementData] = useState(null);

    if (statementData) {
        return <ResultsDashboard data={statementData} onReset={() => setStatementData(null)} />;
    }

    return (
        <main className="min-h-screen bg-[#0a0f1e] text-white">
            {/* Background glow effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
                <div className="absolute top-1/2 -right-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
            </div>

            <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-16">
                {/* Header */}
                <div className="text-center mb-12 animate-fade-in">
                    <Badge variant="outline" className="mb-4 bg-violet-500/10 text-violet-300 border-violet-500/30 text-xs px-3 py-1">
                        Powered by Ollama · 100% Local
                    </Badge>
                    <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight mb-4 bg-gradient-to-br from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                        Statement<br />
                        <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
                            Analyser
                        </span>
                    </h1>
                    <p className="text-slate-400 text-lg max-w-md mx-auto leading-relaxed">
                        Upload your bank or credit card statement and get instant AI-powered insights &mdash; completely private.
                    </p>
                </div>

                {/* Upload zone */}
                <div className="w-full max-w-xl mb-12 animate-slide-up">
                    <UploadZone onUploadComplete={setStatementData} />
                </div>

                {/* Feature pills */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl w-full">
                    {FEATURES.map(({ icon: Icon, title, desc }) => (
                        <div
                            key={title}
                            className="flex flex-col items-center text-center p-4 rounded-2xl bg-slate-800/40 border border-slate-700/50 hover:border-violet-500/30 hover:bg-slate-800/60 transition-all duration-200 group"
                        >
                            <div className="p-2.5 rounded-xl bg-violet-500/10 group-hover:bg-violet-500/20 transition-colors mb-2">
                                <Icon className="w-5 h-5 text-violet-400" />
                            </div>
                            <p className="text-sm font-semibold text-slate-200">{title}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}
