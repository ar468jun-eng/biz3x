import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import ChristmasOverlay from "./components/ChristmasOverlay.jsx";
import WhatsAppButton from "./components/WhatsAppButton.jsx";
import { MobileCtaBar, ChatNudge, PersistentLaunchOfferCta } from "./components/ConversionKit.jsx";
import { initAnalytics, trackClicks, trackChat } from "./lib/analytics.js";
import "./styles.css";

initAnalytics();
trackClicks();
trackChat();

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error, info) {
    console.error("Biz3X application render failed:", error, info);
  }
  render() {
    if (this.state.failed) {
      return (
        <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:"24px",background:"#f7f8fb",color:"#17192c",fontFamily:"Arial,sans-serif"}}>
          <section style={{maxWidth:"520px",background:"#fff",padding:"32px",borderRadius:"16px",boxShadow:"0 12px 40px #10122a14"}}>
            <h1 style={{marginTop:0}}>Biz3X is having trouble loading</h1>
            <p>Your information has not been deleted. Reload the page to try again. If the problem continues, contact our support team.</p>
            <button type="button" onClick={()=>window.location.reload()} style={{padding:"12px 18px",border:0,borderRadius:"8px",background:"#17192c",color:"#fff",cursor:"pointer"}}>Reload website</button>
            <p><a href="mailto:biz3xofficial@gmail.com">Contact Biz3X support</a></p>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById("root");
if (rootElement) {
  try {
    createRoot(rootElement).render(
      <React.StrictMode>
        <AppErrorBoundary><App /></AppErrorBoundary>
        <ChristmasOverlay />
        <WhatsAppButton />
        <PersistentLaunchOfferCta />
        <MobileCtaBar />
        <ChatNudge />
      </React.StrictMode>
    );
  } catch (error) {
    console.error("Biz3X failed to start:", error);
    rootElement.innerHTML = '<main style="min-height:100vh;display:grid;place-items:center;padding:24px;font-family:Arial,sans-serif"><section><h1>Biz3X is having trouble loading</h1><p>Please reload the page or contact <a href="mailto:biz3xofficial@gmail.com">Biz3X support</a>.</p><button onclick="location.reload()">Reload website</button></section></main>';
  }
} else {
  console.error("Biz3X root element was not found.");
}
