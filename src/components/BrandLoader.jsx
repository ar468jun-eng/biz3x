import React from "react";

// Full-screen Biz3X loading screen: the wordmark letters light up in turn above a brand-coloured progress bar.
// Colours match the approved logo: Biz #0B1D3A, 3 #00A3A3, X #F5821F.
const css = `
.b3x-loader{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;background:#F5F7FA;padding:24px;text-align:center}
.b3x-loader-mark{font-family:'Space Grotesk',Inter,sans-serif;font-weight:700;font-size:clamp(44px,8vw,64px);letter-spacing:-1.5px;line-height:1;display:flex}
.b3x-loader-mark span{display:inline-block;animation:b3xRise 1.6s ease-in-out infinite}
.b3x-loader-mark .b{color:#0B1D3A}.b3x-loader-mark .t{color:#00A3A3}.b3x-loader-mark .o{color:#F5821F}
.b3x-loader-bar{position:relative;width:min(240px,60vw);height:6px;border-radius:999px;background:#E2E8F0;overflow:hidden}
.b3x-loader-bar i{position:absolute;top:0;bottom:0;left:-45%;width:45%;border-radius:999px;background:linear-gradient(90deg,#0B1D3A,#00A3A3 55%,#F5821F);animation:b3xSlide 1.3s cubic-bezier(.65,0,.35,1) infinite}
.b3x-loader p{margin:0;color:#475569;font-size:15px;font-family:Inter,sans-serif}
@keyframes b3xRise{0%,60%,100%{transform:translateY(0);opacity:1}25%{transform:translateY(-8px);opacity:.55}}
@keyframes b3xSlide{0%{left:-45%}100%{left:100%}}
@media (prefers-reduced-motion:reduce){.b3x-loader-mark span,.b3x-loader-bar i{animation:none}.b3x-loader-bar i{left:0;width:100%}}
`;

const letters = [["B", "b"], ["i", "b"], ["z", "b"], ["3", "t"], ["X", "o"]];

export default function BrandLoader({ message = "Loading…" }) {
  return (
    <div className="b3x-loader" role="status" aria-live="polite">
      <style>{css}</style>
      <div className="b3x-loader-mark" aria-hidden="true">
        {letters.map(([ch, tone], i) => <span key={i} className={tone} style={{ animationDelay: `${i * 0.12}s` }}>{ch}</span>)}
      </div>
      <div className="b3x-loader-bar" aria-hidden="true"><i /></div>
      <p>{message}</p>
    </div>
  );
}
