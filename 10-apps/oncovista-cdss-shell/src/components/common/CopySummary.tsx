"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function CopySummary({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  }

  return (
    <Button size="sm" variant="outline" onClick={onCopy} aria-label="Copy summary">
      {copied ? "Copied ✓" : "Copy summary"}
    </Button>
  );
}
