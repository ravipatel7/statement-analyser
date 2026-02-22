import { NextResponse } from 'next/server';
import { parsePDF, parseExcel } from '@/lib/parseFile';

export const runtime = 'nodejs';

export async function POST(request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file');
        const password = formData.get('password') || '';

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        const fileName = file.name.toLowerCase();
        const buffer = Buffer.from(await file.arrayBuffer());

        let result;
        if (fileName.endsWith('.pdf')) {
            result = await parsePDF(buffer, password || undefined);
        } else if (
            fileName.endsWith('.xlsx') ||
            fileName.endsWith('.xls') ||
            fileName.endsWith('.csv')
        ) {
            result = parseExcel(buffer);
        } else {
            return NextResponse.json(
                { error: 'Unsupported file type. Please upload PDF, XLS, XLSX, or CSV.' },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            filename: file.name,
            fileType: fileName.endsWith('.pdf') ? 'pdf' : 'excel',
            transactions: result.transactions,
            rawText: result.rawText,
            transactionCount: result.transactions.length,
        });
    } catch (err) {
        console.error('Upload error:', err);

        // Signal to the UI that a password is needed
        if (err.passwordRequired) {
            return NextResponse.json(
                { error: 'PASSWORD_REQUIRED', passwordRequired: true },
                { status: 422 }
            );
        }

        return NextResponse.json(
            { error: `Failed to parse file: ${err.message}` },
            { status: 500 }
        );
    }
}
