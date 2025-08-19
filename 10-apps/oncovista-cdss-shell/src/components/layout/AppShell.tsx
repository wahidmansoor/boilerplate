"use client";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-rows-[auto,1fr] lg:grid-cols-[260px,1fr] lg:grid-rows-[1fr]">
      <aside className="hidden lg:block border-r"><Sidebar /></aside>
      <div className="flex flex-col">
        <Topbar />
        <main className="p-4 lg:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
