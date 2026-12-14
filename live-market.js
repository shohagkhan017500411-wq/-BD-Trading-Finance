
/* BDTF LIVE MARKET + LIVE HISTORY + LEADER BOT
   Internal simulated preview only.
   DEMO account and DEMO history remain separate.
   No real-money trading or wallet transactions.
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

  const liveHistory = [];

  const pageIds = [
    "marketsPage", "historyPage", "depositAmountPage",
    "paymentMethodPage", "profilePage", "helpPage",
    "withdrawPage", "withdrawMethodPage", "withdrawNumberPage"
  ];

  const style = document.createElement("style");
  style.textContent = `
    .live-market-hidden { display:none!important; }

    .live-market-panel {
      background:#080D1B;color:#fff;
      border:1px solid #27364d;border-radius:14px;
      overflow:hidden;margin-bottom:12px;
    }

    .lm-chart {
      height:390px;background:#101A30;
      margin:10px;border-radius:10px;
      padding:5px;position:relative;
    }
    .lm-chart canvas { width:100%;height:100%;display:block; }

    .lm-controls {
      display:grid;grid-template-columns:1fr 1fr;
      gap:10px;padding:12px;
    }
    .lm-control {
      background:#111D33;border-radius:10px;padding:12px;
    }
    .lm-control-title {
      color:#91A3C2;font-size:11px;margin-bottom:12px;
    }
    .lm-stepper {
      display:flex;align-items:center;
      justify-content:space-between;gap:5px;
    }
    .lm-stepper button {
      width:30px;height:30px;border:0;
      border-radius:7px;background:#293951;
      color:white;font-size:18px;
    }
    .lm-value { font-size:19px;font-weight:bold; }

    .lm-actions {
      display:grid;grid-template-columns:1fr 1fr;
      gap:10px;padding:0 12px 12px;
    }
    .lm-actions button {
      height:53px;border:0;border-radius:9px;
      color:white;font-weight:bold;font-size:17px;
    }
    .lm-up { background:#087E55; }
    .lm-down { background:#B93650; }

    .lm-note {
      color:#91A3C2;font-size:10px;
      line-height:1.6;text-align:center;padding:0 14px 14px;
    }

    .live-page {
      background:#101727;color:#fff;
      min-height:65vh;padding:14px 12px 90px;
    }
    .live-page-title {
      font-size:19px;font-weight:bold;margin:5px 0 16px;
    }
    .live-history-row {
      display:flex;justify-content:space-between;
      align-items:center;gap:8px;padding:14px 10px;
      border-bottom:1px solid #30394b;font-size:12px;
    }
    .live-profit { color:#22C55E;font-weight:bold; }
    .live-loss { color:#FF536B;font-weight:bold; }
    .live-empty {
      color:#9BA8BB;text-align:center;padding:35px 10px;
    }

    .lb-summary {
      background:#202B40;border:1px solid #39465D;
      border-radius:12px;padding:14px;margin-bottom:14px;
      text-align:center;
    }
    .lb-summary strong {
      font-size:27px;color:#F5C542;
    }
    .lb-list {
      display:flex;flex-direction:column;gap:7px;
    }
    .lb-row {
      display:flex;align-items:center;gap:9px;
      background:#202B40;border:1px solid #344158;
      border-radius:10px;padding:10px 8px;
      min-height:56px;
    }
    .lb-rank {
      width:27px;flex-shrink:0;
      color:#AAB6C8;font-weight:bold;
    }
    .lb-avatar {
      width:36px;height:36px;flex-shrink:0;
      border-radius:50%;background:#34445D;
      display:grid;place-items:center;font-size:17px;
    }
    .lb-name-area { flex:1;min-width:0; }
    .lb-name {
      font-weight:bold;font-size:12px;
      display:flex;align-items:center;gap:5px;
    }
    .lb-sub { font-size:10px;color:#9BA8BB;margin-top:3px; }
    .lb-profit {
      color:#4ADE80;font-size:12px;
      font-weight:bold;white-space:nowrap;
    }
    .lb-first {
      background:linear-gradient(110deg,#493711,#292719);
      border:1px solid #D6A52C;
      box-shadow:0 0 10px #D6A52C22;
    }
    .lb-first .lb-rank,
    .lb-first .lb-name,
    .lb-first .lb-profit { color:#FFD76A; }
    .lb-first .lb-avatar { background:#71571D;color:#FFE39A; }
    .lb-crown { color:#FFD700;font-size:17px; }
    .lb-disclaimer {
      color:#9BA8BB;font-size:10px;
      text-align:center;padding:13px 4px;
    }

    .bottom .navitem { flex:1;min-width:0;font-size:9px; }
    .bottom .navitem b { font-size:18px; }
  `;
  document.head.appendChild(style);

  function createPanel() {
    const page = document.getElementById("marketsPage");
    if (!page || document.getElementById("liveMarketPanel")) return;

    const panel = document.createElement("section");
    panel.id = "liveMarketPanel";
    panel.className = "live-market-panel live-market-hidden";

    panel.innerHTML = `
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
        Internal simulated price preview. Not real market data.
        No real-money transactions.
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

    points = Array.from({ length:70 }, (_, i) =>
      price + Math.sin(i / 5) * 0.012
    );

    updateControls();
    draw();
  }

  function createExtraPages() {
    if (!document.getElementById("liveHistoryPage")) {
      const historyPage = document.createElement("div");
      historyPage.id = "liveHistoryPage";
      historyPage.className = "live-page hidden";
      historyPage.innerHTML = `
        <div class="live-page-title">LIVE HISTORY</div>
        <div id="liveHistoryList">
          <div class="live-empty">No LIVE preview yet</div>
        </div>
        <div class="lb-disclaimer">
          Simulated preview records only.
        </div>
      `;
      document.body.insertBefore(historyPage, document.querySelector(".bottom"));
    }

    if (!document.getElementById("liveBotPage")) {
      const botPage = document.createElement("div");
      botPage.id = "liveBotPage";
      botPage.className = "live-page hidden";
      botPage.innerHTML = `
        <div class="live-page-title">LEADER BOT</div>
        <div class="lb-summary">
          <strong>100</strong>
          <div style="font-size:11px;color:#AAB6C8;margin-top:5px">
            TOP 100 LEADER RANKING
          </div>
        </div>
        <div class="lb-list" id="lbList"></div>
        <div class="lb-disclaimer">
          SIMULATED LEADERBOARD · SAMPLE NAMES AND PROFIT VALUES.
          These are not real users or verified earnings.
        </div>
      `;
      document.body.insertBefore(botPage, document.querySelector(".bottom"));
      renderLeaderBot();
    }
  }

  function renderLeaderBot() {
    const list = document.getElementById("lbList");
    if (!list) return;

    let html = "";

    for (let n = 1; n <= 100; n++) {
      const profit = Math.max(12, 950 - (n - 1) * 8.35);
      const first = n === 1;

      html += `
        <div class="lb-row ${first ? "lb-first" : ""}">
          <div class="lb-rank">#${n}</div>
          <div class="lb-avatar">♙</div>
          <div class="lb-name-area">
            <div class="lb-name">
              Leader ${String(n).padStart(3, "0")}
              ${first ? '<span class="lb-crown">♛</span>' : ""}
            </div>
            <div class="lb-sub">Rank ${n}</div>
          </div>
          <div class="lb-profit">+$${profit.toFixed(2)}</div>
        </div>
      `;
    }

    list.innerHTML = html;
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

    const trade = activeTrade;
    const amount = trade.amount;
    const profit = won ? amount * 0.70 : -amount;

    resultMessage = won
      ? "PROFIT +$" + (amount * 0.70).toFixed(2)
      : "LOSS -$" + amount.toFixed(2);

    resultColor = won ? "#22C55E" : "#FF536B";

    liveHistory.unshift({
      direction: trade.direction,
      amount,
      profit,
      status: won ? "PROFIT" : "LOSS",
      time: new Date().toLocaleString()
    });

    liveHistory.splice(100);
    activeTrade = null;

    renderLiveHistory();
    draw();
  }

  function renderLiveHistory() {
    const list = document.getElementById("liveHistoryList");
    if (!list) return;

    if (!liveHistory.length) {
      list.innerHTML = '<div class="live-empty">No LIVE preview yet</div>';
      return;
    }

    list.innerHTML = liveHistory.map(item => `
      <div class="live-history-row">
        <div>
          <b>${item.direction}</b>
          <div style="color:#9BA8BB;font-size:10px;margin-top:5px">
            ${item.time}
          </div>
          <div style="color:#9BA8BB;font-size:10px;margin-top:3px">
            Investment: $${item.amount.toFixed(2)}
          </div>
        </div>
        <div class="${item.profit >= 0 ? "live-profit" : "live-loss"}">
          ${item.profit >= 0 ? "+" : "-"}$${Math.abs(item.profit).toFixed(2)}
          <div style="font-size:10px;text-align:right">${item.status}</div>
        </div>
      </div>
    `).join("");
  }

  function tick() {
    price += (Math.random() - 0.5) * 0.006;
    points.push(price);
    if (points.length > 70) points.shift();

    if (activeTrade) {
      const reached = activeTrade.direction === "UP"
        ? price >= activeTrade.target
        : price <= activeTrade.target;

      const expired =
        Date.now() - activeTrade.started >= activeTrade.duration;

      if (reached) finishTrade(true);
      else if (expired) finishTrade(false);
    }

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
    const yOf = value => h - 15 - ((value - min) / range) * (h - 30);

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

    if (resultMessage) {
      ctx.font = "bold 12px Arial";
      const width = ctx.measureText(resultMessage).width + 20;
      const bx = Math.max(5, Math.min(centerX - width / 2, w - width - 5));
      const by = Math.max(8, Math.min(lastY - 45, h - 36));

      ctx.fillStyle = resultColor;
      ctx.beginPath();

      if (ctx.roundRect) {
        ctx.roundRect(bx, by, width, 29, 7);
      } else {
        ctx.rect(bx, by, width, 29);
      }

      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(resultMessage, bx + width / 2, by + 15);
    }

    if (activeTrade) {
      const targetY = yOf(activeTrade.target);
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = activeTrade.direction === "UP"
        ? "#22C55E" : "#FF536B";
      ctx.beginPath();
      ctx.moveTo(0, targetY);
      ctx.lineTo(w, targetY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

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

  function showOnlyLivePage(id) {
    pageIds.forEach(pageId => {
      const el = document.getElementById(pageId);
      if (el) el.classList.add("hidden");
    });

    ["liveHistoryPage", "liveBotPage"].forEach(pageId => {
      const el = document.getElementById(pageId);
      if (el) el.classList.toggle("hidden", pageId !== id);
    });

    document.querySelectorAll(".bottom .navitem").forEach(button => {
      button.classList.remove("active");
    });

    const active = [...document.querySelectorAll(".bottom .navitem")]
      .find(button => button.dataset.livePage === id);

    if (active) active.classList.add("active");
    window.scrollTo({ top:0, behavior:"smooth" });
  }

  function addLeaderBotButton() {
    const nav = document.querySelector(".bottom");
    if (!nav || document.getElementById("leaderBotNav")) return;

    const button = document.createElement("button");
    button.id = "leaderBotNav";
    button.className = "navitem";
    button.dataset.livePage = "liveBotPage";
    button.innerHTML = "<b>♛</b>Leader Bot";
    button.onclick = () => showOnlyLivePage("liveBotPage");
    nav.appendChild(button);
  }

  function connectAccountSwitch() {
    if (typeof window.selectAccount === "function" &&
        !window.selectAccount.__liveMarketConnected) {
      const original = window.selectAccount;

      function updatedSelectAccount(type) {
        original(type);
        showAccount(type);
      }

      updatedSelectAccount.__liveMarketConnected = true;
      window.selectAccount = updatedSelectAccount;
    }
  }

  function connectNavigation() {
    if (typeof window.nav !== "function" ||
        window.nav.__liveMarketConnected) return;

    const original = window.nav;

    function updatedNav(page) {
      const live = window.currentAccount === "LIVE";

      if (page === "Leader Bot") {
        showOnlyLivePage("liveBotPage");
        return;
      }

      if (page === "History" && live) {
        renderLiveHistory();
        showOnlyLivePage("liveHistoryPage");
        return;
      }

      if (page === "Markets" || page === "History" ||
          page === "Deposit" || page === "Profile" || page === "Help") {
        document.getElementById("liveHistoryPage")?.classList.add("hidden");
        document.getElementById("liveBotPage")?.classList.add("hidden");
        original(page);
        if (page === "Markets") showAccount(window.currentAccount);
      }
    }

    updatedNav.__liveMarketConnected = true;
    window.nav = updatedNav;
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

    if (live) draw();
  }

  function start() {
    createPanel();
    createExtraPages();
    addLeaderBotButton();
    connectAccountSwitch();
    connectNavigation();
    showAccount(window.currentAccount || "DEMO");

    if (!timer) timer = setInterval(tick, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  window.addEventListener("resize", draw);
})();
