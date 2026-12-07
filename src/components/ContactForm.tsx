import { useState, type FormEvent } from "react";
import { trackEvent } from "../analytics";
import { ENQUIRY_MESSAGES, sendEnquiry } from "../enquiry";
import FormLegalNotice from "./FormLegalNotice";

export const interestOptions = [
  { value: "ai", label: "AI infrastructure" },
  { value: "cloud", label: "Sovereign cloud" },
  { value: "cyber", label: "Cybersecurity" },
  { value: "dpi", label: "Digital public infrastructure" },
  { value: "cities", label: "Smart cities" },
  { value: "africa", label: "UAE–Africa programs" },
] as const;

export const interestBySlug: Record<string, string> = {
  "ai-infrastructure": "ai",
  "sovereign-cloud": "cloud",
  cybersecurity: "cyber",
  "digital-public-infrastructure": "dpi",
  "smart-cities": "cities",
};

type Props = {
  idPrefix?: string;
  defaultInterest?: string;
  submitLabel?: string;
};

export default function ContactForm({
  idPrefix = "",
  defaultInterest = "ai",
  submitLabel = "Talk to sales",
}: Props) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const id = (name: string) => `${idPrefix}${name}`;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = idPrefix ? `contact_${idPrefix.replace(/\W+$/, "")}` : "contact";
    setSending(true);
    setError("");
    const result = await sendEnquiry(e.currentTarget, form);
    setSending(false);
    if (result === "sent") {
      trackEvent("generate_lead", { form });
      setSent(true);
    } else {
      setError(ENQUIRY_MESSAGES[result]);
    }
  }

  if (sent) {
    return (
      <div className="form-success">
        <h2>Thank you</h2>
        <p className="lede">
          Our team will follow up using the details you provided.
        </p>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor={id("name")}>Full name *</label>
        <input id={id("name")} name="name" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor={id("email")}>Work email *</label>
        <input id={id("email")} name="email" type="email" autoComplete="email" required />
      </div>
      <div className="field">
        <label htmlFor={id("org")}>Organisation *</label>
        <input id={id("org")} name="org" autoComplete="organization" required />
      </div>
      <div className="field">
        <label htmlFor={id("interest")}>Interest</label>
        <select id={id("interest")} name="interest" defaultValue={defaultInterest}>
          {interestOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={id("message")}>How can we help? *</label>
        <textarea id={id("message")} name="message" required />
      </div>
      <input className="visually-hidden-field" type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <FormLegalNotice />
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn-accent" type="submit" disabled={sending}>
        {sending ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
