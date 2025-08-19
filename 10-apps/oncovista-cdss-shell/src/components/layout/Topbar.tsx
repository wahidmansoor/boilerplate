"use client";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import BackendHealth from "@/components/common/BackendHealth";

export default function Topbar() {
  const { theme, setTheme } = useTheme();
  const toggle = () => setTheme(theme === "dark" ? "light" : "dark");
  return (
    <header className="border-b px-4 py-2 flex items-center justify-between">
      <div className="font-semibold">OncoVista CDSS</div>
      <div className="flex items-center gap-2">
        <BackendHealth />
        <Button variant="ghost" onClick={toggle} aria-label="Toggle theme">
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </div>
    </header>
  );
}
