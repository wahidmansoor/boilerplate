"use client";

import { useMutation } from "@tanstack/react-query";
import { postJSON } from "@/lib/api";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CopySummary from "@/components/common/CopySummary";
import NoteBlock from "@/components/common/NoteBlock";
import EcogWizard from "@/components/palliative/EcogWizard";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ECOG: Record<
  string,
  { title: string; definition: string; hint: string }
> = {
  "0": {
    title: "ECOG 0 — Fully active",
    definition:
      "Fully active; able to carry on all pre-disease activities without restriction.",
    hint: "Works, exercises, normal daily activities.",
  },
  "1": {
    title: "ECOG 1 — Restricted in strenuous activity",
    definition:
      "Restricted in physically strenuous activity but ambulatory and able to carry out light work.",
    hint: "Light house work, office work OK.",
  },
  "2": {
    title: "ECOG 2 — Ambulatory, unable to work",
    definition:
      "Ambulatory and capable of all selfcare but unable to carry out any work activities; up and about >50% of waking hours.",
    hint: "Independent self-care; not working.",
  },
  "3": {
    title: "ECOG 3 — Limited self-care",
    definition:
      "Capable of only limited selfcare; confined to bed or chair >50% of waking hours.",
    hint: "Mostly bed/chair; needs help.",
  },
  "4": {
    title: "ECOG 4 — Completely disabled",
    definition:
      "Completely disabled; cannot carry on any selfcare; totally confined to bed or chair.",
    hint: "Bedbound.",
  },
  "5": {
    title: "ECOG 5 — Deceased",
    definition: "—",
    hint: "Certification context only.",
  },
};
function ApiEcogCard() {
  const [score, setScore] = useState<number>(0);
  const m = useMutation({
    mutationFn: (s: number) =>
      postJSON<{
        score: number;
        label: string;
        description: string;
        advice: string;
      }>("/api/ecog/normalize", { score: s }),
  });

  return (
    <div className="mt-6 rounded-2xl border p-4">
      <div className="mb-2 font-medium">Normalize ECOG via API</div>
      <div className="flex items-center gap-3">
        <select
          className="rounded border bg-background px-3 py-2"
          value={score}
          onChange={(e) => setScore(parseInt(e.target.value))}
        >
          {[0, 1, 2, 3, 4].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          onClick={() => m.mutate(score)}
          className="rounded-md border px-3 py-2 hover:bg-accent"
        >
          Call API
        </button>
      </div>

      {m.isPending && <p className="mt-3 text-sm opacity-70">Calling API…</p>}
      {"error" in m && m.error && (
        <p className="mt-3 text-sm text-red-600">{String(m.error)}</p>
      )}
      {m.data && (
        <div className="mt-3 text-sm leading-6">
          <div className="font-semibold">{m.data.label}</div>
          <div className="opacity-80">{m.data.description}</div>
          <div className="mt-1 italic">{m.data.advice}</div>
        </div>
      )}
    </div>
  );
}

export default function PalliativePage() {
  const [value, setValue] = useState<string>("");

  const current = value ? ECOG[value] : null;
  const summary = current ? `${current.title}. ${current.definition}` : "";

  const noteBody = current
    ? `ECOG Performance Status

Score: ${value} — ${current.title}
Definition: ${current.definition}

Context: Palliative consultation (ECOG scale).
Clinician: ______________________
Date/Time: ${new Date().toLocaleString()}

Note: This tool supports, not replaces, clinical judgment.`
    : "";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Palliative · ECOG Performance Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ecog">Select ECOG</Label>
            <Select onValueChange={setValue} value={value}>
              <SelectTrigger id="ecog" className="w-[280px]">
                <SelectValue placeholder="Choose ECOG 0–5" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">0 — Fully active</SelectItem>
                <SelectItem value="1">1 — Lightly restricted</SelectItem>
                <SelectItem value="2">2 — Selfcare, no work</SelectItem>
                <SelectItem value="3">3 — Limited selfcare</SelectItem>
                <SelectItem value="4">4 — Bed/chair bound</SelectItem>
                <SelectItem value="5">5 — Deceased</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {current ? (
            <div className="space-y-2 rounded-lg border p-4">
              <div className="font-medium">{current.title}</div>
              <p className="text-sm text-muted-foreground">
                {current.definition}
              </p>
              <p className="text-xs text-muted-foreground">
                Hint: {current.hint}
              </p>
              <div className="pt-2">
                <CopySummary text={summary} />
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Pick a status to see the definition and quick hint.
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            ⚕️ For clinical use only. This tool doesn’t replace clinical
            judgment.
          </p>
        </CardContent>
      </Card>

      {/* quick API demo */}
      <ApiEcogCard />

      {/* print-friendly clinical note */}
      {current ? <NoteBlock title="ECOG note" body={noteBody} /> : null}

      {/* quick Q&A wizard */}
      <EcogWizard />
    </div>
  );
}
