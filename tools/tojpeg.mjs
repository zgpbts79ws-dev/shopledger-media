// Convert rendered PNG posts to JPEG for the Instagram API (which only accepts JPEG).
// Usage (run from the folder that has render.mjs, so its node_modules are found):
//   node tojpeg.mjs <in.png> <out.jpg> [<in2.png> <out2.jpg> ...]
// Uses whichever headless browser library the kit already has: playwright, then puppeteer.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
if (args.length === 0 || args.length % 2 !== 0) {
  console.error("usage: node tojpeg.mjs <in.png> <out.jpg> [...]");
  process.exit(2);
}

async function openBrowser() {
  try {
    const { chromium } = await import("playwright");
    const b = await chromium.launch();
    return {
      async page(w, h) {
        const p = await b.newPage({ viewport: { width: w, height: h } });
        return { setContent: (html) => p.setContent(html), shot: (path) => p.screenshot({ path, type: "jpeg", quality: 92 }), close: () => p.close() };
      },
      close: () => b.close(),
    };
  } catch {}
  const puppeteer = (await import("puppeteer")).default;
  const b = await puppeteer.launch();
  return {
    async page(w, h) {
      const p = await b.newPage();
      await p.setViewport({ width: w, height: h });
      return { setContent: (html) => p.setContent(html), shot: (path) => p.screenshot({ path, type: "jpeg", quality: 92 }), close: () => p.close() };
    },
    close: () => b.close(),
  };
}

function pngSize(buf) {
  // PNG IHDR: width at byte 16, height at byte 20
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

const browser = await openBrowser();
let failed = false;
for (let i = 0; i < args.length; i += 2) {
  const src = resolve(args[i]);
  const dst = resolve(args[i + 1]);
  try {
    const buf = readFileSync(src);
    const { w, h } = pngSize(buf);
    const ratio = w / h;
    if (ratio < 0.8 - 0.005 || ratio > 1.91 + 0.005) throw new Error(`aspect ratio ${w}x${h} is outside Instagram's 4:5 to 1.91:1`);
    const page = await browser.page(w, h);
    const html = `<html><body style="margin:0;background:#fff"><img src="data:image/png;base64,${buf.toString("base64")}" style="display:block;width:${w}px;height:${h}px"></body></html>`;
    await page.setContent(html);
    await page.shot(dst);
    await page.close();
    console.log(`ok ${dst} (${w}x${h})`);
  } catch (e) {
    failed = true;
    console.log(`PROBLEM ${src}: ${e.message}`);
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
