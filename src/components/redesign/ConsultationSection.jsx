import React from "react";
import { Mail } from "lucide-react";
import useReveal from "./useReveal.js";

// The same consultation form on every page, so "Schedule a consultation"
// always scrolls to a form on the page the visitor is already on.
// `form` is the existing enquiry form built in App.jsx (Supabase submission unchanged).
export default function ConsultationSection({ form }) {
  useReveal();
  if (!form) return null;
  return (
    <div className="rd">
      <section className="rd-sec rd-contact" id="contact">
        <div className="rd-wrap rd-ct">
          <div>
            <h2 className="rd-rv">Tell us what takes up your time.</h2>
            <p className="rd-lede rd-rv">We'll listen, learn how your business works and suggest a practical next step. The first consultation is free.</p>
            <p className="rd-rv rd-mail"><Mail size={18} /> <a href="mailto:biz3xofficial@gmail.com">biz3xofficial@gmail.com</a></p>
            <p className="rd-rv rd-muted">Remote, working with businesses in the US and UK.</p>
          </div>
          <div className="rd-formwrap rd-rv">{form}</div>
        </div>
      </section>
    </div>
  );
}
