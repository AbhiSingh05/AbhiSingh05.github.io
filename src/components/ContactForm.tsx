import { LoaderCircle, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

const KEY: string | undefined = import.meta.env.VITE_WEB3FORMS_KEY;
/** The form exists only when there is somewhere for messages to go. */
export const formReady = !!KEY;

type Field = "name" | "email" | "message";
const check = (f: Record<Field, string>) => {
  const e: Partial<Record<Field, string>> = {};
  if (!f.name.trim()) e.name = "Please add your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.message.trim().length < 10) e.message = "Please write at least 10 characters.";
  return e;
};

export function ContactForm() {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({}), [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget, data = new FormData(form), values = Object.fromEntries((["name", "email", "message"] as const).map((k) => [k, String(data.get(k) ?? "")])) as Record<Field, string>, found = check(values); setErrors(found);
    const first = Object.keys(found)[0]; if (first) { form.querySelector<HTMLElement>(`[name=${first}]`)?.focus(); return; }
    setState("sending");
    try {
      const answer = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ access_key: KEY, subject: `Portfolio message from ${values.name}`, botcheck: data.get("botcheck") ? "true" : "", ...values }) });
      // Success is shown only when the service says the message was accepted.
      if (!answer.ok || !(await answer.json()).success) throw new Error("refused");
      form.reset(); setState("sent");
    } catch { setState("failed"); }
  }
  const field = (name: Field, label: string, props: { type?: string; autoComplete?: string } = {}) => {
    const shared = { id: `f-${name}`, name, required: true, className: "field mt-1.5", "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `e-${name}` : undefined };
    return <div><label htmlFor={`f-${name}`} className="font-medium">{label}</label>{name === "message" ? <textarea rows={5} maxLength={3000} {...shared} /> : <input maxLength={200} {...shared} {...props} />}{errors[name] && <p id={`e-${name}`} className="mt-1 text-sm text-warn">{errors[name]}</p>}</div>;
  };
  return (
    <form onSubmit={submit} noValidate className="glass grid gap-4 p-5 sm:p-7">
      {field("name", "Name", { autoComplete: "name" })}{field("email", "Email", { type: "email", autoComplete: "email" })}{field("message", "Message")}
      <input type="checkbox" name="botcheck" className="!hidden" tabIndex={-1} aria-hidden="true" />
      <button type="submit" className="btn btn-main justify-self-start" disabled={state === "sending"}>{state === "sending" ? <LoaderCircle size={18} className="animate-spin" /> : <Send size={17} />}{state === "sending" ? "Sending" : "Send message"}</button>
      <p role="status" className={state === "failed" ? "text-warn" : "text-cyan"}>{state === "sent" && "Your message was sent. Thank you!"}{state === "failed" && "The message could not be sent. Please try again, or use one of the links."}</p>
    </form>
  );
}
