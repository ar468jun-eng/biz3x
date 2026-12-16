import React, { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, CircleHelp, XCircle } from "lucide-react";

// A real, honest self-check: the owner answers questions about the foundations AI assistants draw on.
// It scores those foundations; it does not claim to measure what any AI actually says.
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

export default function AiSelfCheck({ onUseResults }) {
  const [answers, setAnswers] = useState({});
  const answered = Object.keys(answers).length;
  const done = answered === selfCheckQuestions.length;

  const result = useMemo(() => {
    const score = selfCheckQuestions.reduce((t, q) => t + (answers[q.id] === "yes" ? q.weight : 0), 0);
    const gaps = selfCheckQuestions.filter((q) => answers[q.id] && answers[q.id] !== "yes").sort((a, b) => b.weight - a.weight);
    const band = score >= 75 ? ["Strong foundations", "#007A7A"] : score >= 40 ? ["Partly ready", "#B45309"] : ["Needs attention", "#B42318"];
    return { score, gaps, band };
  }, [answers]);

  const send = () => {
    const lines = selfCheckQuestions.map((q) => `- ${q.q} ${({ yes: "Yes", no: "No", unsure: "Not sure" })[answers[q.id]] || "Not answered"}`);
    onUseResults?.(`AI visibility self-check score: ${result.score}/100 (${result.band[0]})\n${lines.join("\n")}`);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="aisc">
      <style>{`
.aisc{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(280px,1fr);gap:28px;align-items:start;margin-top:32px}
.aisc-qs{display:flex;flex-direction:column;gap:12px;margin:0;padding:0;list-style:none}
.aisc-q{background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:16px 18px}
.aisc-q fieldset{border:0;margin:0;padding:0}
.aisc-q legend{font-weight:600;color:#0B1D3A;font-size:15px;line-height:1.45;padding:0;margin-bottom:10px}
.aisc-opts{display:flex;flex-wrap:wrap;gap:8px}
.aisc-opts label{position:relative;cursor:pointer}
.aisc-opts input{position:absolute;opacity:0;width:1px;height:1px}
.aisc-opts span{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border:1.5px solid #CBD5E1;border-radius:999px;font-size:14px;font-weight:600;color:#334155;background:#fff}
.aisc-opts input:checked+span{border-color:#0B1D3A;background:#0B1D3A;color:#fff}
.aisc-opts input:focus-visible+span{outline:3px solid #00A3A3;outline-offset:2px}
.aisc-res{position:sticky;top:96px;background:#0B1D3A;color:#fff;border-radius:16px;padding:26px}
.aisc-res h3{color:#fff;margin:0 0 6px;font-size:20px}
.aisc-res .muted{color:#CBD5E1;font-size:14px;margin:0}
.aisc-score{display:flex;align-items:baseline;gap:6px;margin:16px 0 4px}
.aisc-score b{font-family:'Space Grotesk',sans-serif;font-size:56px;line-height:1}
.aisc-band{display:inline-block;margin:4px 0 14px;padding:4px 12px;border-radius:999px;background:#fff;font-weight:700;font-size:13px}
.aisc-meter{height:8px;border-radius:999px;background:#23406B;overflow:hidden;margin-bottom:18px}
.aisc-meter i{display:block;height:100%;background:linear-gradient(90deg,#00A3A3,#F5821F);transition:width .3s}
.aisc-fixes{list-style:none;margin:0 0 18px;padding:0;display:flex;flex-direction:column;gap:10px;font-size:14px;color:#E2E8F0}
.aisc-fixes li{display:flex;gap:8px;line-height:1.45}.aisc-fixes svg{flex:none;margin-top:2px;color:#F5821F}
.aisc-btn{display:inline-flex;align-items:center;gap:8px;border:0;cursor:pointer;background:#F5821F;color:#0B1D3A;font-weight:700;font-size:15px;padding:13px 18px;border-radius:12px;min-height:44px}
.aisc-btn:disabled{opacity:.55;cursor:not-allowed}
.aisc-note{font-size:12px;color:#A8B5C8;margin:14px 0 0}
@media(max-width:860px){.aisc{grid-template-columns:1fr}.aisc-res{position:static}}
`}</style>
      <ol className="aisc-qs">
        {selfCheckQuestions.map((q, i) => (
          <li className="aisc-q" key={q.id}>
            <fieldset>
              <legend>{i + 1}. {q.q}</legend>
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
      </ol>
      <aside className="aisc-res" aria-live="polite">
        <h3>Your foundations score</h3>
        <p className="muted">{done ? "Here's where to start." : `${answered} of ${selfCheckQuestions.length} answered`}</p>
        <div className="aisc-score"><b>{result.score}</b><span>/ 100</span></div>
        {answered > 0 && <span className="aisc-band" style={{ color: result.band[1] }}>{result.band[0]}</span>}
        <div className="aisc-meter" aria-hidden="true"><i style={{ width: `${result.score}%` }} /></div>
        {result.gaps.length > 0 && (
          <ul className="aisc-fixes">
            {result.gaps.slice(0, 3).map((q) => <li key={q.id}>{answers[q.id] === "unsure" ? <CircleHelp size={16} /> : <XCircle size={16} />}<span>{q.fix}</span></li>)}
          </ul>
        )}
        {done && result.gaps.length === 0 && <p className="aisc-fixes" style={{ display: "flex", gap: 8 }}><CheckCircle2 size={16} /> Your foundations look solid. A snapshot will show whether AI assistants are actually naming you.</p>}
        <button type="button" className="aisc-btn" onClick={send} disabled={!answered}>Send my answers and get a free snapshot <ArrowRight size={18} /></button>
        <p className="aisc-note">This checks the foundations AI tools rely on, based on your answers. It doesn't measure what any AI assistant says about you. The free snapshot does that.</p>
      </aside>
    </div>
  );
}
