<div align="center">

# 📊 AI Statement Analyser

**A 100% private, locally-run financial statement analyser powered by Next.js and Ollama.**

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat&logo=next.js)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38B2AC?style=flat&logo=tailwind-css)
![Ollama](https://img.shields.io/badge/AI-Ollama-white?style=flat&logo=ollama)
![Privacy](https://img.shields.io/badge/Privacy-100%25_Local-4ade80?style=flat)

Upload your bank or credit card statements (PDF or Excel) and instantly extract transactions, get AI-powered spending insights, and ask follow-up questions in natural language. **Your financial data never leaves your machine.**

</div>

---

## ✨ Features

- **📄 Universal Uploads:** Supports PDF, `.xlsx`, `.xls`, and `.csv` files.
- **🔐 Password-Protected PDFs:** Automatically detects encrypted PDFs and safely unlocks them in-memory.
- **🧠 Local AI Analysis:** Uses [Ollama](https://ollama.com/) to auto-generate a financial summary, spot unusual transactions, and categorize your spending.
- **💬 "Ask AI" Chat Interface:** A built-in chat panel where you can ask questions like *"What was my biggest expense?"* or *"How much did I spend on food?"* — streamed token-by-token.
- **💳 Smart Scraping:** Custom PDF scraping engine that intelligently matches transaction dates, descriptions, and amounts, detecting Debits vs. Credits automatically.
- **🎨 Modern Dark UI:** Built with Tailwind CSS and `shadcn/ui` components for a premium, glassmorphic look.

---

## 🛠️ Tech Stack

**Frontend Framework**
- [Next.js 14](https://nextjs.org/) (App Router, Turbopack)
- [React](https://react.dev/)

**Styling & UI Components**
- [Tailwind CSS v4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) (Card, Table, Badge, Scroll-Area, Progress, etc.)
- [Lucide React](https://lucide.dev/) (Icons)

**Backend & Data Processing**
- [Ollama JS SDK](https://github.com/ollama/ollama-js) (Local LLM Integration)
- [pdfjs-dist](https://github.com/mozilla/pdf.js) (Native PDF parsing and decryption)
- [xlsx](https://sheetjs.com/) (Spreadsheet parsing)
- `react-dropzone` (File drag & drop)

---

## 🚀 How to Run Locally

Because this app prioritizes absolute privacy, it requires a local AI engine to be running on your machine.

### 1. Install & Start Ollama
1. Download and install [Ollama](https://ollama.com/).
2. Open your terminal and start the background service (if the desktop app isn't already running):
   ```bash
   ollama serve
   ```
3. Open a **new** terminal window and pull the default model (`llama3.2` — about 2GB):
   ```bash
   ollama pull llama3.2
   ```

### 2. Start the Application
1. Clone this repository and navigate into the project directory:
   ```bash
   cd statement-analyser
   ```
2. Install the Node dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚙️ Configuration

If you want to use a different Ollama model (e.g., `mistral`, `llama3.1`, or `phi3`), simply edit the `MODEL` constant in `lib/ollama.js` or set an environment variable:

```bash
# .env.local
OLLAMA_MODEL="mistral"
```

---

## 🔒 Privacy Notice

**Zero Telemetry. Zero Cloud.**
Financial statements contain highly sensitive Personal Identifiable Information (PII). This application was explicitly designed with a "Local Forward" architecture. The PDF parsing happens on the Next.js local server, and the AI analysis happens locally via the Ollama binary. **No data is ever sent to OpenAI, Anthropic, or any remote server.**
