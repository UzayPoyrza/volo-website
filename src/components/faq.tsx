"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Plus } from "lucide-react";

const questions = [
  {
    question: "What works offline?",
    answer: "Calculators, NAT route checks, and bundled reference tables run on your device. Previously cached airport notes are available offline. Fresh METARs, TAFs, NOTAMs, departure information, note syncing, and Volo News need an internet connection.",
  },
  {
    question: "Which tools need Volo Pro?",
    answer: "Ops Suitability, NAT HLA, CTOT, and DGR Assist require an active trial or Volo Pro subscription. The other dashboard tools remain available without Pro. Current subscription options are shown in the app.",
  },
  {
    question: "Which reports can I export?",
    answer: "Export weather and NOTAM reports, NAT route checks, individual airport notes, and departure details. Cold temperature corrections, flight time totals, and the metric reference table also support PDF export. Save the file on your device or share it through the iOS share menu.",
  },
  {
    question: "Can I customize the app?",
    answer: "Browse Flight Ops, Calculators, and References in a grid or list. Reorder tools within each group and adjust text size. Use light mode, dark mode, or your device's appearance setting.",
  },
  {
    question: "Where can I find app updates?",
    answer: "Open Volo News in Settings for Updates and Tips & Tricks. You can also opt in to notifications when another pilot likes one of your airport notes.",
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  /* a question opens under a resting mouse, after a short beat so a pass across the list does not open each one */
  const intent = useRef(0);
  useEffect(() => () => window.clearTimeout(intent.current), []);
  const hover = (index: number) => (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover)").matches) return;
    window.clearTimeout(intent.current);
    intent.current = window.setTimeout(() => setOpenIndex(index), 140);
  };
  const leave = () => window.clearTimeout(intent.current);

  return (
    <div className="rule border-t">
      {questions.map((item, index) => {
        const open = openIndex === index;
        const id = `faq-answer-${index}`;

        return (
          <div key={item.question} className="faq-row rule border-b" data-open={open}>
            <h3>
              <button
                id={`faq-question-${index}`}
                className="fg grid w-full grid-cols-[2.25rem_minmax(0,1fr)_1.25rem] items-center gap-3 py-6 text-left text-[clamp(1.125rem,1.6vw,1.375rem)] font-normal leading-[1.35] tracking-[-0.02em] sm:grid-cols-[3rem_minmax(0,1fr)_1.25rem]"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => {
                  window.clearTimeout(intent.current);
                  setOpenIndex(open ? null : index);
                }}
                onPointerEnter={hover(index)}
                onPointerLeave={leave}
              >
                <span className="faq-num fg3 font-mono text-[12px] tracking-[0.08em]" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="faq-q">{item.question}</span>
                <Plus className="faq-icon fg2" size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </h3>
            <div
              id={id}
              className="faq-answer"
              role="region"
              aria-labelledby={`faq-question-${index}`}
              aria-hidden={!open}
              inert={!open}
            >
              <div>
                <p className="fg2 max-w-[60ch] pb-7 pl-[3.0rem] pr-8 text-[16px] leading-[1.65] sm:pl-[3.75rem]">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
