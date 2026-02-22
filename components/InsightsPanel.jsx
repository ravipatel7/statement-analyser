'use client';

import { Lightbulb, PieChart, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

function formatCurrency(amount, currency = 'INR') {
    const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₹';
    return `${symbol}${Math.abs(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function CategoryBar({ name, amount, percentage, currency }) {
    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300 font-medium truncate max-w-[60%]">{name}</span>
                <span className="text-slate-400 tabular-nums">{formatCurrency(amount, currency)}</span>
            </div>
            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                    className="h-full bg-gradient-to-r from-violet-500 to-purple-400 rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(percentage || 0, 100)}%` }}
                />
            </div>
            <p className="text-[11px] text-slate-500">{(percentage || 0).toFixed(1)}% of total spend</p>
        </div>
    );
}

export default function InsightsPanel({ analysis }) {
    if (!analysis) return null;

    const { summary, insights, topCategories, largestTransactions, currency } = analysis;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Summary + Insights */}
            <Card className="lg:col-span-2 bg-slate-800/60 backdrop-blur-sm border border-slate-700/50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white text-base">
                        <div className="p-1.5 rounded-lg bg-violet-500/10">
                            <Lightbulb className="w-4 h-4 text-violet-400" />
                        </div>
                        AI Insights
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {summary && (
                        <p className="text-slate-300 text-sm leading-relaxed border-l-2 border-violet-500 pl-3">
                            {summary}
                        </p>
                    )}
                    {insights && insights.length > 0 && (
                        <ul className="space-y-2.5">
                            {insights.map((insight, i) => (
                                <li key={i} className="flex items-start gap-2.5">
                                    <div className="w-5 h-5 rounded-full bg-violet-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                        <Zap className="w-3 h-3 text-violet-400" />
                                    </div>
                                    <p className="text-slate-300 text-sm">{insight}</p>
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>

            {/* Top Categories */}
            <div className="space-y-4">
                <Card className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white text-base">
                            <div className="p-1.5 rounded-lg bg-amber-500/10">
                                <PieChart className="w-4 h-4 text-amber-400" />
                            </div>
                            Top Spending
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {topCategories && topCategories.length > 0 ? (
                            topCategories.slice(0, 5).map((cat, i) => (
                                <CategoryBar key={i} {...cat} currency={currency} />
                            ))
                        ) : (
                            <p className="text-slate-500 text-sm">No category data</p>
                        )}
                    </CardContent>
                </Card>

                {/* Largest Transactions */}
                {largestTransactions && largestTransactions.length > 0 && (
                    <Card className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50">
                        <CardHeader>
                            <CardTitle className="text-white text-sm">Largest Transactions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {largestTransactions.map((txn, i) => (
                                <div key={i} className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-slate-300 text-xs font-medium truncate">{txn.description}</p>
                                        <p className="text-slate-500 text-[11px] mt-0.5">{txn.date}</p>
                                    </div>
                                    <Badge variant="outline" className="bg-red-500/10 text-red-300 border-red-500/30 shrink-0 tabular-nums text-xs">
                                        {formatCurrency(txn.amount, currency)}
                                    </Badge>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
