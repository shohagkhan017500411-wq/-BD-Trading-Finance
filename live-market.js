
/* BDTF LIVE MARKET - NEW DESIGN
   LIVE preview only. DEMO remains untouched.
  real-money trades or wallet transactions.
*/
(function () {
  "use strict";

  let price = 100.8520;
  let points = [];
  let seconds = 5;
  let investment = 1;
  let selectedDirection = "UP";
  let activeTrade = null;
  let resultMessage = "";
  let resultColor = "#22C55E";
  let timer = null;

  const style = document.createElement("style");
  style.textContent = `
    .live-market-hidden{display:none!important}
    .live-market-panel{
      background:#080D1B;color:#fff;
      border:1px solid #27364d;border-radius:14px;
      overflow:hidden;margin-bottom:12px;
    }
    .lm-head{
      display:flex;justify-content:space-between;
      align-items:center;padding:15px;
    }
    .lm-badge{
      color:#22C55E;background:#123329;
      padding:6px 9px;border-radius:20px;font-size:10px;
    }
    .lm-balance{
      margin:0 12px 12px;padding:14px;
      background:#111D33;border-radius:10px;
    }
    .lm-muted{color:#91A3C2;font-size:11px}
    .lm-price{
      color:white;font-size:29px;font-weight:bold;
      margin-top:5px;
    }
    .lm-chart{
      height:390px;background:#101A30;
      margin:0 10px;border-radius:10px;
      padding:5px;position:relative;
    }
    .lm-chart canvas{width:100%;height:100%;display:block}
    .lm-controls{
      display:grid;grid-template-columns:1fr 1fr;
      gap:10px;padding:12px;
    }
    .lm-control{
      background:#111D33;border-radius:10px;padding:12px;
    }
    .lm-control-title{
      color:#91A3C2;font-size:11px;margin-bottom:12px;
    }
    .lm-stepper{
      display:flex;align-items:center;
      justify-content:space-between;gap:5px;
    }
    .lm-stepper button{
      width:30px;height:30px;border:0;
      border-radius:7px;background:#293951;
      color:white;font-size:18px;
    }
    .lm-value{font-size:19px;font-weight:bold}
    .lm-actions{
      display:grid;grid-template-columns:1fr 1fr;
      gap:10px;padding:0 12px 12px;
    }
    .lm-actions button{
      height:53px;border:0;border-radius:9px;
      color:white;font-weight:bold;font-size:17px;
    }
    .lm-up{background:#087E55}
    .lm-down{background:#B93650}
    .lm-actions button:active{transform:scale(.98)}
    .lm-note{
      color:#91A3C2;font-size:10px;
      line-height:1.6;text-align:center;padding:0 14px 14px;
    }
  `;
  document.head.appendChild(style);

  function createPanel() {
    const page = document.getElementById("marketsPage");
    if (!page || document.getElementById("liveMarketPanel")) return;

    const panel = document.createElement("section");
    panel.id = "liveMarketPanel";
    panel.className = "live-market-panel live-market-hidden";

    panel.innerHTML = `
      <div class="lm-head">
        <div>
          <b style="font-size:18px">BDTF MARKET</b>
          <div class="lm-muted">TRADING FINANCE</div>
        </div>
        <span class="lm-badge">LIVE PREVIEW</span>
      </div>

      <div class="lm-balance">
        <div class="lm-muted">LIVE BALANCE</div>
        <div style="font-size:24px;font-weight:bold">$0.00</div>
      </div>

      <div style="padding:10px 14px">
        <div class="lm-muted">CURRENT PRICE</div>
        <div class="lm-price" id="lmPrice">100.8520</div>
      </div>

      <div class="lm-chart">
        <canvas id="lmCanvas"></canvas>
      </div>

      <div class="lm-controls">
        <div class="lm-control">
          <div class="lm-control-title">TIME</div>
          <div class="lm-stepper">
            <button id="lmTimeMinus">−</button>
            <span class="lm-value" id="lmTime">5s</span>
            <button id="lmTimePlus">+</button>
          </div>
        </div>

        <div class="lm-control">
          <div class="lm-control-title">INVESTMENT</div>
          <div class="lm-stepper">
            <button id="lmAmountMinus">−</button>
            <span class="lm-value" id="lmAmount">$1</span>
            <button id="lmAmountPlus">+</button>
          </div>
        </div>
      </div>

      <div class="lm-actions">
        <button class="lm-up" id="lmUp">UP ↑</button>
        <button class="lm-down" id="lmDown">DOWN ↓</button>
      </div>

      <div class="lm-note">
        Internal simulated market preview.
        No external market feed or real-money transactions.
      </div>
    `;

    page.insertBefore(panel, page.firstChild);

    document.getElementById("lmTimeMinus").onclick = () => {
      seconds = Math.max(5, seconds - 5);
      updateControls();
    };

    document.getElementById("lmTimePlus").onclick = () => {
      seconds = Math.min(300, seconds + 5);
      updateControls();
    };

    document.getElementById("lmAmountMinus").onclick = () => {
      investment = Math.max(1, investment - 1);
      updateControls();
    };

    document.getElementById("lmAmountPlus").onclick = () => {
      investment += 1;
      updateControls();
    };

    document.getElementById("lmUp").onclick = () => startTrade("UP");
    document.getElementById("lmDown").onclick = () => startTrade("DOWN");

    points = Array.from({length:70}, (_, i) =>
      price + Math.sin(i / 5) * 0.012
    );

    updateControls();
    draw();
  }

  function updateControls() {
    const time = document.getElementById("lmTime");
    const amount = document.getElementById("lmAmount");

    if (time) time.textContent = seconds + "s";
    if (amount) amount.textContent = "$" + investment;
  }

  function startTrade(direction) {
    if (activeTrade) {
      notify("একটি Preview চলছে। শেষ হওয়া পর্যন্ত অপেক্ষা করুন।");
      return;
    }

    selectedDirection = direction;

    const distance = 0.012;
    activeTrade = {
      direction,
      entry: price,
      target: direction === "UP"
        ? price + distance
        : price - distance,
      amount: investment,
      started: Date.now(),
      duration: seconds * 1000
    };

    resultMessage = "";
    draw();
  }

  function finishTrade(won) {
    if (!activeTrade) return;

    const amount = activeTrade.amount;
    resultMessage = won
      ? "PROFIT +$" + (amount * 0.70).toFixed(2)
      : "LOSS -$" + amount.toFixed(2);

    resultColor = won ? "#22C55E" : "#FF536B";
    activeTrade = null;
    draw();
  }

  function tick() {
    // Internal simulated price movement only.
    price += (Math.random() - 0.5) * 0.006;

    points.push(price);
    if (points.length > 70) points.shift();

    if (activeTrade) {
      const reached = activeTrade.direction === "UP"
        ? price >= activeTrade.target
        : price <= activeTrade.target;

      const expired =
        Date.now() - activeTrade.started >= activeTrade.duration;

      if (reached) {
        finishTrade(true);
      } else if (expired) {
        finishTrade(false);
      }
    }

    const priceEl = document.getElementById("lmPrice");
    if (priceEl) priceEl.textContent = price.toFixed(4);

    draw();
  }

  function draw() {
    const canvas = document.getElementById("lmCanvas");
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
    const centerX = w * 0.62;

    ctx.clearRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = "#293951";
    ctx.lineWidth = 1;

    for (let i = 1; i <= 6; i++) {
      const y = i * h / 7;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const min = Math.min(...points) - 0.025;
    const max = Math.max(...points) + 0.025;
    const range = max - min || 0.01;

    const yOf = value =>
      h - 15 - ((value - min) / range) * (h - 30);

    // Smooth price line ends at the center.
    ctx.beginPath();

    points.forEach((value, i) => {
      const x = i * centerX / (points.length - 1);
      const y = yOf(value);

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.strokeStyle = "#35D8FF";
    ctx.lineWidth = 7;
    ctx.globalAlpha = 0.13;
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#35D8FF";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const lastY = yOf(price);

    // Small UP or DOWN arrow at the moving endpoint.
    const direction = activeTrade
      ? activeTrade.direction
      : selectedDirection;

    const arrowColor = direction === "UP"
      ? "#22C55E"
      : "#FF536B";

    ctx.strokeStyle = arrowColor;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();

    if (direction === "UP") {
      ctx.moveTo(centerX, lastY);
      ctx.lineTo(centerX, lastY - 17);
      ctx.moveTo(centerX - 4, lastY - 12);
      ctx.lineTo(centerX, lastY - 17);
      ctx.lineTo(centerX + 4, lastY - 12);
    } else {
      ctx.moveTo(centerX, lastY);
      ctx.lineTo(centerX, lastY + 17);
      ctx.moveTo(centerX - 4, lastY + 12);
      ctx.lineTo(centerX, lastY + 17);
      ctx.lineTo(centerX + 4, lastY + 12);
    }

    ctx.stroke();

    // Trade result appears inside the chart at the endpoint.
    if (resultMessage) {
      ctx.font = "bold 12px Arial";
      const width = ctx.measureText(resultMessage).width + 20;
      const bx = Math.max(5, Math.min(centerX - width / 2, w - width - 5));
      const by = Math.max(8, Math.min(lastY - 45, h - 36));

      ctx.fillStyle = resultColor;
      ctx.beginPath();
      ctx.roundRect(bx, by, width, 29, 7);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(resultMessage, bx + width / 2, by + 15);
    }

    // Active trade target indicator.
    if (activeTrade) {
      const targetY = yOf(activeTrade.target);

      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = activeTrade.direction === "UP"
        ? "#22C55E"
        : "#FF536B";

      ctx.beginPath();
      ctx.moveTo(0, targetY);
      ctx.lineTo(w, targetY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Center marker
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = "#A78BFA";
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, h);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function notify(message) {
    if (typeof window.notify === "function") {
      window.notify(message);
    }
  }

  function showAccount(type) {
    const live = type === "LIVE";

    document.querySelectorAll(
      "#marketsPage .chartbox, #marketsPage .tradebox"
    ).forEach(el => {
      el.classList.toggle("live-market-hidden", live);
    });

    const panel = document.getElementById("liveMarketPanel");
    if (panel) panel.classList.toggle("live-market-hidden", !live);

    // Hide History navigation in LIVE only.
    document.querySelectorAll(".bottom .navitem").forEach(button => {
      if (button.textContent.includes("History")) {
        button.classList.toggle("live-market-hidden", live);
      }
    });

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

  function start() {
    createPanel();
    connectAccountSwitch();
    showAccount("DEMO");

    if (!timer) timer = setInterval(tick, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  window.addEventListener("resize", draw);
})();
