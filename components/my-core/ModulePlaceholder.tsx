"use client";

import { Construction } from "lucide-react";

interface ModulePlaceholderProps {
  title: string;
  description: string;
}

export function ModulePlaceholder({ title, description }: ModulePlaceholderProps) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="w-full max-w-md px-6 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800">
          <Construction className="h-8 w-8 text-zinc-500" />
        </div>
        <h1 className="text-xl font-semibold text-zinc-100">{title}</h1>
        <p className="mt-3 text-sm text-zinc-500">{description}</p>
        <p className="mt-6 text-xs text-zinc-700">Coming in Phase 2</p>
      </div>
    </div>
  );
}