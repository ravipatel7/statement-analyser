'use client';

import { useState, useMemo } from 'react';
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronUp, ChevronDown, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const PAGE_SIZE = 15;

function formatAmount(amount) {
    return Math.abs(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export default function TransactionTable({ transactions = [] }) {
    const [sortKey, setSortKey] = useState('date');
    const [sortDir, setSortDir] = useState('asc');
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');

    const toggleSort = (key) => {
        if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortKey(key); setSortDir('asc'); }
        setPage(1);
    };

    const filtered = useMemo(() => {
        if (!search.trim()) return transactions;
        const q = search.toLowerCase();
        return transactions.filter(t =>
            (t.description || '').toLowerCase().includes(q) ||
            (t.date || '').toLowerCase().includes(q)
        );
    }, [transactions, search]);

    const sorted = useMemo(() => {
        return [...filtered].sort((a, b) => {
            let aVal = a[sortKey] ?? '';
            let bVal = b[sortKey] ?? '';
            if (sortKey === 'amount') { aVal = Number(aVal); bVal = Number(bVal); }
            if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filtered, sortKey, sortDir]);

    const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
    const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const SortIcon = ({ col }) => {
        if (sortKey !== col) return <ChevronUp className="w-3 h-3 opacity-20" />;
        return sortDir === 'asc'
            ? <ChevronUp className="w-3 h-3 text-violet-400" />
            : <ChevronDown className="w-3 h-3 text-violet-400" />;
    };

    const HeaderCell = ({ col, label, className = '' }) => (
        <TableHead
            className={`cursor-pointer select-none hover:text-white transition-colors ${className}`}
            onClick={() => toggleSort(col)}
        >
            <span className="flex items-center gap-1">
                {label} <SortIcon col={col} />
            </span>
        </TableHead>
    );

    return (
        <Card className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50">
            <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
                <CardTitle className="text-white text-base">
                    Transactions
                    <Badge variant="outline" className="ml-2 bg-violet-500/10 text-violet-300 border-violet-500/30 text-xs">
                        {filtered.length}
                    </Badge>
                </CardTitle>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input
                        value={search}
                        onChange={e => { setSearch(e.target.value); setPage(1); }}
                        placeholder="Search transactions…"
                        className="pl-9 bg-slate-900/50 border-slate-600 text-slate-200 placeholder:text-slate-500 focus:border-violet-500 w-60 text-sm"
                    />
                </div>
            </CardHeader>

            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-slate-700 hover:bg-transparent">
                                <HeaderCell col="date" label="Date" />
                                <HeaderCell col="description" label="Description" className="w-full" />
                                <HeaderCell col="type" label="Type" />
                                <HeaderCell col="amount" label="Amount" className="text-right" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginated.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-slate-500 py-10">
                                        No transactions found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginated.map((txn, i) => {
                                    const isDebit = txn.type === 'debit' || txn.amount < 0;
                                    return (
                                        <TableRow
                                            key={i}
                                            className="border-slate-700/50 hover:bg-slate-700/30 transition-colors"
                                        >
                                            <TableCell className="text-slate-400 text-xs whitespace-nowrap font-mono">
                                                {txn.date || '—'}
                                            </TableCell>
                                            <TableCell className="text-slate-200 text-sm max-w-xs truncate">
                                                {txn.description || '—'}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={isDebit
                                                        ? 'bg-red-500/10 text-red-300 border-red-500/30 text-xs'
                                                        : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 text-xs'
                                                    }
                                                >
                                                    {isDebit ? 'Debit' : 'Credit'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className={`text-right font-semibold tabular-nums ${isDebit ? 'text-red-400' : 'text-emerald-400'}`}>
                                                {isDebit ? '-' : '+'}₹{formatAmount(txn.amount)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>

                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700/50">
                        <p className="text-xs text-slate-500">
                            Page {page} of {totalPages} &mdash; {filtered.length} transactions
                        </p>
                        <div className="flex gap-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                disabled={page === 1}
                                onClick={() => setPage(p => p - 1)}
                                className="h-7 px-2 text-slate-400 hover:text-white disabled:opacity-30"
                            >
                                ← Prev
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                disabled={page === totalPages}
                                onClick={() => setPage(p => p + 1)}
                                className="h-7 px-2 text-slate-400 hover:text-white disabled:opacity-30"
                            >
                                Next →
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
