"use client";
import Link from "next/link";
import { Stethoscope, Activity, HeartPulse, Syringe, Search } from "lucide-react";
import { env } from "@/lib/env";

const items = [
  { href: "/", label: "Home", icon: Stethoscope, show: true },
  { href: "/palliative", label: "Palliative", icon: HeartPulse, show: env.features.palliative },
  { href: "/inpatient", label: "Inpatient", icon: Activity, show: env.features.inpatient },
  { href: "/cdu", label: "CDU", icon: Syringe, show: env.features.cdu },
  { href: "/screening", label: "Screening", icon: Search, show: env.features.screening },
  { href: "/treatment", label: "Treatment", icon: Syringe, show: env.features.treatment },
];

export default function Sidebar() {
  return (
    <nav className="p-4 space-y-1">
      {items.filter(i => i.show).map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted">
          <Icon className="w-4 h-4" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
