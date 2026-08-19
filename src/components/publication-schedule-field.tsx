"use client";

import { CalendarDays, Clock3, X } from "lucide-react";
import { useId, useMemo, useState } from "react";

interface PublicationScheduleFieldProps {
  initialValue?: string | null;
}

function initialParts(value?: string | null) {
  if (!value) return { date: "", time: "" };
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime())) return { date: "", time: "" };
  const utc = parsed.toISOString();
  return { date: utc.slice(0, 10), time: utc.slice(11, 16) };
}

function readableUtc(date: string, time: string) {
  if (!date || !time) return null;
  const parsed = new Date(`${date}T${time}:00Z`);
  if (!Number.isFinite(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(parsed);
}

const inputClass = "min-h-12 w-full border border-border-custom bg-panel/60 py-3 pl-11 pr-3 text-[14px] font-normal tracking-normal text-foreground outline-none transition-[border-color,box-shadow,background-color] hover:border-text-dim focus:border-accent-cyan/70 focus:bg-panel focus:ring-3 focus:ring-accent-cyan/10";

export function PublicationScheduleField({ initialValue }: PublicationScheduleFieldProps) {
  const initial = useMemo(() => initialParts(initialValue), [initialValue]);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const dateId = useId();
  const timeId = useId();
  const helpId = useId();
  const completeValue = date && time ? `${date}T${time}` : "";
  const readable = readableUtc(date, time);
  const isPartial = Boolean(date || time) && !completeValue;

  return (
    <fieldset>
      <legend className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-secondary">
        Planned publication <span className="ml-1 normal-case tracking-normal text-text-dim">Optional</span>
      </legend>
      <input type="hidden" name="scheduled_at" value={completeValue} />

      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <label htmlFor={dateId} className="block">
          <span className="mb-2 block text-[12px] font-medium text-text-secondary">Date in UTC</span>
          <span className="relative block">
            <CalendarDays size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-dim" aria-hidden="true" />
            <input
              id={dateId}
              type="date"
              value={date}
              required={Boolean(time)}
              aria-describedby={helpId}
              onChange={(event) => setDate(event.target.value)}
              className={inputClass}
            />
          </span>
        </label>

        <label htmlFor={timeId} className="block">
          <span className="mb-2 block text-[12px] font-medium text-text-secondary">Time in UTC</span>
          <span className="relative block">
            <Clock3 size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-dim" aria-hidden="true" />
            <input
              id={timeId}
              type="time"
              step={60}
              value={time}
              required={Boolean(date)}
              aria-describedby={helpId}
              onChange={(event) => setTime(event.target.value)}
              className={inputClass}
            />
          </span>
        </label>
      </div>

      <div className="mt-3 flex min-h-10 flex-wrap items-center justify-between gap-3">
        <p
          id={helpId}
          aria-live="polite"
          className={`text-[11px] leading-5 ${isPartial ? "text-amber-200" : "text-text-dim"}`}
        >
          {isPartial
            ? "Choose both a date and a time."
            : readable
              ? `Scheduled for ${readable} UTC.`
              : "No date set. It becomes available when you press Publish on the preview screen."}
        </p>
        {date || time ? (
          <button
            type="button"
            onClick={() => {
              setDate("");
              setTime("");
            }}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 px-2 text-[11px] font-medium text-text-secondary transition-colors hover:text-foreground"
          >
            <X size={13} aria-hidden="true" /> Clear schedule
          </button>
        ) : null}
      </div>
    </fieldset>
  );
}
