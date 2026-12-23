"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Heart } from "lucide-react";

const contributions = [
  { amount: 49, label: "Buy me a chai" },
  { amount: 99, label: "Buy me a coffee" },
  { amount: 199, label: "Support development" },
  { amount: 499, label: "Sponsor new features" },
] as const;

export function SupportContributions({
  upiId,
  paymentUrl,
}: {
  upiId: string | null;
  paymentUrl: string | null;
}) {
  const [selected, setSelected] = useState<number | "custom">(99);
  const [customAmount, setCustomAmount] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const customValue = Number(customAmount);
  const isValidCustomAmount =
    /^\d+$/.test(customAmount) &&
    Number.isSafeInteger(customValue) &&
    customValue > 0 &&
    customValue <= 1_000_000;
  const amount =
    selected === "custom"
      ? isValidCustomAmount
        ? customValue
        : null
      : selected;

  useEffect(() => {
    const page = panel.current?.closest<HTMLElement>(".support-page");
    page?.style.setProperty("--cup-level", String(Math.min(1, (amount ?? 0) / 499)));
    return () => { page?.style.removeProperty("--cup-level"); };
  }, [amount]);

  const upiHref =
    upiId && amount !== null
      ? `upi://pay?${new URLSearchParams({
          pa: upiId,
          pn: "DocuMind",
          am: String(amount),
          cu: "INR",
          tn: "Voluntary support",
        }).toString()}`
      : null;
  const externalHref =
    paymentUrl && amount !== null
      ? paymentUrl.replace(/\{amount\}/g, String(amount))
      : null;

  return (
    <div className="support-contribution" ref={panel}>
      <fieldset>
        <legend>Choose a contribution amount</legend>
        <div className="support-options">
          {contributions.map(({ amount: optionAmount, label }) => (
            <button
              key={optionAmount}
              type="button"
              className="support-option"
              aria-pressed={selected === optionAmount}
              onClick={() => setSelected(optionAmount)}
            >
              <span>{label}</span>
              <strong>₹{optionAmount}</strong>
            </button>
          ))}
          <button
            type="button"
            className="support-option support-custom-option"
            aria-pressed={selected === "custom"}
            onClick={() => setSelected("custom")}
          >
            <span>Custom amount</span>
            <strong>Choose your own</strong>
          </button>
        </div>
      </fieldset>

      {selected === "custom" && (
        <label className="support-custom-field">
          <span>Amount in rupees</span>
          <span className="support-custom-input">
            <span aria-hidden="true">₹</span>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max="1000000"
              step="1"
              value={customAmount}
              onChange={(event) => setCustomAmount(event.target.value)}
              aria-describedby="support-amount-help"
              aria-invalid={customAmount !== "" && !isValidCustomAmount}
            />
          </span>
          <span id="support-amount-help" className="support-field-hint">
            Enter a whole amount from ₹1 to ₹10,00,000.
          </span>
        </label>
      )}

      {upiHref || externalHref ? (
        <div className="support-payment-actions" aria-live="polite">
          {upiHref && (
            <a
              className="btn support-payment-link"
              href={upiHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Heart aria-hidden="true" />
              Contribute ₹{amount} with UPI
            </a>
          )}
          {externalHref && (
            <a
              className="support-external-link"
              href={externalHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Contribute ₹{amount} via payment link{" "}
              <ArrowUpRight aria-hidden="true" />
            </a>
          )}
        </div>
      ) : upiId || paymentUrl ? (
        <p className="support-payment-note" role="status">
          Enter a valid custom amount to continue.
        </p>
      ) : (
        <p className="support-payment-note">
          Payment options are not configured yet. DocuMind remains free to use,
          and contributions are always optional.
        </p>
      )}
    </div>
  );
}
