import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const DASHBOARD_URL = "http://127.0.0.1:3000";
const OUT_DIR = path.resolve("visualization");
const IS_16X9 = process.argv.includes("--16x9");

const VIEWS = [
  { label: "Ringkasan", file: IS_16X9 ? "dashboard_01_ringkasan_16x9.png" : "dashboard_01_ringkasan.png" },
  { label: "Tren Kinerja", file: IS_16X9 ? "dashboard_02_tren_16x9.png" : "dashboard_02_tren.png" },
  { label: "Segmen & Rute", file: IS_16X9 ? "dashboard_03_segmen_16x9.png" : "dashboard_03_segmen.png" },
  { label: "Distribusi & Statistik", file: IS_16X9 ? "dashboard_04_distribusi_16x9.png" : "dashboard_04_distribusi.png" },
  { label: "Detail Data", file: IS_16X9 ? "dashboard_05_detail_16x9.png" : "dashboard_05_detail.png" },
  { label: "Insights & Rekomendasi", file: IS_16X9 ? "dashboard_06_insights_16x9.png" : "dashboard_06_insights.png" },
];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on("error", reject);
  });
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.pending = new Map();
  }
  async connect() {
    await new Promise((res, rej) => {
      this.ws.onopen = res;
      this.ws.onerror = rej;
    });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    };
  }
  send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    this.ws.close();
  }
}

async function main() {
  if (!fs.existsSync(EDGE_PATH)) {
    throw new Error(`Edge binary not found at ${EDGE_PATH}`);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "edge-cdp-"));

  const edge = spawn(
    EDGE_PATH,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--remote-debugging-port=9229",
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  try {
    let targets = [];
    for (let i = 0; i < 30; i++) {
      try {
        targets = await getJson("http://127.0.0.1:9229/json/list");
        if (targets.some((t) => t.type === "page")) break;
      } catch {}
      await sleep(300);
    }
    const pageTarget = targets.find((t) => t.type === "page");
    if (!pageTarget) throw new Error("No CDP page target found");

    const cdp = new CDP(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 960,
      deviceScaleFactor: 2,
      mobile: false,
    });

    await cdp.send("Page.navigate", { url: DASHBOARD_URL });

    // Wait for dashboard data to finish loading
    for (let i = 0; i < 40; i++) {
      const check = await cdp.send("Runtime.evaluate", {
        expression: `(() => {
          const text = document.body.innerText || "";
          return text.includes("Total Nilai Komoditas") && !text.includes("Memuat metrik analitik");
        })()`,
        returnByValue: true,
      });
      if (check?.result?.value) break;
      await sleep(300);
    }
    await sleep(1500);

    for (const view of VIEWS) {
      const targetWidth = IS_16X9 ? 1920 : 1440;
      const targetBaseHeight = IS_16X9 ? 1080 : 900;
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: targetWidth,
        height: targetBaseHeight,
        deviceScaleFactor: 2,
        mobile: false,
      });
      await cdp.send("Runtime.evaluate", {
        expression: `(() => {
          const btns = Array.from(document.querySelectorAll("aside nav button"));
          const target = btns.find(b => b.innerText.includes(${JSON.stringify(view.label)}));
          if (target) target.click();
        })()`,
      });
      await sleep(1000);

      // Wait if Detail Data table is still loading
      if (view.label === "Detail Data") {
        for (let i = 0; i < 20; i++) {
          const ready = await cdp.send("Runtime.evaluate", {
            expression: `!document.body.innerText.includes("Memuat data pengiriman...")`,
            returnByValue: true,
          });
          if (ready?.result?.value) break;
          await sleep(250);
        }
        await sleep(400);
      }

      const fullHeight = IS_16X9
        ? 1080
        : Math.ceil(
            (
              await cdp.send("Runtime.evaluate", {
                expression: `(() => {
                  const main = document.querySelector("main");
                  const h = main ? Math.ceil(main.scrollHeight + 24) : document.documentElement.scrollHeight;
                  return Math.max(900, h);
                })()`,
                returnByValue: true,
              })
            )?.result?.value || 1000
          );

      if (!IS_16X9) {
        await cdp.send("Emulation.setDeviceMetricsOverride", {
          width: targetWidth,
          height: fullHeight,
          deviceScaleFactor: 2,
          mobile: false,
        });
      }
      await cdp.send("Runtime.evaluate", {
        expression: `new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)))`,
        awaitPromise: true,
      });
      await sleep(800);

      const shot = await cdp.send("Page.captureScreenshot", {
        format: "png",
        fromSurface: true,
      });
      const outPath = path.join(OUT_DIR, view.file);
      fs.writeFileSync(outPath, Buffer.from(shot.data, "base64"));
      console.log(`Captured ${view.file} (${targetWidth * 2}x${fullHeight * 2} px)`);
    }

    cdp.close();
  } finally {
    edge.kill("SIGTERM");
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
