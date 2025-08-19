"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const ECOG = {
  "0": {
    title: "ECOG 0 — Fully active",
    definition:
      "Fully active; able to carry on all pre-disease activities without restriction.",
  },
  "1": {
    title: "ECOG 1 — Restricted in strenuous activity",
    definition:
      "Restricted in physically strenuous activity but ambulatory and able to carry out light work.",
  },
  "2": {
    title: "ECOG 2 — Ambulatory, unable to work",
    definition:
      "Ambulatory and capable of all selfcare but unable to carry out any work activities; up and about >50% of waking hours.",
  },
  "3": {
    title: "ECOG 3 — Limited self-care",
    definition:
      "Capable of only limited selfcare; confined to bed or chair >50% of waking hours.",
  },
  "4": {
    title: "ECOG 4 — Completely disabled",
    definition:
      "Completely disabled; cannot carry on any selfcare; totally confined to bed or chair.",
  },
} as const;

type YesNo = "yes" | "no" | "";

export default function EcogWizard() {
  const [disabled, setDisabled] = useState<YesNo>("");
  const [bedHalf, setBedHalf] = useState<YesNo>("");
  const [fullyActive, setFullyActive] = useState<YesNo>("");
  const [canWork, setCanWork] = useState<YesNo>("");

  const result = useMemo(() => {
    // Simple decision tree to cover 0–4
    if (disabled === "yes") return "4";
    if (bedHalf === "yes") return "3";
    if (fullyActive === "yes") return "0";
    if (canWork === "yes") return "1";
    // If we got enough answers and none of the above matched, it's 2
    if ([disabled, bedHalf, fullyActive, canWork].some((v) => v !== "")) return "2";
    return "";
  }, [disabled, bedHalf, fullyActive, canWork]) as "" | keyof typeof ECOG;

  return (
    <Card>
      <CardHeader>
        <CardTitle>ECOG quick wizard</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label>Completely disabled (cannot self-care)?</Label>
          <RadioGroup
            value={disabled}
            onValueChange={(v) => setDisabled(v as YesNo)}
            className="flex gap-6"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem id="q1y" value="yes" />
              <Label htmlFor="q1y">Yes</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem id="q1n" value="no" />
              <Label htmlFor="q1n">No</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label>In bed/chair &gt; 50% of waking hours?</Label>
          <RadioGroup
            value={bedHalf}
            onValueChange={(v) => setBedHalf(v as YesNo)}
            className="flex gap-6"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem id="q2y" value="yes" />
              <Label htmlFor="q2y">Yes</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem id="q2n" value="no" />
              <Label htmlFor="q2n">No</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label>Fully active without restriction?</Label>
          <RadioGroup
            value={fullyActive}
            onValueChange={(v) => setFullyActive(v as YesNo)}
            className="flex gap-6"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem id="q3y" value="yes" />
              <Label htmlFor="q3y">Yes</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem id="q3n" value="no" />
              <Label htmlFor="q3n">No</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label>Able to work (even light/office work)?</Label>
          <RadioGroup
            value={canWork}
            onValueChange={(v) => setCanWork(v as YesNo)}
            className="flex gap-6"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem id="q4y" value="yes" />
              <Label htmlFor="q4y">Yes</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem id="q4n" value="no" />
              <Label htmlFor="q4n">No</Label>
            </div>
          </RadioGroup>
        </div>

        {result ? (
          <div className="rounded-lg border p-4">
            <div className="font-medium">{ECOG[result].title}</div>
            <p className="text-sm text-muted-foreground">
              {ECOG[result].definition}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Answer the questions to compute ECOG 0–4.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
