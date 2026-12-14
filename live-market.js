
/* BD TRADING FINANCE - LIVE INTERNAL MARKET PREVIEW
   Separate LIVE account UI only.
   Simulated prices. No real-money trading or wallet changes.
*/
(function () {
  "use strict";

  const durations = [5, 10, 15, 30, 60, 120, 180, 300];
  let duration = 60;
  let direction = "UP";
  let price = 100.0000;
  let points = [];
  let timer = null;

  const style = document.createElement("style");
  style.textContent = `
    .live-market-hidden{display:none!important}
    .live-market-panel{background:#202a3c;border:1px solid #394b61;border-radius:12px;overflow:hidden}
    .live-market-head{padding:15px;display:flex;justify-content:space-between;align-items:center}
    .live-market-badge{font-size:10px;color:#f5c76a;background:#493c22;padding:6px 9px;border-radius:20px}
    .live-market-price{text-align:center;font-size:30px;font-weight:bold;color:#62d9a6;padding:15px}
    .live-market-caption{text-align:center;color:#aeb7c5;font-size:11px;padding-bottom:12px}
    .live-market-chart{height:190px;background:#182131;padding:8px}
    .live-market-chart canvas{width:100%;height:100%;display:block}
    .live-market-section{padding:13px}
    .live-market-label{font-size:11px;color:#aeb7c5;margin-bottom:9px}
    .live-market-buttons{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
    .live-market-buttons button{padding:10px 3px;border:1px solid #465166;border-radius:7px;background:#30394b;color:white}
    .live-market-buttons button.active{border-color:#08ad68;background:#164c3b}
    .live-market-directions{display:grid;grid-template-columns:1fr 1fr;gap:9px}
    .live-market-directions button{height:48px;border:0;border-radius:8px;color:white;font-weight:bold;font-size:15px}
    .live-market-up{background:#08ad68}
    .live-market-down{background:#df5147}
    .live-market-directions button.active{outline:2px solid white;outline-offset:2px}
    .live-market-target{display:flex;justify-content:space-between;gap:8px;padding:12px;background:#182131;border-radius:8px;font-size:12px}
    .live-market-rule{font-size:10px;line-height:1.6;color:#aeb7c5;padding:0 13px 14px}
  `;
  document.head.appendChild(style);

  function createPanel() {
    const page = document.getElementById("marketsPage");
    if (!page || document.getElementById("liveMarketPanel")) return;

    const panel = document.createElement("section");
    panel.id = "liveMarketPanel";
    panel.className = "live-market-panel live-market-hidden";

    panel.innerHTML = `
      <div class="live-market-head">
        <strong>BDTF INTERNAL MARKET</strong>
        <span class="live-market-badge">LIVE PREVIEW</span>
      </div>

      <div class="live-market-price" id="liveMarketPrice">100.0000</div>
      <div class="live-market-caption">Internal simulated price · USD</div>

      <div class="live-market-chart">
        <canvas id="liveMarketCanvas"></canvas>
      </div>

      <div class="live-market-section">
        <div class="live-market-label">SELECT DURATION</div>
        <div class="live-market-buttons" id="liveDurationButtons"></div>
      </div>

      <div class="live-market-section">
        <div class="live-market-label">DIRECTION</div>
        <div class="live-market-directions">
          <button class="live-market-up active" data-direction="UP">UP ↑</button>
          <button class="live-market-down" data-direction="DOWN">DOWN ↓</button>
        </div>
      </div>

      <div class="live-market-section">
        <div class="live-market-target">
          <span id="liveMarketDirection">UP</span>
          <span>Target: <b id="liveMarketTarget">100.1000</b></span>
        </div>
      </div>

      <p class="live-market-rule">
        Internal simulated market preview only. This is not an external
        exchange price feed. No real-money trades or wallet transactions.
      </p>
    `;

    page.insertBefore(panel, page.firstChild);

    const buttons = panel.querySelector("#liveDurationButtons");

    durations.forEach(seconds => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = seconds < 60
        ? seconds + "s"
        : seconds / 60 + "m";

      btn.dataset.seconds = seconds;
      if (seconds === duration) btn.classList.add("active");

      btn.onclick = () => {
        duration = seconds;
        buttons.querySelectorAll("button").forEach(b =>
          b.classList.toggle(
            "active",
            Number(b.dataset.seconds) === duration
          )
        );
        updateTarget();
      };

      buttons.appendChild(btn);
    });

    panel.querySelectorAll("[data-direction]").forEach(btn => {
      btn.onclick = () => {
        direction = btn.dataset.direction;

        panel.querySelectorAll("[data-direction]").forEach(b =>
          b.classList.toggle("active", b === btn)
        );

        updateTarget();
      };
    });

    points = Array.from({length: 45}, (_, i) =>
      100 + Math.sin(i / 4) * 0.025
    );

    updateTarget();
    draw();
  }

  function updateTarget() {
    const distance = 0.10 * Math.sqrt(duration / 60);
    const target = direction === "UP"
      ? price + distance
      : price - distance;

    const priceEl = document.getElementById("liveMarketPrice");
    const targetEl = document.getElementById("liveMarketTarget");
    const directionEl = document.getElementById("liveMarketDirection");

    if (priceEl) priceEl.textContent = price.toFixed(4);
    if (targetEl) targetEl.textContent = target.toFixed(4);
    if (directionEl) {
      directionEl.textContent = direction + " · " + duration + " seconds";
    }
  }

  function draw() {
    const canvas = document.getElementById("liveMarketCanvas");
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#344052";

    for (let i = 1; i < 5; i++) {
      const y = i * h / 5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const min = Math.min(...points) - 0.02;
    const max = Math.max(...points) + 0.02;

    ctx.beginPath();

    points.forEach((value, i) => {
      const x = i * w / (points.length - 1);
      const y = h - ((value - min) / (max - min)) * (h - 16) - 8;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.strokeStyle = "#38c995";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function showAccount(type) {
    const live = type === "LIVE";

    document.querySelectorAll(
      "#marketsPage .chartbox, #marketsPage .tradebox"
    ).forEach(el => {
      el.classList.toggle("live-market-hidden", live);
    });

    const panel = document.getElementById("liveMarketPanel");

    if (panel) {
      panel.classList.toggle("live-market-hidden", !live);
    }

    if (live) draw();
  }

  function connectAccountSwitch() {
    if (typeof window.selectAccount !== "function") return;
    if (window.selectAccount.__liveMarketConnected) return;

    const original = window.selectAccount;

    function updatedSelectAccount(type) {
      original(type);
      showAccount(type);
    }

    updatedSelectAccount.__liveMarketConnected = true;
    window.selectAccount = updatedSelectAccount;
  }

  function tick() {
    price += (Math.random() - 0.5) * 0.012;

    points.push(price);
    if (points.length > 45) points.shift();

    updateTarget();
    draw();
  }

  function start() {
    createPanel();
    connectAccountSwitch();
    showAccount(window.currentAccount || "DEMO");

    if (!timer) timer = setInterval(tick, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  window.addEventListener("resize", draw);
})();
