"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { analyseWorkload, type WorkloadResult } from "../lib/engine/engine";
import { MODELS } from "../lib/engine/models";
import {
  MAX_LINES, STORAGE_KEY, newLine, parseStored,
  type FormLine, type FormState,
} from "../lib/form-state";
import Results from "./Results";
import LeadForm from "./LeadForm";

// The form lives in localStorage, so reloading the page keeps it.
const listeners = new Set<() => void>();
let memory: string | null = null; // fallback if localStorage is blocked

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = () => { memory = null; cb(); };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function readStore(): string | null {
  if (memory !== null) return memory;
  try { return window.localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

function writeStore(state: FormState) {
  memory = JSON.stringify(state);
  try { window.localStorage.setItem(STORAGE_KEY, memory); } catch { /* blocked */ }
  listeners.forEach((l) => l());
}

const pct = (share: number) => Math.round(share * 100);
const toShare = (text: string) =>
  Math.min(100, Math.max(0, Number(text) || 0)) / 100;

const inputClass = (guess: boolean) =>
  `w-full rounded border bg-transparent px-2 py-1.5 ${
    guess ? "border-amber-500" : "border-neutral-500/50"
  }`;

function Field(props: { id: string; label: string; guess: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={props.id} className="text-sm font-medium">
        {props.label}
        {props.guess && (
          <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-xs text-amber-500">
            AI guess
          </span>
        )}
      </label>
      {props.children}
    </div>
  );
}

export default function WorkloadForm() {
  const raw = useSyncExternalStore(subscribe, readStore, () => null);
  const state = useMemo(() => parseStored(raw), [raw]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<WorkloadResult | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const setLines = (lines: FormLine[]) => writeStore({ ...state, lines });

  // Editing a field confirms it, so its "AI guess" badge goes away.
  function setField<K extends keyof FormLine>(i: number, key: K, value: FormLine[K]) {
    setLines(
      state.lines.map((l, idx) =>
        idx === i
          ? { ...l, [key]: value, inferred: l.inferred.filter((f) => f !== key) }
          : l,
      ),
    );
  }

  async function fillFromText() {
    setNotice(null);
    if (!state.description.trim()) {
      setNotice("Describe your workload first, or fill in the form below.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: state.description }),
      });
      const data = (await res.json()) as { ok: boolean; lines?: FormLine[]; error?: string };
      if (data.ok && data.lines) {
        writeStore({ ...state, lines: data.lines });
        setResult(null);
        setShareUrl(null);
        setNotice("Please review the fields marked “AI guess” before calculating.");
      } else {
        setNotice(data.error ?? "The AI helper failed. Please fill in the form below.");
      }
    } catch {
      setNotice("We couldn't reach the AI helper. Please fill in the form below.");
    } finally {
      setBusy(false);
    }
  }

  async function saveReport() {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: state.lines }),
      });
      const data = (await res.json()) as { ok: boolean; id?: string; error?: string };
      if (data.ok && data.id) {
        setShareUrl(`${window.location.origin}/r/${data.id}`);
      } else {
        setNotice(data.error ?? "Could not save the report.");
      }
    } catch {
      setNotice("Could not save the report. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="describe-heading" className="flex flex-col gap-3">
        <h2 id="describe-heading" className="text-xl font-semibold">
          Describe your workload (optional)
        </h2>
        <textarea
          aria-label="Describe your LLM workload in your own words"
          className="min-h-28 w-full rounded border border-neutral-500/50 bg-transparent p-3"
          maxLength={1500}
          placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
          value={state.description}
          onChange={(e) => writeStore({ ...state, description: e.target.value })}
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fillFromText}
            disabled={busy}
            className="rounded bg-emerald-600 px-4 py-2 font-medium text-white disabled:opacity-60"
          >
            {busy ? "Reading…" : "Fill the form from my description"}
          </button>
          <span className="text-sm text-neutral-500">
            Skip this if you prefer to type the numbers yourself.
          </span>
        </div>
        {notice && <p role="status" className="text-sm text-amber-500">{notice}</p>}
      </section>

      <section aria-labelledby="lines-heading" className="flex flex-col gap-4">
        <h2 id="lines-heading" className="text-xl font-semibold">Your workload</h2>
        {state.lines.map((l, i) => {
          const g = (f: string) => l.inferred.includes(f);
          return (
            <fieldset key={l.id} className="grid gap-4 rounded border border-neutral-500/40 p-4 sm:grid-cols-2">
              <legend className="px-2 font-medium">{l.label || `Line ${i + 1}`}</legend>

              <Field id={`${l.id}-label`} label="Name (optional)" guess={false}>
                <input id={`${l.id}-label`} className={inputClass(false)} value={l.label ?? ""}
                  onChange={(e) => setField(i, "label", e.target.value)} />
              </Field>
              <Field id={`${l.id}-model`} label="Current model" guess={g("modelId")}>
                <select id={`${l.id}-model`} className={inputClass(g("modelId"))} value={l.modelId}
                  onChange={(e) => setField(i, "modelId", e.target.value)}>
                  {MODELS.map((m) => (
                    <option key={m.id} value={m.id} className="text-black">{m.name}</option>
                  ))}
                </select>
              </Field>
              <Field id={`${l.id}-req`} label="Requests per month" guess={g("requestsPerMonth")}>
                <input id={`${l.id}-req`} type="number" min={0} className={inputClass(g("requestsPerMonth"))}
                  value={l.requestsPerMonth}
                  onChange={(e) => setField(i, "requestsPerMonth", Number(e.target.value))} />
              </Field>
              <Field id={`${l.id}-task`} label="Task type" guess={g("task")}>
                <select id={`${l.id}-task`} className={inputClass(g("task"))} value={l.task}
                  onChange={(e) => setField(i, "task", e.target.value as FormLine["task"])}>
                  <option value="chat" className="text-black">Chat</option>
                  <option value="classification" className="text-black">Classification / extraction</option>
                  <option value="summarisation" className="text-black">Summarisation</option>
                  <option value="code" className="text-black">Code generation</option>
                  <option value="rag" className="text-black">RAG / Q&amp;A</option>
                  <option value="agentic" className="text-black">Agentic / multi-step</option>
                </select>
              </Field>
              <Field id={`${l.id}-in`} label="Average input tokens" guess={g("avgInputTokens")}>
                <input id={`${l.id}-in`} type="number" min={0} className={inputClass(g("avgInputTokens"))}
                  value={l.avgInputTokens}
                  onChange={(e) => setField(i, "avgInputTokens", Number(e.target.value))} />
              </Field>
              <Field id={`${l.id}-out`} label="Average output tokens" guess={g("avgOutputTokens")}>
                <input id={`${l.id}-out`} type="number" min={0} className={inputClass(g("avgOutputTokens"))}
                  value={l.avgOutputTokens}
                  onChange={(e) => setField(i, "avgOutputTokens", Number(e.target.value))} />
              </Field>
              <Field id={`${l.id}-quality`} label="Quality requirement" guess={g("quality")}>
                <select id={`${l.id}-quality`} className={inputClass(g("quality"))} value={l.quality}
                  onChange={(e) => setField(i, "quality", e.target.value as FormLine["quality"])}>
                  <option value="frontier" className="text-black">Must stay frontier</option>
                  <option value="good-enough" className="text-black">Good enough is fine</option>
                  <option value="cheapest" className="text-black">Cheapest that works</option>
                </select>
              </Field>
              <Field id={`${l.id}-cache`} label="Repeated prefix (% of input)" guess={g("cachedPrefixShare")}>
                <input id={`${l.id}-cache`} type="number" min={0} max={100} className={inputClass(g("cachedPrefixShare"))}
                  value={pct(l.cachedPrefixShare)}
                  onChange={(e) => setField(i, "cachedPrefixShare", toShare(e.target.value))} />
              </Field>
              <Field id={`${l.id}-batch`} label="Can wait up to 24h (% of requests)" guess={g("batchableShare")}>
                <input id={`${l.id}-batch`} type="number" min={0} max={100} className={inputClass(g("batchableShare"))}
                  value={pct(l.batchableShare)}
                  onChange={(e) => setField(i, "batchableShare", toShare(e.target.value))} />
              </Field>

              {state.lines.length > 1 && (
                <button type="button" className="self-end justify-self-start text-sm text-red-500 underline"
                  onClick={() => setLines(state.lines.filter((_, idx) => idx !== i))}>
                  Remove this line
                </button>
              )}
            </fieldset>
          );
        })}

        <div className="flex flex-wrap gap-3">
          {state.lines.length < MAX_LINES && (
            <button type="button" className="rounded border border-neutral-500/50 px-4 py-2"
              onClick={() => setLines([...state.lines, newLine(Date.now())])}>
              + Add another workload line
            </button>
          )}
          <button type="button" className="rounded bg-emerald-600 px-5 py-2 font-medium text-white"
            onClick={() => { setResult(analyseWorkload(state.lines)); setShareUrl(null); }}>
            Calculate my savings
          </button>
        </div>
      </section>

      {result && <Results result={result} lines={state.lines} />}
            {result && <LeadForm lines={state.lines} lowSavings={result.monthlySaving < 50} />}
      {result && (
        <div className="flex flex-col gap-2">
          <button type="button" onClick={saveReport} disabled={saving}
            className="self-start rounded border border-emerald-600 px-4 py-2 font-medium disabled:opacity-60">
            {saving ? "Saving…" : "Save this report and get a share link"}
          </button>
          <p className="text-xs text-neutral-500">
            Anyone with the link can see your models, volumes and line names (no email).
          </p>
          {shareUrl && (
            <p role="status" className="break-all text-sm">
              Your link: <a className="underline" href={shareUrl}>{shareUrl}</a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}