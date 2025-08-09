"use client";

import { Copy, CheckCircle2 } from "lucide-react";
import { useState } from "react";

interface CopyButtonProps {
  text: string;
  label: string;
}

export default function CopyButton({ text, label }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <button
      onClick={copyToClipboard}
      className="ml-4 p-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors flex items-center gap-2"
      title="Copy prompt"
    >
      {isCopied ? (
        <>
          <CheckCircle2 className="w-4 h-4 text-green-600" />
          <span className="text-xs text-green-600">Copied!</span>
        </>
      ) : (
        <>
          <Copy className="w-4 h-4" />
          <span className="text-xs">{label}</span>
        </>
      )}
    </button>
  );
}
