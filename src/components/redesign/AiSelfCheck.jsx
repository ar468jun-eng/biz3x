import React, { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, CircleHelp, Mail, XCircle } from "lucide-react";
import { supabase } from "../../lib/supabase";

export const SELF_CHECK_SERVICE = "AI Visibility Self-Check";

// A real, honest self-check: the owner answers questions about the foundations AI assistants draw on.
// It scores those foundations; it does not claim to measure what any AI actually says.
// On submit it saves a lead to public.enquiries and the public-enquiry-notification function emails the results.
export const selfCheckQuestions = [
  { id: "gbp", weight: 20, q: "Have you claimed your Google Business Profile?", fix: "Claim and verify your Google Business Profile. It's one of the most-cited sources in local AI answers." },
  { id: "nap", weight: 15, q: "Are your name, address, phone and hours the same on Google, Yelp, Facebook and your website?", fix: "Make your name, address, phone and hours match everywhere, so AI tools don't repeat old or conflicting details." },
  { id: "reviews", weight: 15, q: "Have you had new Google reviews in the last 3 months?", fix: "Ask happy customers for Google reviews regularly. Recent reviews help both Google and AI assistants trust your business." },
  { id: "yelp", weight: 10, q: "Have you claimed your Yelp page and kept it up to date?", fix: "Claim your Yelp page and update photos, hours and categories. Yelp appears in many AI answers about local businesses." },
  { id: "site", weight: 10, q: "Does your website say clearly what you sell, where you are and when you're open?", fix: "Add a clear line on your homepage: what you offer, your city or neighborhood, and your opening hours." },
  { id: "faq", weight: 10, q: "Does your website answer common customer questions (parking, delivery, prices, booking)?", fix: "Add a short FAQ page that answers the questions customers ask most. AI assistants often draw on this kind of text." },
  { id: "schema", weight: 10, q: "Does your website have business structured data (schema markup)?", fix: "Add LocalBusiness structured data to your website so search engines and AI tools can read your details reliably." },
  { id: "other", weight: 10, q: "Are you listed on Bing Places and Apple Business Connect?", fix: "Claim your free Bing Places and Apple Business Connect listings. Some AI assistants and map apps draw on them." },
];

const choices = [["yes", "Yes"], ["no", "No"], ["unsure", "Not sure"]];

export default function AiSelfCheck() {
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({ name: "", business: "", email: "", site: "", trap: "" });
  const [state, setState] = useState("idle"); // idle | sending | done
  const [error, setError] = useState("");
  const answered = Object.keys(answers).length;
  const total = selfCheckQuestions.length;

  const result = useMemo(() => {
    const score = selfCheckQuestions.reduce((t, q) => t + (answers[q.id] === "yes" ? q.weight : 0), 0);
    const gaps = selfCheckQuestions.filter((q) => answers[q.id] && answers[q.id] !== "yes").sort((a, b) => b.weight - a.weight);
    const band = score >= 75 ? ["Strong foundations", "#007A7A"] : score >= 40 ? ["Partly ready", "#B45309"] : ["Needs attention", "#B42318"];
    return { score, gaps, band };
  }, [answers]);

  const resultsText = () => {
    const label = { yes: "Yes", no: "No", unsure: "Not sure" };
    const fixes = result.gaps.slice(0, 3).map((q, i) => `${i + 1}. ${q.fix}`);
    return [
      `Score: ${result.score}/100 (${result.band[0]})`,
      contact.site.trim() ? `Website: ${contact.site.trim()}` : "",
      "",
      fixes.length ? "Your top fixes:" : "Your foundations look solid.",
      ...fixes,
      "",
      "Your answers:",
      ...selfCheckQuestions.map((q) => `- ${q.q} ${label[answers[q.id]]}`),
    ].filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
  };

  const set = (k) => (e) => setContact((c) => ({ ...c, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (answered < total) { setError(`Please answer all ${total} questions (${total - answered} left).`); return; }
    if (!contact.name.trim()) { setError("Please enter your name."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact.email.trim())) { setError("Please enter a valid email address so we can send your results."); return; }
    if (contact.trap) { setState("done"); return; } // honeypot
    if (!supabase) { setError("This form is temporarily unavailable. Please email biz3xofficial@gmail.com."); return; }
    setState("sending");
    try {
      const id = crypto.randomUUID();
      const { error: insertError } = await supabase.from("enquiries").insert({
        id,
        contact_name: contact.name.trim().slice(0, 120),
        business_name: contact.business.trim().slice(0, 160) || null,
        email: contact.email.trim().slice(0, 254),
        phone: null,
        interested_services: [SELF_CHECK_SERVICE],
        message: resultsText(),
        request_type: "general",
        source_url: "https://biz3x.pages.dev/services/ai-visibility-geo#self-check",
      });
      if (insertError) throw insertError;
      setState("done");
      void supabase.functions.invoke("public-enquiry-notification", { body: { enquiryId: id } })
        .then(({ error: mailError }) => { if (mailError) console.error("Self-check email failed:", mailError); })
        .catch((mailError) => console.error("Self-check email request failed:", mailError));
    } catch (err) {
      console.error("Self-check submission failed:", err);
      setState("idle");
      setError("We couldn't send your results. Please try again or email biz3xofficial@gmail.com.");
    }
  };

  return (
    <form className="aisc" onSubmit={submit} noValidate>
      <style>{`
.aisc{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(280px,1fr);gap:28px;align-items:start;margin-top:32px}
.aisc-qs{display:flex;flex-direction:column;gap:12px;margin:0;padding:0;list-style:none}
.aisc-q{background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:16px 18px}
.aisc-q fieldset{border:0;margin:0;padding:0;min-width:0}
.aisc-q legend{font-weight:600;color:#0B1D3A;font-size:15px;line-height:1.45;padding:0;margin-bottom:10px}
.aisc-q legend b{color:#007A7A;margin-right:6px}
.aisc-opts{display:flex;flex-wrap:wrap;gap:8px}
.aisc-opts label{position:relative;cursor:pointer}
.aisc-opts input{position:absolute;opacity:0;width:1px;height:1px}
.aisc-opts span{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border:1.5px solid #CBD5E1;border-radius:999px;font-size:14px;font-weight:600;color:#334155;background:#fff}
.aisc-opts input:checked+span{border-color:#0B1D3A;background:#0B1D3A;color:#fff}
.aisc-opts input:focus-visible+span{outline:3px solid #00A3A3;outline-offset:2px}
.aisc-side{position:sticky;top:96px;background:#0B1D3A;color:#fff;border-radius:16px;padding:26px;display:flex;flex-direction:column;gap:14px}
.aisc-side h3{color:#fff;margin:0;font-size:20px}
.aisc-side .muted{color:#CBD5E1;font-size:14px;margin:0}
.aisc-prog{height:8px;border-radius:999px;background:#23406B;overflow:hidden}.aisc-prog i{display:block;height:100%;background:linear-gradient(90deg,#00A3A3,#F5821F);transition:width .3s}
.aisc-field{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#E2E8F0}
.aisc-field input{min-height:44px;border-radius:10px;border:1px solid #23406B;background:#fff;color:#0B1D3A;padding:0 12px;font:inherit;font-size:15px;font-weight:400}
.aisc-field input:focus-visible{outline:3px solid #00A3A3;outline-offset:1px}
.aisc-trap{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.aisc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;cursor:pointer;background:#F5821F;color:#0B1D3A;font-weight:700;font-size:15px;padding:13px 18px;border-radius:12px;min-height:48px}
.aisc-btn:disabled{opacity:.6;cursor:progress}
.aisc-err{background:#FEF3F2;color:#B42318;border-radius:10px;padding:10px 12px;font-size:14px;margin:0}
.aisc-note{font-size:12px;color:#A8B5C8;margin:0}
.aisc-score{display:flex;align-items:baseline;gap:6px}.aisc-score b{font-family:'Space Grotesk',sans-serif;font-size:56px;line-height:1}
.aisc-band{align-self:flex-start;padding:4px 12px;border-radius:999px;background:#fff;font-weight:700;font-size:13px}
.aisc-fixes{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;font-size:14px;color:#E2E8F0}
.aisc-fixes li{display:flex;gap:8px;line-height:1.45}.aisc-fixes svg{flex:none;margin-top:2px;color:#F5821F}
.aisc-sent{display:flex;gap:10px;align-items:flex-start;background:#13284A;border:1px solid #23406B;border-radius:12px;padding:12px 14px;font-size:14px;color:#E2E8F0}.aisc-sent svg{flex:none;color:#5FD4D4;margin-top:2px}
.aisc-cta{color:#5FD4D4;font-weight:600}
@media(max-width:860px){.aisc{grid-template-columns:1fr}.aisc-side{position:static}}
`}</style>
      <ul className="aisc-qs">
        {selfCheckQuestions.map((q, i) => (
          <li className="aisc-q" key={q.id}>
            <fieldset disabled={state === "done"}>
              <legend><b>{i + 1}.</b>{q.q}</legend>
              <div className="aisc-opts">
                {choices.map(([v, label]) => (
                  <label key={v}>
                    <input type="radio" name={`aisc-${q.id}`} value={v} checked={answers[q.id] === v} onChange={() => setAnswers((a) => ({ ...a, [q.id]: v }))} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ul>

      <aside className="aisc-side" aria-live="polite">
        {state !== "done" ? (
          <>
            <h3>Get your score by email</h3>
            <p className="muted">{answered} of {total} questions answered</p>
            <div className="aisc-prog" aria-hidden="true"><i style={{ width: `${(answered / total) * 100}%` }} /></div>
            <label className="aisc-field">Your name *<input autoComplete="name" value={contact.name} onChange={set("name")} required /></label>
            <label className="aisc-field">Business name<input autoComplete="organization" value={contact.business} onChange={set("business")} /></label>
            <label className="aisc-field">Email *<input type="email" autoComplete="email" value={contact.email} onChange={set("email")} required /></label>
            <label className="aisc-field">Website (optional)<input inputMode="url" value={contact.site} onChange={set("site")} placeholder="yourbusiness.com" /></label>
            <label className="aisc-trap" aria-hidden="true">Leave empty<input tabIndex={-1} autoComplete="off" value={contact.trap} onChange={set("trap")} /></label>
            {error && <p className="aisc-err" role="alert">{error}</p>}
            <button type="submit" className="aisc-btn" disabled={state === "sending"}>{state === "sending" ? "Sending…" : <>Get my score <ArrowRight size={18} /></>}</button>
            <p className="aisc-note">We'll email your score and top fixes, and may follow up once about a free snapshot. No spam. This checks the foundations AI tools rely on, based on your answers; it doesn't measure what any AI assistant says about you.</p>
          </>
        ) : (
          <>
            <h3>Your foundations score</h3>
            <div className="aisc-score"><b>{result.score}</b><span>/ 100</span></div>
            <span className="aisc-band" style={{ color: result.band[1] }}>{result.band[0]}</span>
            {result.gaps.length > 0 ? (
              <ul className="aisc-fixes">
                {result.gaps.slice(0, 3).map((q) => <li key={q.id}>{answers[q.id] === "unsure" ? <CircleHelp size={16} /> : <XCircle size={16} />}<span>{q.fix}</span></li>)}
              </ul>
            ) : <p className="aisc-fixes" style={{ display: "flex", gap: 8 }}><CheckCircle2 size={16} /> Your foundations look solid.</p>}
            <div className="aisc-sent"><Mail size={18} /><span>We've sent these results to <b>{contact.email.trim()}</b>. Check your spam folder if you don't see it in a few minutes.</span></div>
            <a className="aisc-cta" href="#contact">Want to see what AI assistants actually say? Request a free snapshot →</a>
          </>
        )}
      </aside>
    </form>
  );
}
