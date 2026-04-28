import { useState, useEffect, useRef } from "react";

const TEMPLATES = [
  {
    id: "social",
    icon: "📱",
    label: "Social Caption",
    desc: "Instagram, TikTok, LinkedIn",
    prompt: (input) =>
      `Write 3 engaging social media captions for the following product/service. Each caption should have a different tone (professional, casual, bold). Include relevant hashtags. Keep each under 280 characters.\n\nProduct/Service: ${input}`,
  },
  {
    id: "email",
    icon: "✉️",
    label: "Email Copy",
    desc: "Sales, newsletters, cold outreach",
    prompt: (input) =>
      `Write a compelling marketing email for the following product/service. Include a subject line, preview text, body copy with a clear CTA. Keep it concise and persuasive.\n\nProduct/Service: ${input}`,
  },
  {
    id: "ad",
    icon: "🎯",
    label: "Ad Copy",
    desc: "Google, Facebook, display ads",
    prompt: (input) =>
      `Write 3 ad copy variations for the following product/service. For each, provide: Headline (max 30 chars), Description (max 90 chars), and a Call-to-Action. Make them punchy and conversion-focused.\n\nProduct/Service: ${input}`,
  },
  {
    id: "landing",
    icon: "🖥️",
    label: "Landing Page",
    desc: "Hero sections, features, CTAs",
    prompt: (input) =>
      `Write landing page copy for the following product/service. Include: 1) A powerful headline + subheadline, 2) Three feature highlights with short descriptions, 3) A testimonial-style quote, 4) A final CTA section. Make it conversion-optimized.\n\nProduct/Service: ${input}`,
  },
  {
    id: "product",
    icon: "🏷️",
    label: "Product Description",
    desc: "E-commerce, Amazon, Shopify",
    prompt: (input) =>
      `Write a compelling product description for the following item. Include: a catchy title, a short hook paragraph, 5 bullet-point features/benefits, and a closing persuasion line. Optimize for e-commerce conversion.\n\nProduct: ${input}`,
  },
  {
    id: "blog",
    icon: "📝",
    label: "Blog Outline",
    desc: "SEO-optimized article structure",
    prompt: (input) =>
      `Create a detailed blog post outline for the following topic. Include: a compelling title, meta description (155 chars), 5-7 H2 sections with brief descriptions of what each covers, 3 suggested internal/external link topics, and a conclusion CTA. Optimize for SEO.\n\nTopic: ${input}`,
  },
];

const TONES = ["Professional", "Casual", "Bold", "Witty", "Luxury", "Minimal"];

export default function AICopyStudio() {
  const [selected, setSelected] = useState(null);
  const [input, setInput] = useState("");
  const [tone, setTone] = useState("Professional");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [genCount, setGenCount] = useState(0);
  const outputRef = useRef(null);

  const FREE_LIMIT = 5;

  useEffect(() => {
    if (output && outputRef.current) {
      outputRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [output]);

  const generate = async () => {
    if (!selected || !input.trim()) return;
    if (genCount >= FREE_LIMIT) {
      setError("Free limit reached! Upgrade to Pro for unlimited generations.");
      return;
    }
    setLoading(true);
    setError("");
    setOutput("");
    setCopied(false);

    const template = TEMPLATES.find((t) => t.id === selected);
    const fullPrompt = `${template.prompt(input)}\n\nTone: ${tone}\n\nIMPORTANT: Return ONLY the copy, no meta-commentary.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: fullPrompt }],
        }),
      });

      const data = await response.json();
      if (data.error) {
        setError(data.error.message || "Something went wrong.");
      } else {
        const text = data.content
          .map((c) => (c.type === "text" ? c.text : ""))
          .join("\n");
        setOutput(text);
        setGenCount((c) => c + 1);
        setHistory((h) => [
          { template: template.label, tone, input, output: text, time: new Date().toLocaleTimeString() },
          ...h.slice(0, 19),
        ]);
      }
    } catch (e) {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const remaining = Math.max(0, FREE_LIMIT - genCount);

  return (
    <div style={styles.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,500;0,9..40,700&family=Playfair+Display:wght@700;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }
        @keyframes shimmer { 0% { background-position: -400px 0; } 100% { background-position: 400px 0; } }
        @keyframes gradientMove { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        .tmpl-card { transition: all .2s ease; cursor: pointer; border: 2px solid transparent; }
        .tmpl-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,.12); }
        .tmpl-card.active { border-color: #1a1a2e; background: #1a1a2e !important; color: #fff !important; }
        .tmpl-card.active .tmpl-desc { color: rgba(255,255,255,.6) !important; }
        .tone-btn { transition: all .15s ease; cursor: pointer; border: 1.5px solid #ddd; }
        .tone-btn:hover { border-color: #1a1a2e; background: #f0f0f5; }
        .tone-btn.active { background: #1a1a2e; color: #fff; border-color: #1a1a2e; }
        .gen-btn { transition: all .2s ease; cursor: pointer; }
        .gen-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(26,26,46,.3); }
        .gen-btn:disabled { opacity: .5; cursor: not-allowed; }
        .history-btn { transition: all .15s ease; cursor: pointer; }
        .history-btn:hover { background: #f5f5f8; }
      `}</style>

      {/* HEADER */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div>
            <h1 style={styles.logo}>
              <span style={styles.logoAccent}>⚡</span> CopyForge
            </h1>
            <p style={styles.tagline}>AI-powered copy that converts</p>
          </div>
          <div style={styles.headerRight}>
            <div style={styles.creditBadge}>
              <span style={styles.creditNum}>{remaining}</span>
              <span style={styles.creditLabel}>free left</span>
            </div>
            <button
              onClick={() => setShowHistory(!showHistory)}
              style={styles.historyToggle}
              className="history-btn"
            >
              {showHistory ? "✕ Close" : "📋 History"}
            </button>
          </div>
        </div>
      </header>

      <main style={styles.main}>
        {/* HISTORY PANEL */}
        {showHistory && (
          <div style={styles.historyPanel}>
            <h3 style={styles.historyTitle}>Generation History</h3>
            {history.length === 0 ? (
              <p style={styles.historyEmpty}>No generations yet. Start creating!</p>
            ) : (
              history.map((h, i) => (
                <div
                  key={i}
                  style={styles.historyItem}
                  className="history-btn"
                  onClick={() => {
                    setOutput(h.output);
                    setShowHistory(false);
                  }}
                >
                  <div style={styles.historyItemHeader}>
                    <span style={styles.historyType}>{h.template}</span>
                    <span style={styles.historyTone}>{h.tone}</span>
                    <span style={styles.historyTime}>{h.time}</span>
                  </div>
                  <p style={styles.historyPreview}>
                    {h.input.slice(0, 60)}
                    {h.input.length > 60 ? "…" : ""}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* STEP 1 — TEMPLATE */}
        <section style={styles.section}>
          <div style={styles.stepBadge}>1</div>
          <h2 style={styles.sectionTitle}>What do you need?</h2>
          <div style={styles.templateGrid}>
            {TEMPLATES.map((t) => (
              <div
                key={t.id}
                className={`tmpl-card ${selected === t.id ? "active" : ""}`}
                style={styles.templateCard}
                onClick={() => setSelected(t.id)}
              >
                <span style={styles.templateIcon}>{t.icon}</span>
                <strong style={styles.templateLabel}>{t.label}</strong>
                <span className="tmpl-desc" style={styles.templateDesc}>
                  {t.desc}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* STEP 2 — INPUT */}
        {selected && (
          <section style={{ ...styles.section, animation: "fadeUp .4s ease" }}>
            <div style={styles.stepBadge}>2</div>
            <h2 style={styles.sectionTitle}>Describe your product or service</h2>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. A mobile app that helps freelancers track time and send invoices automatically..."
              style={styles.textarea}
              rows={4}
            />

            <h3 style={styles.toneTitle}>Tone</h3>
            <div style={styles.toneRow}>
              {TONES.map((t) => (
                <button
                  key={t}
                  className={`tone-btn ${tone === t ? "active" : ""}`}
                  style={styles.toneBtn}
                  onClick={() => setTone(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              className="gen-btn"
              style={styles.generateBtn}
              onClick={generate}
              disabled={loading || !input.trim()}
            >
              {loading ? (
                <span style={{ animation: "pulse 1.2s infinite" }}>Generating…</span>
              ) : (
                "⚡ Generate Copy"
              )}
            </button>
          </section>
        )}

        {/* ERROR */}
        {error && (
          <div style={styles.errorBox}>
            <span style={styles.errorIcon}>⚠️</span>
            <span>{error}</span>
            {genCount >= FREE_LIMIT && (
              <button style={styles.upgradeBtn}>Upgrade to Pro — $19/mo</button>
            )}
          </div>
        )}

        {/* OUTPUT */}
        {output && (
          <section ref={outputRef} style={{ ...styles.outputSection, animation: "fadeUp .5s ease" }}>
            <div style={styles.outputHeader}>
              <h2 style={styles.outputTitle}>Your Copy</h2>
              <button onClick={copyToClipboard} style={styles.copyBtn} className="gen-btn">
                {copied ? "✓ Copied!" : "📋 Copy"}
              </button>
            </div>
            <div style={styles.outputBox}>
              <pre style={styles.outputText}>{output}</pre>
            </div>
          </section>
        )}

        {/* UPGRADE CTA */}
        <section style={styles.ctaSection}>
          <div style={styles.ctaCard}>
            <h2 style={styles.ctaTitle}>Go Pro</h2>
            <p style={styles.ctaDesc}>
              Unlimited generations · Priority speed · Brand voice presets · Team seats · API access
            </p>
            <div style={styles.ctaPricing}>
              <span style={styles.ctaPrice}>$19</span>
              <span style={styles.ctaPer}>/month</span>
            </div>
            <button style={styles.ctaBtn} className="gen-btn">
              Start Free Trial →
            </button>
            <p style={styles.ctaNote}>7-day free trial · Cancel anytime</p>
          </div>
        </section>
      </main>

      <footer style={styles.footer}>
        <p>CopyForge © 2026 · Powered by AI · Built for creators & businesses</p>
      </footer>
    </div>
  );
}

const styles = {
  root: {
    fontFamily: "'DM Sans', sans-serif",
    background: "#FAFAF8",
    minHeight: "100vh",
    color: "#1a1a2e",
  },
  header: {
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
    backgroundSize: "200% 200%",
    animation: "gradientMove 8s ease infinite",
    padding: "24px 0",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  headerInner: {
    maxWidth: 900,
    margin: "0 auto",
    padding: "0 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 28,
    fontWeight: 900,
    color: "#fff",
    letterSpacing: "-0.5px",
  },
  logoAccent: { fontSize: 24 },
  tagline: {
    color: "rgba(255,255,255,.55)",
    fontSize: 13,
    marginTop: 2,
    fontWeight: 300,
  },
  headerRight: { display: "flex", alignItems: "center", gap: 12 },
  creditBadge: {
    background: "rgba(255,255,255,.12)",
    borderRadius: 20,
    padding: "6px 14px",
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  creditNum: {
    color: "#e2b340",
    fontWeight: 700,
    fontSize: 18,
  },
  creditLabel: {
    color: "rgba(255,255,255,.6)",
    fontSize: 12,
    fontWeight: 300,
  },
  historyToggle: {
    background: "rgba(255,255,255,.1)",
    color: "#fff",
    border: "1px solid rgba(255,255,255,.15)",
    borderRadius: 8,
    padding: "8px 14px",
    fontSize: 13,
    fontFamily: "'DM Sans', sans-serif",
  },
  main: {
    maxWidth: 900,
    margin: "0 auto",
    padding: "32px 24px 60px",
  },
  historyPanel: {
    background: "#fff",
    borderRadius: 14,
    padding: 24,
    marginBottom: 28,
    boxShadow: "0 2px 12px rgba(0,0,0,.06)",
    animation: "fadeUp .3s ease",
  },
  historyTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 18,
    marginBottom: 16,
  },
  historyEmpty: { color: "#888", fontSize: 14 },
  historyItem: {
    padding: "12px 14px",
    borderRadius: 8,
    marginBottom: 6,
    borderBottom: "1px solid #f0f0f0",
  },
  historyItemHeader: { display: "flex", gap: 8, alignItems: "center", marginBottom: 4 },
  historyType: {
    background: "#1a1a2e",
    color: "#fff",
    fontSize: 11,
    padding: "2px 8px",
    borderRadius: 4,
    fontWeight: 500,
  },
  historyTone: { fontSize: 11, color: "#888" },
  historyTime: { fontSize: 11, color: "#bbb", marginLeft: "auto" },
  historyPreview: { fontSize: 13, color: "#555", lineHeight: 1.4 },
  section: {
    position: "relative",
    marginBottom: 36,
  },
  stepBadge: {
    position: "absolute",
    top: -8,
    left: -8,
    width: 28,
    height: 28,
    borderRadius: "50%",
    background: "#1a1a2e",
    color: "#e2b340",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 13,
    fontWeight: 700,
    zIndex: 2,
  },
  sectionTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 18,
    paddingLeft: 28,
  },
  templateGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(155px, 1fr))",
    gap: 12,
  },
  templateCard: {
    background: "#fff",
    borderRadius: 12,
    padding: "18px 14px",
    display: "flex",
    flexDirection: "column",
    gap: 6,
    boxShadow: "0 1px 4px rgba(0,0,0,.05)",
  },
  templateIcon: { fontSize: 26 },
  templateLabel: { fontSize: 14, fontWeight: 600 },
  templateDesc: { fontSize: 11, color: "#888", lineHeight: 1.3 },
  textarea: {
    width: "100%",
    border: "2px solid #e8e8ec",
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    fontFamily: "'DM Sans', sans-serif",
    resize: "vertical",
    outline: "none",
    lineHeight: 1.6,
    background: "#fff",
    transition: "border-color .2s",
  },
  toneTitle: {
    fontSize: 14,
    fontWeight: 600,
    margin: "18px 0 10px",
    color: "#555",
  },
  toneRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  toneBtn: {
    background: "#fff",
    borderRadius: 20,
    padding: "7px 16px",
    fontSize: 13,
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 500,
  },
  generateBtn: {
    background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
    color: "#fff",
    border: "none",
    borderRadius: 12,
    padding: "16px 40px",
    fontSize: 16,
    fontWeight: 700,
    fontFamily: "'DM Sans', sans-serif",
    width: "100%",
  },
  errorBox: {
    background: "#fff3f3",
    border: "1px solid #ffcdd2",
    borderRadius: 12,
    padding: 18,
    marginBottom: 24,
    display: "flex",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    fontSize: 14,
    color: "#c62828",
  },
  errorIcon: { fontSize: 18 },
  upgradeBtn: {
    background: "#1a1a2e",
    color: "#e2b340",
    border: "none",
    borderRadius: 8,
    padding: "8px 18px",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    marginLeft: "auto",
  },
  outputSection: {
    marginBottom: 36,
  },
  outputHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  outputTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 22,
    fontWeight: 700,
  },
  copyBtn: {
    background: "#1a1a2e",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "8px 18px",
    fontSize: 13,
    fontWeight: 500,
    fontFamily: "'DM Sans', sans-serif",
  },
  outputBox: {
    background: "#fff",
    borderRadius: 14,
    padding: 24,
    boxShadow: "0 2px 16px rgba(0,0,0,.06)",
    border: "1px solid #eee",
  },
  outputText: {
    whiteSpace: "pre-wrap",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 14.5,
    lineHeight: 1.75,
    color: "#2a2a3e",
  },
  ctaSection: {
    marginTop: 20,
  },
  ctaCard: {
    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)",
    borderRadius: 20,
    padding: "40px 32px",
    textAlign: "center",
    color: "#fff",
  },
  ctaTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 32,
    fontWeight: 900,
    marginBottom: 12,
    color: "#e2b340",
  },
  ctaDesc: {
    fontSize: 14,
    color: "rgba(255,255,255,.7)",
    lineHeight: 1.6,
    maxWidth: 420,
    margin: "0 auto 20px",
  },
  ctaPricing: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "center",
    gap: 4,
    marginBottom: 20,
  },
  ctaPrice: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 48,
    fontWeight: 900,
  },
  ctaPer: {
    fontSize: 16,
    color: "rgba(255,255,255,.5)",
  },
  ctaBtn: {
    background: "#e2b340",
    color: "#1a1a2e",
    border: "none",
    borderRadius: 12,
    padding: "16px 48px",
    fontSize: 16,
    fontWeight: 700,
    fontFamily: "'DM Sans', sans-serif",
    marginBottom: 12,
  },
  ctaNote: {
    fontSize: 12,
    color: "rgba(255,255,255,.4)",
  },
  footer: {
    textAlign: "center",
    padding: "24px",
    fontSize: 12,
    color: "#aaa",
    borderTop: "1px solid #eee",
  },
};
