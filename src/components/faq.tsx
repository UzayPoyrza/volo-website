"use client";

import { useState } from "react";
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

  return (
    <div className="faq-table">
      {questions.map((item, index) => {
        const open = openIndex === index;
        const id = `faq-answer-${index}`;

        return (
          <div key={item.question} className="faq-row" data-open={open}>
            <h3>
              <button
                id={`faq-question-${index}`}
                className="faq-question"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => setOpenIndex(open ? null : index)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse" && window.matchMedia("(hover: hover)").matches) {
                    setOpenIndex(index);
                  }
                }}
              >
                <span className="faq-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <span>{item.question}</span>
                <Plus className="faq-icon" size={20} aria-hidden="true" />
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
              <div><p>{item.answer}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
