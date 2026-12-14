
// BD TRADING FINANCE - LIVE WALLET

(function () {
  "use strict";

  window.liveWalletBalance = null;

  // Wallet balance display
  window.updateLiveWalletDisplay = function (balance) {
    const amount = Number(balance);

    if (!Number.isFinite(amount)) {
      window.liveWalletBalance = null;
    } else {
      window.liveWalletBalance = amount;
    }

    const formatUSD = (value) =>
      "$" + value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

    const display =
      window.liveWalletBalance === null
        ? "Unavailable"
        : formatUSD(window.liveWalletBalance);

    // Live account dropdown
    const menuBalance =
      document.getElementById("liveMenuBalance");

    if (menuBalance) {
      menuBalance.textContent = display;
    }

    // Top balance
    const topBalance =
      document.getElementById("topBalance");

    const accountLabel =
      document.getElementById("accountLabel");

    if (
      topBalance &&
      accountLabel &&
      accountLabel.textContent.trim() === "LIVE"
    ) {
      topBalance.textContent = display;
    }
  };

  // Refresh display when switching account
  window.refreshLiveWalletDisplay = function () {
    if (window.liveWalletBalance !== null) {
      window.updateLiveWalletDisplay(
        window.liveWalletBalance
      );
    }
  };
})();
