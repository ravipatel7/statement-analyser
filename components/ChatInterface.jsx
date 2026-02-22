'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, RotateCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const STARTER_QUESTIONS = [
    'What is my largest expense?',
    'How much did I spend on food?',
    'Which category should I cut back on?',
    'What is my average daily spending?',
    'Are there any unusual transactions?',
];

function Message({ msg }) {
    const isUser = msg.role === 'user';
    return (
        <div className={cn('flex gap-3 items-start', isUser ? 'flex-row-reverse' : 'flex-row')}>
            <div className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                isUser ? 'bg-violet-600' : 'bg-slate-700'
            )}>
                {isUser
                    ? <User className="w-3.5 h-3.5 text-white" />
                    : <Bot className="w-3.5 h-3.5 text-violet-400" />
                }
            </div>
            <div className={cn(
                'max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                isUser
                    ? 'bg-violet-600 text-white rounded-tr-sm'
                    : 'bg-slate-700/80 text-slate-200 rounded-tl-sm'
            )}>
                {msg.content || (
                    <span className="flex items-center gap-1.5 text-slate-400">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Thinking…
                    </span>
                )}
            </div>
        </div>
    );
}

export default function ChatInterface({ statementContext }) {
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: '👋 Hi! I\'ve analysed your statement. Ask me anything about your spending or financial situation!',
        },
    ]);
    const [input, setInput] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (text) => {
        const userText = text ?? input.trim();
        if (!userText || isStreaming) return;

        setInput('');
        const userMsg = { role: 'user', content: userText };
        const historyForApi = messages.slice(1); // skip initial greeting

        setMessages(prev => [...prev, userMsg, { role: 'assistant', content: '' }]);
        setIsStreaming(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userText,
                    statementContext,
                    history: historyForApi,
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Chat failed');
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let accumulated = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                accumulated += decoder.decode(value, { stream: true });
                setMessages(prev => {
                    const updated = [...prev];
                    updated[updated.length - 1] = { role: 'assistant', content: accumulated };
                    return updated;
                });
            }
        } catch (err) {
            setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                    role: 'assistant',
                    content: `⚠️ ${err.message}`,
                };
                return updated;
            });
        } finally {
            setIsStreaming(false);
            inputRef.current?.focus();
        }
    };

    const clearChat = () => {
        setMessages([{
            role: 'assistant',
            content: '👋 Chat cleared! Ask me anything about your statement.',
        }]);
    };

    return (
        <Card className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 flex flex-col h-[600px]">
            <CardHeader className="flex flex-row items-center justify-between shrink-0 border-b border-slate-700/50">
                <CardTitle className="flex items-center gap-2 text-white text-base">
                    <div className="p-1.5 rounded-lg bg-violet-500/10">
                        <Sparkles className="w-4 h-4 text-violet-400" />
                    </div>
                    Financial Assistant
                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-xs ml-1">
                        Ollama
                    </Badge>
                </CardTitle>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearChat}
                    className="text-slate-500 hover:text-slate-300 h-7 px-2"
                >
                    <RotateCcw className="w-3.5 h-3.5" />
                </Button>
            </CardHeader>

            <ScrollArea className="flex-1 px-4 py-3">
                <div className="space-y-4">
                    {messages.map((msg, i) => <Message key={i} msg={msg} />)}
                    <div ref={bottomRef} />
                </div>
            </ScrollArea>

            {/* Starter questions (only when no user messages yet) */}
            {messages.length === 1 && (
                <div className="px-4 py-2 border-t border-slate-700/30">
                    <p className="text-xs text-slate-500 mb-2">Try asking:</p>
                    <div className="flex flex-wrap gap-1.5">
                        {STARTER_QUESTIONS.map((q) => (
                            <button
                                key={q}
                                onClick={() => sendMessage(q)}
                                className="text-xs bg-slate-700/50 hover:bg-violet-500/20 hover:text-violet-300 text-slate-400 border border-slate-600 hover:border-violet-500/40 rounded-full px-3 py-1 transition-all duration-200"
                            >
                                {q}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input bar */}
            <div className="px-4 py-3 border-t border-slate-700/50 shrink-0">
                <form
                    onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                    className="flex gap-2"
                >
                    <Input
                        ref={inputRef}
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder="Ask about your spending…"
                        disabled={isStreaming}
                        className="flex-1 bg-slate-900/50 border-slate-600 text-slate-200 placeholder:text-slate-500 focus:border-violet-500 text-sm"
                    />
                    <Button
                        type="submit"
                        disabled={!input.trim() || isStreaming}
                        className="bg-violet-600 hover:bg-violet-500 text-white shrink-0"
                    >
                        {isStreaming
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : <Send className="w-4 h-4" />
                        }
                    </Button>
                </form>
            </div>
        </Card>
    );
}
