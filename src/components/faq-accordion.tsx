"use client";

import { useState } from "react";

export type FaqItem = {
  question: string;
  answer: string;
};

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-night/15 border-y border-night/15">
      {items.map((faq, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `home-faq-panel-${idx}`;
        const buttonId = `home-faq-trigger-${idx}`;

        return (
          <div key={faq.question} className="py-5">
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 text-left font-display text-xl leading-snug text-night transition-colors hover:text-night/80 sm:text-2xl"
            >
              <span>{faq.question}</span>
              <span
                aria-hidden="true"
                className={`grid size-8 shrink-0 place-items-center rounded-full border border-night/20 font-sans text-lg leading-none text-night/75 transition-transform duration-300 ease-out ${
                  isOpen ? "rotate-45 border-night/40 bg-night/5" : ""
                }`}
              >
                +
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="pt-3 pr-10 text-sm leading-relaxed text-night/75 sm:text-base">
                  {faq.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
