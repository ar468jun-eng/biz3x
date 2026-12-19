import React from "react";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main style={{minHeight:"72vh",display:"grid",placeItems:"center",padding:"80px 22px",textAlign:"center"}}>
      <section style={{maxWidth:620}}>
        <p className="eyebrow">404 · PAGE NOT FOUND</p>
        <h1 style={{fontSize:"clamp(42px,8vw,76px)",lineHeight:1.02,margin:"18px 0"}}>This page took a wrong turn.</h1>
        <p style={{fontSize:17,lineHeight:1.7,opacity:.75}}>The page may have moved or the link may be out of date. Let's get you back to the right place.</p>
        <a className="rd-btn" href="/" style={{display:"inline-flex",alignItems:"center",gap:10,marginTop:20}}><Home size={17}/> Back to Biz3X <ArrowLeft size={16}/></a>
      </section>
    </main>
  );
}
