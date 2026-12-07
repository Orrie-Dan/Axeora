/**
 * Enquiry delivery through Formspree (https://formspree.io/f/<id>), configured with
 * VITE_FORM_ENDPOINT. The form ID is public by design. Without a valid endpoint the
 * forms say so instead of pretending to send.
 */
const ENDPOINT = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/;

export function formEndpoint(value: string | undefined = import.meta.env.VITE_FORM_ENDPOINT): string {
  const url = (value ?? "").trim();
  return ENDPOINT.test(url) ? url : "";
}

export type EnquiryResult = "sent" | "unavailable" | "failed";

/** Sends the form's fields. A filled honeypot (`_gotcha`) is accepted silently without sending. */
export async function sendEnquiry(form: HTMLFormElement, source: string, endpoint = formEndpoint()): Promise<EnquiryResult> {
  if (!endpoint) return "unavailable";
  const data = Object.fromEntries(new FormData(form).entries());
  if (data._gotcha) return "sent";
  const email = String(data.email ?? "").trim();
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...data, source, _replyto: email, _subject: `AxeOra website enquiry (${source})` }),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

export const ENQUIRY_MESSAGES: Record<Exclude<EnquiryResult, "sent">, string> = {
  unavailable: "Online enquiries are not available yet. Please try again later.",
  failed: "Your message could not be sent. Please check your connection and try again.",
};
