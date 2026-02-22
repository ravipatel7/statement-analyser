import * as PDFJS from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as XLSX from 'xlsx';

// Set up the local worker for pdfjs-dist
PDFJS.GlobalWorkerOptions.workerSrc = 'pdfjs-dist/legacy/build/pdf.worker.mjs';

/**
 * Parse a PDF buffer and extract text.
 * Pass password for password-protected PDFs.
 * Returns { rawText, transactions }
 */
export async function parsePDF(buffer, password) {
  const options = {
    data: new Uint8Array(buffer),
    useWorkerFetch: false,
    isEvalSupported: false,
    useSystemFonts: true,
  };

  if (password) {
    options.password = password;
  }

  try {
    const loadingTask = PDFJS.getDocument(options);
    const doc = await loadingTask.promise;

    let rawText = '';

    // Extract text from each page
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const textContent = await page.getTextContent();

      // Basic heuristic to join text items, separating distant items with newlines
      let pageText = '';
      let lastY = -1;

      for (const item of textContent.items) {
        if (!item.str) continue;

        // If Y changed significantly, add a newline
        const y = Math.round(item.transform[5]);
        if (lastY !== -1 && Math.abs(y - lastY) > 5) {
          pageText += '\n';
        } else if (lastY !== -1) {
          pageText += ' '; // Same line
        }

        pageText += item.str.trim();
        lastY = y;
      }

      rawText += pageText + '\n\n';
    }

    const transactions = extractTransactionsFromText(rawText);
    return { rawText, transactions };

  } catch (err) {
    const msg = err.message || err.name || '';
    if (
      msg.includes('PasswordException') ||
      msg.includes('password') ||
      msg.includes('encrypted') ||
      err.name === 'PasswordException'
    ) {
      const passwordError = new Error('PASSWORD_REQUIRED');
      passwordError.passwordRequired = true;
      throw passwordError;
    }
    throw err;
  }
}

/**
 * Parse an Excel/CSV buffer.
 * Returns { rawText, transactions }
 */
export function parseExcel(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  const transactions = normalizeExcelRows(rows);
  const rawText = JSON.stringify(rows, null, 2);
  return { rawText, transactions };
}

function extractTransactionsFromText(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const transactions = [];

  // Match dates at the start of the line or close to it
  const dateRegex = /^.*?(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|\d{4}[\/-]\d{2}[\/-]\d{2})/;
  // Match amount at the end of a line, keeping optional CR/DR or Cr/Dr
  const amountRegex = /([+-]?\s*[\d,]+\.\d{2})\s*(CR|DR|Cr|Dr)?$/i;

  for (const line of lines) {
    const dateMatch = line.match(dateRegex);
    if (!dateMatch) continue;

    const date = dateMatch[1];

    // Check if the line ends with an amount pattern
    const amountMatch = line.match(amountRegex);
    if (!amountMatch) continue; // If no amount at the end, it's not a standard transaction line

    let amountStr = amountMatch[1].replace(/,/g, '').replace(/\s/g, '');
    let amount = parseFloat(amountStr);
    if (isNaN(amount)) continue;

    // Determine Debit vs Credit based on suffixes or signs
    let isCredit = false;
    const suffix = (amountMatch[2] || '').toUpperCase();

    if (suffix === 'CR') {
      isCredit = true;
    } else if (suffix === 'DR') {
      isCredit = false;
    } else if (amount > 0 && line.includes('CREDIT')) {
      isCredit = true;
    } else if (amount < 0) {
      isCredit = false;
      amount = Math.abs(amount); // Keep amount absolute, type indicates sign
    } else {
      // Default fallback: assume debits are far more common on credit card / bank statements
      // unless we specifically know it's a deposit
      isCredit = false;
    }

    // Extract description (everything between date ends and amount starts)
    const dateEndIdx = dateMatch.index + dateMatch[0].length;
    const amountStartIdx = amountMatch.index;

    if (amountStartIdx <= dateEndIdx) continue;

    let description = line.substring(dateEndIdx, amountStartIdx).trim();
    // Clean up description
    description = description.replace(/\s+/g, ' ').replace(/^[-:|]+/, '').trim();

    // Prevent false positives (e.g. statement balance lines, totals)
    const lowerDesc = description.toLowerCase();
    if (
      description.length < 2 ||
      lowerDesc.includes('total balance') ||
      lowerDesc.includes('opening balance') ||
      lowerDesc.includes('closing balance') ||
      lowerDesc.includes('amount due')
    ) {
      continue;
    }

    transactions.push({
      date,
      description,
      amount: isCredit ? amount : -amount, // normalize amount (negative = debit)
      type: isCredit ? 'credit' : 'debit',
    });
  }

  return transactions;
}

function normalizeExcelRows(rows) {
  return rows.map(row => {
    const keys = Object.keys(row);
    const find = (...names) => {
      for (const name of names) {
        const key = keys.find(k => k.toLowerCase().includes(name.toLowerCase()));
        if (key !== undefined) return row[key];
      }
      return undefined;
    };

    const date = String(find('date', 'txn date', 'value date', 'transaction date') ?? '');
    const description = String(find('description', 'narration', 'particulars', 'details', 'remarks', 'merchant') ?? '');
    const debit = parseFloat(String(find('debit', 'withdrawal', 'dr', 'amount paid') ?? '').replace(/,/g, '')) || 0;
    const credit = parseFloat(String(find('credit', 'deposit', 'cr', 'amount received') ?? '').replace(/,/g, '')) || 0;
    const rawAmount = parseFloat(String(find('amount', 'amt') ?? '').replace(/,/g, ''));

    let amount, type;
    if (!isNaN(rawAmount)) {
      amount = rawAmount;
      type = rawAmount < 0 ? 'debit' : 'credit';
    } else {
      amount = credit > 0 ? credit : -debit;
      type = debit > 0 ? 'debit' : 'credit';
    }

    return { date, description, amount, type };
  }).filter(t => t.date || t.description);
}
