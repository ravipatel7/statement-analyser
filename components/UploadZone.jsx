'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, FileSpreadsheet, X, CheckCircle, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const ACCEPTED_TYPES = {
    'application/pdf': ['.pdf'],
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    'application/vnd.ms-excel': ['.xls'],
    'text/csv': ['.csv'],
};

export default function UploadZone({ onUploadComplete }) {
    const [file, setFile] = useState(null);
    const [status, setStatus] = useState('idle'); // idle | uploading | password | analysing | done | error
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(0);
    const [password, setPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const onDrop = useCallback(async (acceptedFiles, fileRejections) => {
        if (fileRejections.length > 0) {
            setError('Invalid file type. Please upload a PDF, XLS, XLSX, or CSV file.');
            return;
        }
        if (acceptedFiles.length === 0) return;
        const selectedFile = acceptedFiles[0];
        setFile(selectedFile);
        setError('');
        setPassword('');
        setPasswordError('');
        await processFile(selectedFile, '');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const processFile = async (selectedFile, pwd) => {
        try {
            setStatus('uploading');
            setProgress(20);

            const formData = new FormData();
            formData.append('file', selectedFile);
            if (pwd) formData.append('password', pwd);

            const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
            const uploadData = await uploadRes.json();

            // PDF is password-protected — show password prompt
            if (uploadRes.status === 422 && uploadData.passwordRequired) {
                setStatus('password');
                setProgress(0);
                if (pwd) setPasswordError('Incorrect password. Please try again.');
                return;
            }

            if (!uploadRes.ok) throw new Error(uploadData.error || 'Upload failed');

            setProgress(50);
            setStatus('analysing');

            const analyseRes = await fetch('/api/analyse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    transactions: uploadData.transactions,
                    rawText: uploadData.rawText,
                }),
            });
            const analyseData = await analyseRes.json();

            if (!analyseRes.ok) throw new Error(analyseData.error || 'Analysis failed');

            setProgress(100);
            setStatus('done');

            onUploadComplete({
                filename: uploadData.filename,
                transactions: uploadData.transactions,
                rawText: uploadData.rawText,
                analysis: analyseData.analysis,
            });
        } catch (err) {
            setStatus('error');
            setError(err.message);
            setProgress(0);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (!password.trim()) return;
        setPasswordError('');
        await processFile(file, password);
    };

    const reset = () => {
        setFile(null);
        setStatus('idle');
        setError('');
        setProgress(0);
        setPassword('');
        setPasswordError('');
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: ACCEPTED_TYPES,
        maxFiles: 1,
        maxSize: 20 * 1024 * 1024,
        disabled: status === 'uploading' || status === 'analysing' || status === 'password',
    });

    const isPdf = file?.name?.toLowerCase().endsWith('.pdf');
    const FileIcon = isPdf ? FileText : FileSpreadsheet;

    // --- Password prompt overlay ---
    if (status === 'password') {
        return (
            <div className="w-full max-w-xl mx-auto">
                <div className="border-2 border-amber-500/50 bg-amber-500/5 rounded-2xl p-8 text-center space-y-4">
                    <div className="flex justify-center">
                        <div className="p-4 rounded-2xl bg-amber-500/10">
                            <Lock className="w-10 h-10 text-amber-400" />
                        </div>
                    </div>
                    <div>
                        <p className="text-lg font-semibold text-white">Password Protected PDF</p>
                        <p className="text-sm text-slate-400 mt-1">
                            <span className="text-slate-300 font-medium">{file?.name}</span> is encrypted.
                            Enter the PDF password to continue.
                        </p>
                    </div>

                    <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-3">
                        <Input
                            type="password"
                            autoFocus
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="Enter PDF password…"
                            className="bg-slate-900/50 border-amber-500/40 text-slate-200 placeholder:text-slate-500 focus:border-amber-400 text-center text-sm"
                        />
                        {passwordError && (
                            <p className="text-xs text-red-400">{passwordError}</p>
                        )}
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={reset}
                                className="flex-1 text-slate-400 hover:text-slate-200 border border-slate-700"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={!password.trim()}
                                className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-semibold"
                            >
                                Unlock & Analyse
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-xl mx-auto space-y-4">
            <div
                {...getRootProps()}
                className={cn(
                    'relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 cursor-pointer group',
                    isDragActive
                        ? 'border-violet-500 bg-violet-500/10 scale-[1.02]'
                        : 'border-slate-600 hover:border-violet-500/60 hover:bg-slate-800/50',
                    (status === 'uploading' || status === 'analysing') && 'cursor-not-allowed opacity-70',
                    status === 'done' && 'border-emerald-500 bg-emerald-500/5',
                    status === 'error' && 'border-red-500 bg-red-500/5'
                )}
            >
                <input {...getInputProps()} />

                <div className="flex flex-col items-center gap-4">
                    {status === 'idle' && (
                        <>
                            <div className="p-4 rounded-2xl bg-violet-500/10 group-hover:bg-violet-500/20 transition-colors">
                                <UploadCloud className="w-10 h-10 text-violet-400" />
                            </div>
                            <div>
                                <p className="text-lg font-semibold text-white">
                                    {isDragActive ? 'Drop your statement here' : 'Upload your statement'}
                                </p>
                                <p className="text-sm text-slate-400 mt-1">
                                    Drag & drop or click to browse — PDF, XLS, XLSX, CSV (max 20MB)
                                </p>
                            </div>
                        </>
                    )}

                    {file && (status === 'uploading' || status === 'analysing' || status === 'done') && (
                        <>
                            <div className={cn(
                                'p-4 rounded-2xl transition-colors',
                                status === 'done' ? 'bg-emerald-500/10' : 'bg-violet-500/10'
                            )}>
                                {status === 'done' ? (
                                    <CheckCircle className="w-10 h-10 text-emerald-400" />
                                ) : (
                                    <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
                                )}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-white">{file.name}</p>
                                <p className="text-xs text-slate-400 mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                                {status === 'uploading' && <p className="text-xs text-violet-400 mt-1 animate-pulse">Parsing statement…</p>}
                                {status === 'analysing' && <p className="text-xs text-violet-400 mt-1 animate-pulse">Analysing with AI…</p>}
                                {status === 'done' && <p className="text-xs text-emerald-400 mt-1">Analysis complete!</p>}
                            </div>
                        </>
                    )}

                    {status === 'error' && (
                        <div className="p-4 rounded-2xl bg-red-500/10">
                            <FileIcon className="w-10 h-10 text-red-400" />
                        </div>
                    )}
                </div>
            </div>

            {(status === 'uploading' || status === 'analysing') && (
                <Progress
                    value={progress}
                    className="h-1.5 bg-slate-700 [&>div]:bg-violet-500 [&>div]:transition-all [&>div]:duration-700"
                />
            )}

            {status === 'error' && (
                <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                    <X className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                    <div className="flex-1">
                        <p className="text-sm text-red-300">{error}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={reset} className="text-red-400 hover:text-red-300">
                        Try again
                    </Button>
                </div>
            )}

            {status === 'done' && (
                <div className="flex justify-center">
                    <Button variant="ghost" size="sm" onClick={reset} className="text-slate-400 hover:text-slate-300 text-xs">
                        Upload a different file
                    </Button>
                </div>
            )}
        </div>
    );
}
