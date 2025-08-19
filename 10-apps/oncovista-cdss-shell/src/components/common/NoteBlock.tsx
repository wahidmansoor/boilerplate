"use client";

import { Button } from "@/components/ui/button";

export default function NoteBlock({
  title = "Clinical note",
  body,
}: {
  title?: string;
  body: string;
}) {
  async function onCopy() {
    try {
      await navigator.clipboard.writeText(body);
    } catch {}
  }

  function onPrint() {
    const win = window.open("", "_blank");
    if (!win) return;
    const esc = (s: string) => s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
    win.document.write(`
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${esc(title)}</title>
          <style>
            body { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; padding: 24px; }
            pre { white-space: pre-wrap; font-size: 12px; line-height: 1.5; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body><pre>${esc(body)}</pre></body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  }

  return (
    <div className="rounded-lg border p-4 bg-card text-card-foreground">
      <div className="mb-2 text-sm font-medium">{title}</div>
      <pre className="text-xs whitespace-pre-wrap font-mono">{body || "No content yet."}</pre>
      <div className="mt-3 flex gap-2">
        <Button size="sm" variant="outline" onClick={onCopy}>Copy</Button>
        <Button size="sm" variant="outline" onClick={onPrint}>Print</Button>
      </div>
    </div>
  );
}
