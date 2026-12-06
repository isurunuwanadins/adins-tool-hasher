'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Copy,
  Trash2,
  Upload,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;

export default function TextHasherPage() {
  const [input, setInput] = useState('');
  const [uppercase, setUppercase] = useState(false);
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [fileName, setFileName] = useState<string | null>(null);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {}
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2000);
  };

  useEffect(() => {
    let cancelled = false;
    const compute = async () => {
      if (!input) {
        if (!fileName) setHashes({});
        return;
      }
      setFileName(null);
      const data = new TextEncoder().encode(input);
      const next: Record<string, string> = {};
      for (const algo of ALGOS) {
        const buf = await crypto.subtle.digest(algo, data);
        const hex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        next[algo] = uppercase ? hex.toUpperCase() : hex;
      }
      if (!cancelled) setHashes(next);
    };
    compute();
    return () => {
      cancelled = true;
    };
  }, [input, uppercase, fileName]);

  const handleFileHash = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    const next: Record<string, string> = {};
    for (const algo of ALGOS) {
      const digest = await crypto.subtle.digest(algo, buf);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      next[algo] = uppercase ? hex.toUpperCase() : hex;
    }
    setFileName(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    setHashes(next);
    showToast(`Computed checksums for ${file.name}`);
    e.target.value = '';
  };

  const handleCopy = async (algo: string, val: string) => {
    if (!val) return;
    await navigator.clipboard.writeText(val);
    showToast(`Copied ${algo} hash`);
  };

  return (
    <div className="fixed inset-0 z-[90] w-full h-[100dvh] overflow-hidden flex flex-col bg-[#F3F5F8] dark:bg-[#0B0F17] text-[#0F172A] dark:text-slate-100 transition-colors">
      <header className="h-[52px] shrink-0 bg-white dark:bg-[#111827] border-b border-[#E5E7EB] dark:border-slate-800 px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 hover:bg-[#EFF6FF] dark:hover:bg-slate-700 text-[12px] font-semibold shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Tools</span>
            <span className="sm:hidden">Tools</span>
          </Link>
          <div className="min-w-0">
            <div className="text-[14px] font-bold truncate flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
              Text &amp; File Hasher (Web Crypto)
            </div>
            <div className="text-[11px] text-[#94A3B8] truncate">
              SHA-1 • SHA-256 • SHA-384 • SHA-512 • File Checksums • 100% Offline
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setInput('');
              setFileName(null);
              setHashes({});
            }}
            className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-rose-500 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className={`hidden md:flex flex-col shrink-0 bg-white dark:bg-[#111827] border-r border-[#E5E7EB] dark:border-slate-800 transition-all duration-200 ${railCollapsed ? 'w-[52px]' : 'w-[252px]'}`}>
          <div className="p-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
            {!railCollapsed && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1.5 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" /> Hash Options
              </span>
            )}
            <button type="button" onClick={() => setRailCollapsed((v) => !v)} className="p-1.5 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-slate-800 text-slate-500 ml-auto cursor-pointer">
              {railCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
          {!railCollapsed && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
              <label className="p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-between cursor-pointer font-semibold">
                <span>Uppercase Hex</span>
                <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="accent-[#2563EB]" />
              </label>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">File Checksum</div>
                <input ref={fileRef} type="file" onChange={handleFileHash} className="hidden" />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF6FF] dark:bg-blue-600/15 border border-[#2563EB]/30 text-[#2563EB] dark:text-blue-400 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Hash Local File
                </button>
              </div>
            </div>
          )}
        </aside>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 min-w-0">
          {toastMsg && (
            <div className="fixed top-20 right-6 z-50 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold shadow-xl flex items-center gap-2 border border-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {toastMsg}
            </div>
          )}

          <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {fileName ? `File Checksum: ${fileName}` : 'Text Input (All 4 Hashes Update Live)'}
              </span>
              <span className="text-[11px] font-mono text-slate-400">{new Blob([input]).size} B</span>
            </div>
            <textarea
              rows={5}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder="Type or paste text to generate SHA-1, SHA-256, SHA-384 & SHA-512 hashes..."
              className="w-full p-4 bg-transparent font-mono text-[13px] outline-none resize-none"
            />
          </section>

          <div className="grid grid-cols-1 gap-3">
            {ALGOS.map((algo) => {
              const val = hashes[algo] || '';
              return (
                <div key={algo} className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">{algo}</div>
                    <div className="font-mono text-xs break-all text-slate-700 dark:text-slate-200">
                      {val || <span className="text-slate-400">Waiting for input...</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!val}
                    onClick={() => handleCopy(algo, val)}
                    className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#2563EB]" /> Copy
                  </button>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}

// Copyright (c) 2026 Isuru Sameera (https://adins.lk)
