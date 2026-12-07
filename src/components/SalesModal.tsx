import { trackEvent } from "../analytics";
import { ENQUIRY_MESSAGES, sendEnquiry } from "../enquiry";
import { useEffect, useState, type FormEvent } from "react";
import gsap from "gsap";
import FormLegalNotice from "./FormLegalNotice";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function SalesModal({ open, onClose }: Props) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const panel = document.querySelector(".sales-panel");
    const dim = document.querySelector(".sales-dim");
    if (!panel || !dim) return;
    if (open) {
      gsap.to(dim, { opacity: 1, pointerEvents: "auto", duration: 0.3 });
      gsap.to(panel, { x: 0, duration: 0.55, ease: "power3.out" });
    } else {
      gsap.killTweensOf([panel, dim]);
      gsap.set(dim, { opacity: 0, pointerEvents: "none" });
      gsap.set(panel, { x: "100%" });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError("");
    const result = await sendEnquiry(e.currentTarget, "sales_panel");
    setSending(false);
    if (result === "sent") {
      trackEvent("generate_lead", { form: "sales_panel" });
      setSent(true);
    } else {
      setError(ENQUIRY_MESSAGES[result]);
    }
  }

  return (
    <>
      <button className={`sales-dim${open ? " is-open" : ""}`} type="button" aria-label="Close" onClick={onClose} />
      <aside className={`sales-panel${open ? " is-open" : ""}`} aria-hidden={!open}>
        <button className="sales-close" type="button" onClick={onClose} aria-label="Close">
          ×
        </button>
        <p className="kicker">Talk to us</p>
        <h2>See sovereign digital infrastructure, end-to-end.</h2>
        <p>A briefing tailored to your national or enterprise program.</p>
        {sent ? (
          <p className="lede">Thank you. We will follow up using the details you provided.</p>
        ) : (
          <form className="form" onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="s-name">Full name *</label>
              <input id="s-name" name="name" autoComplete="name" required />
            </div>
            <div className="field">
              <label htmlFor="s-email">Work email *</label>
              <input id="s-email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="field">
              <label htmlFor="s-org">Organisation *</label>
              <input id="s-org" name="org" autoComplete="organization" required />
            </div>
            <div className="field">
              <label htmlFor="s-msg">How can we help? *</label>
              <textarea id="s-msg" name="message" required />
            </div>
            <input className="visually-hidden-field" type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <FormLegalNotice />
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="btn btn-accent" type="submit" disabled={sending}>
              {sending ? "Sending…" : "Talk to sales"}
            </button>
          </form>
        )}
      </aside>
    </>
  );
}
