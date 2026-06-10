"use client";

import { motion } from "framer-motion";
import { Copy, CheckCircle } from "lucide-react";
import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

interface JavaCodeBlockProps {
  code: string;
}

export function JavaCodeBlock({ code }: JavaCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group rounded-xl overflow-hidden mb-8 border border-[var(--border)]">
      <div className="absolute top-0 left-0 right-0 h-10 bg-[#0d1117] flex items-center justify-between px-4 border-b border-white/10 z-10">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <span className="text-xs text-gray-400 font-mono">Solution.java</span>
        <button 
          onClick={handleCopy}
          className="text-gray-400 hover:text-white transition-colors"
        >
          {copied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      
      <div className="pt-10 bg-[#0d1117]">
        <SyntaxHighlighter
          language="java"
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: "1rem",
            background: "#0d1117",
            fontSize: "0.9rem",
            fontFamily: "var(--font-mono)",
            lineHeight: "1.6",
          }}
          showLineNumbers={true}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
