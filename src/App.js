import React, { useState, useEffect, useCallback, useMemo, memo } from "react";
import "./App.css";

// ── jsDelivr CDN is WAY faster than raw.githubusercontent.com ──
const CDN = "https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color";

const TOKENS = [
  { symbol: "SOL",   name: "Solana",    logo: "https://assets.coingecko.com/coins/images/4128/standard/solana.png", color: "#9945FF" },
  { symbol: "USDC",  name: "USD Coin",  logo: `${CDN}/usdc.png`,  color: "#2775CA" },
  { symbol: "USDT",  name: "Tether",    logo: `${CDN}/usdt.png`,  color: "#26A17B" },
  { symbol: "ETH",   name: "Ethereum",  logo: `${CDN}/eth.png`,   color: "#627EEA" },
  { symbol: "BTC",   name: "Bitcoin",   logo: `${CDN}/btc.png`,   color: "#F7931A" },
  { symbol: "BNB",   name: "BNB",       logo: `${CDN}/bnb.png`,   color: "#F0B90B" },
  { symbol: "ADA",   name: "Cardano",   logo: `${CDN}/ada.png`,   color: "#0033AD" },
  { symbol: "MATIC", name: "Polygon",   logo: `${CDN}/matic.png`, color: "#8247E5" },
  { symbol: "DOT",   name: "Polkadot",  logo: `${CDN}/dot.png`,   color: "#E6007A" },
  { symbol: "AVAX",  name: "Avalanche", logo: `${CDN}/avax.png`,  color: "#E84142" },
  { symbol: "LINK",  name: "Chainlink", logo: `${CDN}/link.png`,  color: "#375BD2" },
  { symbol: "LTC",   name: "Litecoin",  logo: `${CDN}/ltc.png`,   color: "#A6A9AA" },
  { symbol: "XRP",   name: "Ripple",    logo: `${CDN}/xrp.png`,   color: "#00AAE4" },
  { symbol: "DOGE",  name: "Dogecoin",  logo: `${CDN}/doge.png`,  color: "#C3A634" },
];

const PRICES = {
  SOL: 148.32, USDC: 1.0,   USDT: 1.0,   ETH: 3241.5,
  BTC: 68400,  BNB: 412.8,  ADA: 0.62,   MATIC: 0.91,
  DOT: 9.14,   AVAX: 38.52, LINK: 18.76, LTC: 84.3,
  XRP: 0.59,   DOGE: 0.16,
};

// ── Global error cache: avoids per-component useState, eliminates re-render cascade ──
const logoErrorCache = {};

function TokenLogo({ token, size = 30 }) {
  const [failed, setFailed] = useState(() => logoErrorCache[token.symbol] ?? false);

  const handleError = useCallback(() => {
    logoErrorCache[token.symbol] = true;
    setFailed(true);
  }, [token.symbol]);

  if (failed) {
    return (
      <span
        className="token-logo-fallback"
        style={{
          width: size, height: size,
          fontSize: size * 0.42,
          background: token.color + "22",
          color: token.color,
        }}
      >
        {token.symbol[0]}
      </span>
    );
  }

  return (
    <img
      src={token.logo}
      alt={token.symbol}
      width={size}
      height={size}
      className="token-logo-img"
      onError={handleError}
      loading="eager"
    />
  );
}

// ── Memoized token row so list doesn't re-render on search keystroke ──
const TokenRow = memo(({ token, onSelect }) => (
  <button className="modal-token-row" onClick={() => onSelect(token)}>
    <TokenLogo token={token} size={38} />
    <div className="modal-token-info">
      <span className="modal-token-symbol">{token.symbol}</span>
      <span className="modal-token-name">{token.name}</span>
    </div>
    <span className="modal-token-price">
      ${PRICES[token.symbol]?.toLocaleString(undefined, { maximumFractionDigits: 6 }) ?? "—"}
    </span>
  </button>
));

function TokenModal({ onClose, onSelect, excludeSymbol }) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() =>
    TOKENS.filter(
      (t) =>
        t.symbol !== excludeSymbol &&
        (t.symbol.toLowerCase().includes(search.toLowerCase()) ||
          t.name.toLowerCase().includes(search.toLowerCase()))
    ),
    [search, excludeSymbol]
  );

  const handleSelect = useCallback((token) => {
    onSelect(token);
    onClose();
  }, [onSelect, onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Select Token</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-search-wrap">
          <svg className="modal-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="modal-search"
            placeholder="Search name or symbol..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
        </div>
        <div className="modal-list">
          {filtered.map((token) => (
            <TokenRow key={token.symbol} token={token} onSelect={handleSelect} />
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsModal({ slippage, setSlippage, onClose }) {
  const presets = ["0.1", "0.5", "1.0"];
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Settings</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="settings-section">
          <label className="settings-label">Slippage Tolerance</label>
          <div className="settings-presets">
            {presets.map((p) => (
              <button
                key={p}
                className={`preset-btn ${slippage === p ? "active" : ""}`}
                onClick={() => setSlippage(p)}
              >{p}%</button>
            ))}
            <input
              className="slippage-input"
              type="number"
              value={slippage}
              onChange={(e) => setSlippage(e.target.value)}
              placeholder="Custom"
              min="0.01" max="50" step="0.1"
            />
          </div>
          <p className="settings-note">
            Your transaction will revert if the price changes unfavorably by more than this percentage.
          </p>
        </div>
        <div className="settings-section">
          <label className="settings-label">Powered By</label>
          <div className="powered-badge">⚡ Jupiter Aggregator</div>
        </div>
      </div>
    </div>
  );
}

// ── Preload all logos in the background so modal opens instantly ──
function preloadLogos() {
  TOKENS.forEach((t) => {
    const img = new Image();
    img.src = t.logo;
    img.onload = () => {};
    img.onerror = () => { logoErrorCache[t.symbol] = true; };
  });
}

export default function App() {
  const [walletAddress, setWalletAddress] = useState(null);
  const [sellToken, setSellToken] = useState(TOKENS[0]);
  const [buyToken,  setBuyToken]  = useState(TOKENS[1]);
  const [sellAmount, setSellAmount] = useState("");
  const [buyAmount,  setBuyAmount]  = useState("");
  const [showSellModal, setShowSellModal] = useState(false);
  const [showBuyModal,  setShowBuyModal]  = useState(false);
  const [showSettings,  setShowSettings]  = useState(false);
  const [slippage,    setSlippage]    = useState("0.5");
  const [swapping,    setSwapping]    = useState(false);
  const [swapSuccess, setSwapSuccess] = useState(false);
  const [rotating,    setRotating]    = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    preloadLogos();

    const canvas = document.getElementById('stars-bg');
    const ctx = canvas.getContext('2d');
    let stars = [];
    let raf;

    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function init() {
      resize();
      stars = Array.from({ length: 120 }, () => ({
        x:  Math.random() * canvas.width,
        y:  Math.random() * canvas.height,
        r:  Math.random() * 1.8 + 0.5,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        a:  Math.random() * 0.45 + 0.1,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0) s.x = canvas.width;
        if (s.x > canvas.width)  s.x = 0;
        if (s.y < 0) s.y = canvas.height;
        if (s.y > canvas.height) s.y = 0;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(30,30,30,${s.a})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    }

    init();
    draw();
    window.addEventListener('resize', init);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', init);
    };
  }, []);

  const showNotif = useCallback((msg, type = "info") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  }, []);

  const getProvider = () => {
    if ("phantom" in window) {
      const p = window.phantom?.solana;
      if (p?.isPhantom) return p;
    }
    return null;
  };

  const connectWallet = useCallback(async () => {
    const provider = getProvider();
    if (!provider) {
      showNotif("Phantom wallet not found. Please install it.", "error");
      window.open("https://phantom.app/", "_blank");
      return;
    }
    try {
      const resp = await provider.connect();
      setWalletAddress(resp.publicKey.toString());
      showNotif("Wallet connected!", "success");
    } catch {
      showNotif("Connection cancelled.", "error");
    }
  }, [showNotif]);

  const disconnectWallet = useCallback(async () => {
    const provider = getProvider();
    if (provider) await provider.disconnect();
    setWalletAddress(null);
    showNotif("Wallet disconnected.");
  }, [showNotif]);

  useEffect(() => {
    const provider = getProvider();
    if (provider?.isConnected) {
      provider.connect({ onlyIfTrusted: true })
        .then((r) => setWalletAddress(r.publicKey.toString()))
        .catch(() => {});
    }
  }, []);

  const calcBuy  = useCallback((val, sT = sellToken, bT = buyToken) =>
    !val || isNaN(val) ? "" : (parseFloat(val) * PRICES[sT.symbol] / PRICES[bT.symbol]).toFixed(6),
    [sellToken, buyToken]);

  const calcSell = useCallback((val, sT = sellToken, bT = buyToken) =>
    !val || isNaN(val) ? "" : (parseFloat(val) * PRICES[bT.symbol] / PRICES[sT.symbol]).toFixed(6),
    [sellToken, buyToken]);

  const handleSellChange = useCallback((val) => { setSellAmount(val); setBuyAmount(calcBuy(val)); }, [calcBuy]);
  const handleBuyChange  = useCallback((val) => { setBuyAmount(val);  setSellAmount(calcSell(val)); }, [calcSell]);

  const handleSwapTokens = useCallback(() => {
    setRotating(true);
    setTimeout(() => setRotating(false), 420);
    const [prevSell, prevBuy] = [sellToken, buyToken];
    const [prevSellAmt, prevBuyAmt] = [sellAmount, buyAmount];
    setSellToken(prevBuy);
    setBuyToken(prevSell);
    setSellAmount(prevBuyAmt);
    setBuyAmount(prevSellAmt);
  }, [sellToken, buyToken, sellAmount, buyAmount]);

  const handleSwap = async () => {
    if (!walletAddress || !sellAmount || parseFloat(sellAmount) <= 0) return;
    setSwapping(true);
    await new Promise((r) => setTimeout(r, 2200));
    setSwapping(false);
    setSwapSuccess(true);
    showNotif(`Swapped ${sellAmount} ${sellToken.symbol} → ${buyAmount} ${buyToken.symbol}!`, "success");
    setTimeout(() => setSwapSuccess(false), 2000);
    setSellAmount(""); setBuyAmount("");
  };

  const shortAddr = walletAddress
    ? `${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)}`
    : null;

  const sellUSD = sellAmount ? (parseFloat(sellAmount) * PRICES[sellToken.symbol]).toFixed(2) : "0.00";
  const buyUSD  = buyAmount  ? (parseFloat(buyAmount)  * PRICES[buyToken.symbol]).toFixed(2)  : "0.00";
  const canSwap = walletAddress && sellAmount && parseFloat(sellAmount) > 0;
  const rate    = PRICES[sellToken.symbol] / PRICES[buyToken.symbol];

  return (
    <div className="app">
      <canvas id="stars-bg" className="stars-bg" />
      {notification && (
        <div className={`notification notification-${notification.type}`}>
          {notification.msg}
        </div>
      )}

      {/* ── HEADER ── */}
      <header className="header">
        <div className="logo">
          <div className="logo-icon">
            <img src="/logo.png" alt="Elix Swap Logo" className="logo-img" />
          </div>
          <span className="logo-text">ELIX SWAP</span>
        </div>
        <div className="header-actions">
          <a className="btn-twitter" href="https://twitter.com/elixswap" target="_blank" rel="noreferrer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
            Follow
          </a>
          <button className="btn-settings" onClick={() => setShowSettings(true)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
            SETTINGS
          </button>
          {walletAddress ? (
            <button className="btn-wallet connected" onClick={disconnectWallet}>
              <span className="wallet-dot" />
              {shortAddr}
            </button>
          ) : (
            <button className="btn-wallet" onClick={connectWallet}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 12V22H4V12"/><path d="M22 7H2v5h20V7z"/><path d="M12 22V7"/>
                <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/>
                <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>
              </svg>
              CONNECT WALLET
            </button>
          )}
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className="main">
        <div className="ca-pill">
          <span className="ca-label">CA:</span>
          <span className="ca-address">paste your contract address here</span>
          <button className="ca-copy" onClick={() => navigator.clipboard.writeText("paste your contract address here")}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
          </button>
        </div>

        <div className="info-banner">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span>Powered by Jupiter&nbsp;•&nbsp;Slippage: {slippage}%&nbsp;•&nbsp;Best rates guaranteed</span>
        </div>

        <div className="swap-card">

          {/* YOU SELL */}
          <div className="token-box">
            <label className="token-label">YOU SELL</label>
            <div className="token-row">
              <input
                className="amount-input"
                type="number"
                placeholder="0.0"
                value={sellAmount}
                onChange={(e) => handleSellChange(e.target.value)}
                min="0"
              />
              <button className="token-selector" onClick={() => setShowSellModal(true)}>
                <TokenLogo token={sellToken} size={30} />
                <span className="token-selector-symbol">{sellToken.symbol}</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
            </div>
            <div className="usd-value">≈ <strong>${sellUSD}</strong> USD</div>
          </div>

          {/* FLIP */}
          <div className="swap-arrow-wrap">
            <button
              className={`swap-arrow-btn ${rotating ? "rotating" : ""}`}
              onClick={handleSwapTokens}
              title="Flip tokens"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="17 1 21 5 17 9"/>
                <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
                <polyline points="7 23 3 19 7 15"/>
                <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
              </svg>
            </button>
          </div>

          {/* YOU BUY */}
          <div className="token-box token-box-buy">
            <label className="token-label">YOU BUY</label>
            <div className="token-row">
              <input
                className="amount-input"
                type="number"
                placeholder="0.0"
                value={buyAmount}
                onChange={(e) => handleBuyChange(e.target.value)}
                min="0"
              />
              <button className="token-selector" onClick={() => setShowBuyModal(true)}>
                <TokenLogo token={buyToken} size={30} />
                <span className="token-selector-symbol">{buyToken.symbol}</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>
            </div>
            <div className="usd-value">≈ <strong>${buyUSD}</strong> USD</div>
          </div>

          {/* RATE */}
          {sellAmount && buyAmount && (
            <div className="rate-info">
              <span>
                1 {sellToken.symbol} ≈{" "}
                {rate.toLocaleString(undefined, { maximumFractionDigits: 6 })} {buyToken.symbol}
              </span>
              <span className="rate-badge">Best Rate ✓</span>
            </div>
          )}

          {/* SWAP BUTTON */}
          <button
            className={`swap-btn ${canSwap ? "active" : ""} ${swapping ? "loading" : ""} ${swapSuccess ? "success" : ""}`}
            onClick={handleSwap}
            disabled={!canSwap || swapping}
          >
            {swapping ? (
              <span className="btn-inner"><span className="spinner" />SWAPPING...</span>
            ) : swapSuccess ? (
              "✓ SWAP COMPLETE!"
            ) : !walletAddress ? (
              "CONNECT WALLET TO SWAP"
            ) : !sellAmount || parseFloat(sellAmount) <= 0 ? (
              "ENTER AN AMOUNT"
            ) : (
              `SWAP ${sellToken.symbol} → ${buyToken.symbol}`
            )}
          </button>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <span>© 2026 ELIX SWAP • Powered by Jupiter & Solana</span>
        <div className="footer-links">
          <a href="https://jup.ag" target="_blank" rel="noreferrer">Jupiter</a>
          <a href="https://phantom.app" target="_blank" rel="noreferrer">Phantom</a>
          <a href="https://solscan.io" target="_blank" rel="noreferrer">Solscan</a>
          <a href="https://solana.com" target="_blank" rel="noreferrer">Solana</a>
        </div>
      </footer>

      {/* ── MODALS ── */}
      {showSellModal && (
        <TokenModal
          onClose={() => setShowSellModal(false)}
          onSelect={(t) => { setSellToken(t); setBuyAmount(calcBuy(sellAmount, t, buyToken)); }}
          excludeSymbol={buyToken.symbol}
        />
      )}
      {showBuyModal && (
        <TokenModal
          onClose={() => setShowBuyModal(false)}
          onSelect={(t) => { setBuyToken(t); setBuyAmount(calcBuy(sellAmount, sellToken, t)); }}
          excludeSymbol={sellToken.symbol}
        />
      )}
      {showSettings && (
        <SettingsModal
          slippage={slippage}
          setSlippage={setSlippage}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}