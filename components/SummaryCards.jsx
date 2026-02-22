'use client';

import { ArrowDownCircle, ArrowUpCircle, Wallet, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

function formatCurrency(amount, currency = 'INR') {
    const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₹';
    return `${symbol}${Math.abs(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

const cards = [
    {
        key: 'totalDebited',
        label: 'Total Spent',
        icon: ArrowDownCircle,
        color: 'text-red-400',
        bg: 'bg-red-500/10',
        border: 'border-red-500/20',
        badgeClass: 'bg-red-500/20 text-red-300 border-red-500/30',
    },
    {
        key: 'totalCredited',
        label: 'Total Received',
        icon: ArrowUpCircle,
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/20',
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    },
    {
        key: 'netBalance',
        label: 'Net Balance',
        icon: Wallet,
        color: 'text-violet-400',
        bg: 'bg-violet-500/10',
        border: 'border-violet-500/20',
        badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
    },
    {
        key: 'topCategory',
        label: 'Top Category',
        icon: TrendingUp,
        color: 'text-amber-400',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/20',
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        isText: true,
    },
];

export default function SummaryCards({ analysis }) {
    if (!analysis) return null;

    const topCategory = analysis.topCategories?.[0];
    const netIsPositive = analysis.netBalance >= 0;

    const values = {
        totalDebited: formatCurrency(analysis.totalDebited, analysis.currency),
        totalCredited: formatCurrency(analysis.totalCredited, analysis.currency),
        netBalance: `${netIsPositive ? '+' : '-'}${formatCurrency(analysis.netBalance, analysis.currency)}`,
        topCategory: topCategory?.name || 'N/A',
    };

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map(({ key, label, icon: Icon, color, bg, border, badgeClass, isText }) => (
                <Card
                    key={key}
                    className={`bg-slate-800/60 backdrop-blur-sm border ${border} hover:bg-slate-800/80 transition-all duration-200 hover:scale-[1.02]`}
                >
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                            {label}
                        </CardTitle>
                        <div className={`p-1.5 rounded-lg ${bg}`}>
                            <Icon className={`w-4 h-4 ${color}`} />
                        </div>
                    </CardHeader>
                    <CardContent>
                        {isText ? (
                            <Badge variant="outline" className={`text-sm font-semibold ${badgeClass} border`}>
                                {values[key]}
                            </Badge>
                        ) : (
                            <div className={`text-2xl font-bold ${color}`}>{values[key]}</div>
                        )}
                        {!isText && topCategory && key === 'netBalance' && (
                            <p className="text-xs text-slate-500 mt-1">
                                {netIsPositive ? 'More in than out' : 'More out than in'}
                            </p>
                        )}
                        {key === 'topCategory' && topCategory && (
                            <p className="text-xs text-slate-500 mt-2">
                                {formatCurrency(topCategory.amount, analysis.currency)} spent
                            </p>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
