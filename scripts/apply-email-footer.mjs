// Copies the shared Biz3X footer (email-templates/partials/biz3x-footer.html) into every
// template listed below, between the biz3x-footer:start / :end markers.
// Run: node scripts/apply-email-footer.mjs   
import { readFile, writeFile } from "node:fs/promises";

const NOTE_STYLE = "padding:12px 0 0;text-align:center;color:#7d828c;font-size:11px;line-height:1.6";
const note = (html) => html ? `<tr><td align="center" style="${NOTE_STYLE}">${html}</td></tr>` : "";

export const FOOTER_NOTES = {
  "client-welcome.html": "Simplify. Strengthen. Scale.",
  "consultation-confirmation.html": "",
  "enquiry-response.html": "Simplify. Strengthen. Scale.",
  "invoice-notice.html": "Questions? Reply to this email or contact biz3xofficial@gmail.com.<br>Simplify. Strengthen. Scale.",
  "design-02-restaurant-master.html": "<a href=\"https://biz3x.pages.dev/unsubscribe\" style=\"color:#9ea3ad;text-decoration:underline\">Unsubscribe</a>",
  "marketing-newsletter.html": "You're receiving this because you subscribed to Biz3X updates.<br><a href=\"{{unsubscribe_url}}\" style=\"color:#9ea3ad;text-decoration:underline\">Unsubscribe</a>",
};

export async function renderFooter(noteHtml) {
  const partial = await readFile(new URL("../email-templates/partials/biz3x-footer.html", import.meta.url), "utf8");
  return partial.replace("{{FOOTER_NOTE}}", note(noteHtml));
}

const MARKERS = /<!-- biz3x-footer:start -->[\s\S]*?<!-- biz3x-footer:end -->/;

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [file, noteHtml] of Object.entries(FOOTER_NOTES)) {
    const url = new URL(`../email-templates/${file}`, import.meta.url);
    const html = await readFile(url, "utf8");
    if (!MARKERS.test(html)) throw new Error(`${file} has no biz3x-footer markers`);
    await writeFile(url, html.replace(MARKERS, await renderFooter(noteHtml)));
    console.log("footer applied:", file);
  }
}
