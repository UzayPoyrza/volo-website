"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { markApiProposalDirty } from "@/components/api-proposal-form";

export interface FallbackTargetFields {
  id: string | null;
  providerName: string;
  baseUrl: string;
  path: string;
  timeout: number;
  cacheTtl: number;
}

interface ApiFallbackFieldsProps {
  targets: FallbackTargetFields[];
  defaultTimeout: number;
  defaultCacheTtl: number;
}

const fieldClass = "mt-2 min-h-12 w-full border border-border-custom bg-panel/60 px-4 py-3 text-[14px] leading-6 text-foreground outline-none transition-[border-color,box-shadow,background-color] placeholder:text-text-dim hover:border-text-dim focus:border-accent-cyan/70 focus:bg-panel focus:ring-3 focus:ring-accent-cyan/10";
const labelClass = "block text-[11px] font-medium uppercase tracking-[0.08em] text-text-secondary";

export function ApiFallbackFields({ targets: initialTargets, defaultTimeout, defaultCacheTtl }: ApiFallbackFieldsProps) {
  const [targets, setTargets] = useState(() => initialTargets.map((target, index) => ({ ...target, localId: target.id ?? `new-${index}` })));
  const addTarget = () => {
    markApiProposalDirty();
    setTargets((current) => [...current, {
    id: null,
    localId: `new-${Date.now()}-${current.length}`,
    providerName: "",
    baseUrl: "",
    path: "",
    timeout: defaultTimeout,
    cacheTtl: defaultCacheTtl,
    }]);
  };
  const moveTarget = (index: number, direction: -1 | 1) => {
    markApiProposalDirty();
    setTargets((current) => {
      const destination = index + direction;
      if (destination < 0 || destination >= current.length) return current;
      const next = [...current];
      [next[index], next[destination]] = [next[destination], next[index]];
      return next;
    });
  };

  return (
    <section className="mt-11">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-custom/40 pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-text-dim">Ordered fallbacks</span>
          <p className="mt-2 text-[11px] leading-5 text-text-dim">Tried from top to bottom only after the primary target fails validation.</p>
        </div>
        <button type="button" disabled={targets.length >= 10} onClick={addTarget} className="inline-flex min-h-11 items-center gap-2 border border-border-custom px-3 text-[11px] text-text-secondary hover:border-accent-cyan/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"><Plus size={13} /> Add fallback</button>
      </div>

      {targets.length ? <div className="mt-6 space-y-6">
        {targets.map((target, index) => (
          <fieldset key={target.localId} className="border border-border-custom/60 bg-panel/25 p-4 sm:p-5">
            <input type="hidden" name="fallback_id" value={target.id ?? ""} />
            <div className="mb-5 flex items-center justify-between gap-4">
              <legend className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent-cyan">Fallback #{index + 1}</legend>
              <div className="flex items-center gap-1">
                <button type="button" aria-label={`Move fallback ${index + 1} up`} disabled={index === 0} onClick={() => moveTarget(index, -1)} className="flex h-11 w-11 items-center justify-center text-text-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"><ArrowUp size={13} /></button>
                <button type="button" aria-label={`Move fallback ${index + 1} down`} disabled={index === targets.length - 1} onClick={() => moveTarget(index, 1)} className="flex h-11 w-11 items-center justify-center text-text-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"><ArrowDown size={13} /></button>
                <button type="button" onClick={() => { markApiProposalDirty(); setTargets((current) => current.filter((item) => item.localId !== target.localId)); }} className="inline-flex min-h-11 items-center gap-2 px-2 text-[11px] text-red-200 hover:text-red-100"><Trash2 size={13} /> Remove</button>
              </div>
            </div>
            <div className="grid gap-6 xl:grid-cols-2">
              <label className={labelClass}>Provider name<input className={fieldClass} name="fallback_provider_name" required maxLength={80} defaultValue={target.providerName} /></label>
              <label className={labelClass}>Provider address<input className={fieldClass} name="fallback_upstream_base_url" required type="url" pattern="https://.*" defaultValue={target.baseUrl} /></label>
              <label className={`${labelClass} xl:col-span-2`}>Endpoint path<input className={`${fieldClass} font-mono text-[12px]`} name="fallback_upstream_path" required defaultValue={target.path} /></label>
              <label className={labelClass}>Timeout in milliseconds<input className={fieldClass} name="fallback_timeout_ms" required type="number" min={1000} max={15000} step={500} defaultValue={target.timeout} /></label>
              <label className={labelClass}>Cache duration in seconds<input className={fieldClass} name="fallback_cache_ttl_seconds" required type="number" min={0} max={86400} defaultValue={target.cacheTtl} /></label>
            </div>
          </fieldset>
        ))}
      </div> : <p className="mt-4 text-[11px] leading-5 text-text-dim">No fallback is configured. The app will show its normal unavailable state if the primary fails.</p>}
    </section>
  );
}
