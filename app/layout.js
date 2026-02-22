import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "Statement Analyser — AI-Powered Financial Insights",
  description:
    "Upload your bank or credit card statement (PDF or Excel) and get instant AI-powered insights, spending breakdowns, and a chat interface — all running locally.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
