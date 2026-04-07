import { useState, useEffect, useRef } from "react";

// ✦ YOUR LIVE BACKEND URL
const API = "https://8c243c84-47a1-4719-838c-51f1ac49ae33-00-xz33xdydsxq7.spock.replit.dev";

const PLATFORM_META = {
  instagram: { label: "Instagram", color: "#E1306C", bg: "#1a0a10", icon: "📸" },
  twitter:   { label: "Twitter / X", color: "#1DA1F2", bg: "#060f1a", icon: "✦" },
  youtube:   { label: "YouTube", color: "#FF0000", bg: "#1a0000", icon: "▶" },
  facebook:  { label: "Facebook", color: "#1877F2", bg: "#060f1a", icon: "ƒ" },
  threads:   { label: "Threads", color: "#aaaaaa", bg: "#111", icon: "⊕" },
  linkedin:  { label: "LinkedIn", color: "#0A66C2", bg: "#060d1a", icon: "in" },
  naukri:    { label: "Naukri", color: "#FF7555", bg: "#1a0d09", icon: "N" },
};

export default function FameFinder() {
  const [query, setQuery]       = useState("");
  const [results, setResults]   = useState([]);
  const [trending, setTrending] = useState([]);
  const [selected, setSelected] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError]       = useState("");
  const [animIn, setAnimIn]     = useState(false);
  const inputRef = useRef(null);

  // Load trending on mount
  useEffect(() => {
    setTimeout(() => setAnimIn(true), 100);
    fetchTrending();
  }, []);

  const fetchTrending = async () => {
    try {
      const res = await fetch(`${API}/api/celebrities/trending`);
      const data = await res.json();
      if (data.success) setTrending(data.results);
    } catch (err) {
      console.error("Trending fetch failed:", err);
    }
  };

  const doSearch = async (q) => {
    const trimmed = q.trim();
    if (!trimmed || trimmed.length < 2) return;

    setLoading(true);
    setAiLoading(false);
    setError("");
    setSearched(true);
    setSelected(null);
    setResults([]);

    // Show AI loading message after 2 seconds if still loading
    const aiTimer = setTimeout(() => setAiLoading(true), 2000);

    try {
      const res = await fetch(`${API}/api/celebrities/search?q=${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      clearTimeout(aiTimer);
      setAiLoading(false);

      if (data.success) {
        setResults(data.results);
        if (data.results.length === 0) setError("No results found. Try a different name.");
      } else {
        setError(data.message || "Something went wrong.");
      }
    } catch (err) {
      clearTimeout(aiTimer);
      setAiLoading(false);
      setError("Could not connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter") doSearch(query);
  };

  const reset = () => {
    setQuery(""); setResults([]); setSearched(false);
    setSelected(null); setError(""); setLoading(false); setAiLoading(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const platformList = (celeb) =>
    Object.entries(celeb.platforms || {}).filter(([, v]) => v !== null);

  return (
    <div style={s.root}>
      <style>{css}</style>
      <div style={s.grain} />

      {/* Header */}
      <header style={s.header}>
        <button onClick={reset} style={s.logo}>
          <span style={s.logoAccent}>✦</span> FameFinder
        </button>
        <nav style={s.nav}>
          <span style={s.navLink}>Trending</span>
          <span style={s.navLink}>Categories</span>
          <span style={s.navLink}>Submit</span>
        </nav>
      </header>

      <main style={s.main}>

        {/* HERO */}
        {!searched && (
          <section className={animIn ? "fadein" : ""} style={s.hero}>
            <p style={s.eyebrow}>✦ THE CELEBRITY SOCIAL DIRECTORY</p>
            <h1 style={s.headline}>
              Find Anyone,<br />
              <span style={s.accent}>Everywhere.</span>
            </h1>
            <p style={s.subline}>
              Search any celebrity and instantly see all their social media profiles in one place. Powered by AI.
            </p>
          </section>
        )}

        {/* SEARCH BAR */}
        <div style={{
          ...s.searchWrap,
          position: searched ? "sticky" : "relative",
          top: searched ? 0 : "auto",
          background: searched ? "rgba(8,6,14,0.95)" : "transparent",
          padding: searched ? "16px 20px" : "0",
          backdropFilter: searched ? "blur(16px)" : "none",
          zIndex: 100,
        }}>
          <div style={s.searchRow}>
            <span style={s.searchIcon}>⌕</span>
            <input
              ref={inputRef}
              style={s.input}
              placeholder="Search any celebrity…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKey}
            />
            {query && <button style={s.clearBtn} onClick={() => setQuery("")}>✕</button>}
            <button style={s.searchBtn} onClick={() => doSearch(query)}>
              {loading ? "…" : "Search"}
            </button>
          </div>

          {!searched && (
            <div style={s.trendRow}>
              <span style={s.trendLabel}>Trending:</span>
              {trending.slice(0, 4).map((t) => (
                <button key={t._id} style={s.pill} className="pill"
                  onClick={() => { setQuery(t.name); doSearch(t.name); }}>
                  {t.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div style={s.loadingWrap}>
            <div style={s.spinner} className="spin" />
            {aiLoading ? (
              <div>
                <p style={s.loadingText}>🤖 Not in database — asking Gemini AI…</p>
                <p style={s.loadingSubtext}>Searching the web for profiles. This takes ~5 seconds.</p>
              </div>
            ) : (
              <p style={s.loadingText}>Searching database…</p>
            )}
          </div>
        )}

        {/* ERROR */}
        {error && !loading && (
          <div style={s.empty}>
            <p style={s.emptyIcon}>🔍</p>
            <p style={s.emptyTitle}>{error}</p>
            <button style={s.searchBtn} onClick={reset}>← Back</button>
          </div>
        )}

        {/* RESULTS LIST */}
        {searched && !loading && !selected && results.length > 0 && (
          <section style={s.resultsSection}>
            <p style={s.resultCount}>{results.length} result{results.length > 1 ? "s" : ""} found</p>
            <div style={s.grid}>
              {results.map((celeb, i) => (
                <button key={celeb._id || i}
                  style={{ ...s.card, animationDelay: `${i * 80}ms` }}
                  className="card"
                  onClick={() => setSelected(celeb)}>
                  <img src={celeb.avatar} alt={celeb.name} style={s.cardAvatar} />
                  <div style={s.cardBody}>
                    <h3 style={s.cardName}>{celeb.name}</h3>
                    <p style={s.cardMeta}>{celeb.category} · {celeb.country}</p>
                    <p style={s.cardBio}>{celeb.bio}</p>
                    <div style={s.platformPills}>
                      {platformList(celeb).map(([key]) => (
                        <span key={key} style={{
                          ...s.pformPill,
                          color: PLATFORM_META[key]?.color,
                          border: `1px solid ${PLATFORM_META[key]?.color}33`
                        }}>
                          {PLATFORM_META[key]?.icon}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div style={s.cardReach}>
                    <span style={s.reachNum}>{celeb.totalReach}</span>
                    <span style={s.reachLabel}>total reach</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* PROFILE PAGE */}
        {selected && (
          <section style={s.profileSection} className="fadein">
            <button style={s.backBtn} onClick={() => setSelected(null)}>← Back to results</button>

            <div style={s.profileHeader}>
              <div style={s.profileAvatarWrap}>
                <img src={selected.avatar} alt={selected.name} style={s.profileAvatar} />
                <div style={s.profileGlow} />
              </div>
              <div style={s.profileInfo}>
                <span style={s.profileCategory}>{selected.category} · {selected.country}</span>
                <h2 style={s.profileName}>{selected.name}</h2>
                <p style={s.profileBio}>{selected.bio}</p>
                <div style={s.reachBadge}>
                  <span style={s.reachBadgeNum}>{selected.totalReach}</span>
                  <span style={s.reachBadgeLabel}>Combined Reach</span>
                </div>
                {selected.submittedBy === "gemini-ai" && (
                  <p style={s.aiTag}>🤖 Found by Gemini AI</p>
                )}
              </div>
            </div>

            <h3 style={s.platformsTitle}>Social Profiles</h3>
            <div style={s.platformGrid}>
              {Object.entries(selected.platforms || {}).map(([key, val], i) => {
                const meta = PLATFORM_META[key];
                if (!meta) return null;
                return (
                  <div key={key} className="platform-card" style={{
                    ...s.platformCard,
                    background: val ? meta.bg : "#0d0d0d",
                    borderColor: val ? `${meta.color}33` : "#1a1a1a",
                    opacity: val ? 1 : 0.35,
                    animationDelay: `${i * 60}ms`,
                  }}>
                    <div style={{ ...s.platformIcon, color: val ? meta.color : "#333" }}>
                      {meta.icon}
                    </div>
                    <div style={s.platformInfo}>
                      <p style={{ ...s.platformName, color: val ? meta.color : "#555" }}>{meta.label}</p>
                      {val ? (
                        <>
                          <p style={s.platformHandle}>
                            {val.handle} {val.verified && <span style={s.verifiedBadge}>✓</span>}
                          </p>
                          <p style={s.platformFollowers}>{val.followers} followers</p>
                        </>
                      ) : (
                        <p style={s.platformHandle}>Not found</p>
                      )}
                    </div>
                    {val && (
                      <a href={val.url} target="_blank" rel="noreferrer"
                        style={{ ...s.visitBtn, borderColor: `${meta.color}55`, color: meta.color }}>
                        Visit →
                      </a>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={s.suggestBox}>
              <p style={s.suggestText}>🔗 Missing a profile or found incorrect info?</p>
              <button style={s.suggestBtn}>Suggest a correction</button>
            </div>
          </section>
        )}

        {/* TRENDING SECTION ON HOME */}
        {!searched && trending.length > 0 && (
          <section className={animIn ? "fadein" : ""} style={{ ...s.trendingSection, transitionDelay: "0.2s" }}>
            <h2 style={s.sectionTitle}>🔥 Trending Now</h2>
            <div style={s.trendGrid}>
              {trending.slice(0, 4).map((c, i) => (
                <button key={c._id} className="card"
                  style={{ ...s.trendCard, animationDelay: `${200 + i * 80}ms` }}
                  onClick={() => { setResults([c]); setSearched(true); setSelected(c); }}>
                  <img src={c.avatar} alt={c.name} style={s.trendAvatar} />
                  <p style={s.trendName}>{c.name}</p>
                  <p style={s.trendCat}>{c.category}</p>
                  <p style={s.trendReach}>{c.totalReach}</p>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer style={s.footer}>
        <span style={s.footerLogo}>✦ FameFinder</span>
        <span style={s.footerText}>The Celebrity Social Directory · 2026</span>
      </footer>
    </div>
  );
}

const s = {
  root: { minHeight: "100vh", background: "#08060e", color: "#f0ece8", fontFamily: "'Georgia', 'Times New Roman', serif", position: "relative", overflowX: "hidden" },
  grain: { position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E")`, opacity: 0.4 },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 40px", borderBottom: "1px solid #1e1a28", position: "sticky", top: 0, background: "rgba(8,6,14,0.9)", backdropFilter: "blur(12px)", zIndex: 200 },
  logo: { background: "none", border: "none", color: "#f0ece8", fontSize: "22px", fontWeight: "700", cursor: "pointer", letterSpacing: "-0.5px", fontFamily: "'Georgia', serif" },
  logoAccent: { color: "#d4af37", marginRight: "6px" },
  nav: { display: "flex", gap: "28px" },
  navLink: { color: "#888", fontSize: "13px", cursor: "pointer", letterSpacing: "0.08em", textTransform: "uppercase" },
  main: { maxWidth: "900px", margin: "0 auto", padding: "0 24px 80px", position: "relative", zIndex: 1 },
  hero: { textAlign: "center", padding: "70px 0 40px", opacity: 0, transform: "translateY(24px)", transition: "all 0.7s cubic-bezier(.4,0,.2,1)" },
  eyebrow: { fontSize: "11px", letterSpacing: "0.2em", color: "#d4af37", textTransform: "uppercase", marginBottom: "20px" },
  headline: { fontSize: "clamp(48px, 8vw, 80px)", fontWeight: "700", lineHeight: 1.05, margin: "0 0 20px", letterSpacing: "-2px" },
  accent: { color: "#d4af37", fontStyle: "italic" },
  subline: { fontSize: "17px", color: "#888", maxWidth: "500px", margin: "0 auto 40px", lineHeight: 1.6 },
  searchWrap: { transition: "all 0.4s ease" },
  searchRow: { display: "flex", alignItems: "center", background: "#13101e", border: "1px solid #2e2840", borderRadius: "14px", padding: "6px 6px 6px 18px", boxShadow: "0 0 40px rgba(212,175,55,0.06)" },
  searchIcon: { fontSize: "20px", color: "#555", marginRight: "10px" },
  input: { flex: 1, background: "none", border: "none", outline: "none", color: "#f0ece8", fontSize: "17px", fontFamily: "'Georgia', serif", padding: "10px 0" },
  clearBtn: { background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: "16px", padding: "0 12px" },
  searchBtn: { background: "#d4af37", color: "#08060e", border: "none", borderRadius: "10px", padding: "12px 24px", fontWeight: "700", fontSize: "14px", cursor: "pointer", letterSpacing: "0.04em", fontFamily: "inherit" },
  trendRow: { display: "flex", alignItems: "center", gap: "10px", marginTop: "16px", flexWrap: "wrap" },
  trendLabel: { fontSize: "12px", color: "#555", letterSpacing: "0.08em", textTransform: "uppercase" },
  pill: { background: "none", border: "1px solid #2e2840", borderRadius: "999px", color: "#aaa", fontSize: "13px", padding: "6px 14px", cursor: "pointer", fontFamily: "'Georgia', serif", transition: "all 0.2s" },
  loadingWrap: { display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", padding: "60px 0" },
  spinner: { width: "40px", height: "40px", border: "3px solid #1e1a28", borderTop: "3px solid #d4af37", borderRadius: "50%" },
  loadingText: { color: "#d4af37", fontSize: "16px", textAlign: "center", margin: 0 },
  loadingSubtext: { color: "#666", fontSize: "13px", textAlign: "center", margin: "6px 0 0" },
  resultsSection: { paddingTop: "28px" },
  resultCount: { color: "#555", fontSize: "13px", marginBottom: "20px", letterSpacing: "0.05em" },
  grid: { display: "flex", flexDirection: "column", gap: "14px" },
  card: { display: "flex", alignItems: "center", gap: "20px", background: "#0f0c18", border: "1px solid #1e1a28", borderRadius: "16px", padding: "20px 24px", cursor: "pointer", textAlign: "left", width: "100%", transition: "all 0.25s", animation: "fadeUp 0.4s ease both" },
  cardAvatar: { width: "68px", height: "68px", borderRadius: "50%", objectFit: "cover", flexShrink: 0, border: "2px solid #2e2840" },
  cardBody: { flex: 1 },
  cardName: { fontSize: "19px", fontWeight: "700", margin: "0 0 4px", letterSpacing: "-0.3px" },
  cardMeta: { fontSize: "12px", color: "#d4af37", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "6px" },
  cardBio: { fontSize: "14px", color: "#777", margin: "0 0 10px", lineHeight: 1.5 },
  platformPills: { display: "flex", gap: "6px", flexWrap: "wrap" },
  pformPill: { fontSize: "13px", padding: "3px 10px", borderRadius: "999px" },
  cardReach: { display: "flex", flexDirection: "column", alignItems: "flex-end", flexShrink: 0 },
  reachNum: { fontSize: "24px", fontWeight: "700", color: "#d4af37", letterSpacing: "-1px" },
  reachLabel: { fontSize: "11px", color: "#555", textTransform: "uppercase", letterSpacing: "0.08em" },
  empty: { textAlign: "center", padding: "80px 0" },
  emptyIcon: { fontSize: "48px", marginBottom: "16px" },
  emptyTitle: { fontSize: "22px", fontWeight: "700", marginBottom: "24px" },
  profileSection: { paddingTop: "28px" },
  backBtn: { background: "none", border: "none", color: "#d4af37", cursor: "pointer", fontSize: "14px", marginBottom: "28px", padding: "0", fontFamily: "'Georgia', serif" },
  profileHeader: { display: "flex", gap: "32px", alignItems: "flex-start", marginBottom: "48px", flexWrap: "wrap" },
  profileAvatarWrap: { position: "relative", flexShrink: 0 },
  profileAvatar: { width: "120px", height: "120px", borderRadius: "50%", objectFit: "cover", border: "3px solid #d4af37", position: "relative", zIndex: 1 },
  profileGlow: { position: "absolute", inset: "-10px", borderRadius: "50%", background: "radial-gradient(circle, rgba(212,175,55,0.15) 0%, transparent 70%)", zIndex: 0 },
  profileInfo: { flex: 1 },
  profileCategory: { fontSize: "12px", color: "#d4af37", textTransform: "uppercase", letterSpacing: "0.12em" },
  profileName: { fontSize: "42px", fontWeight: "700", margin: "6px 0 12px", letterSpacing: "-1px" },
  profileBio: { color: "#888", lineHeight: 1.6, fontSize: "15px", marginBottom: "20px" },
  reachBadge: { display: "inline-flex", alignItems: "center", gap: "10px", background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: "999px", padding: "8px 18px" },
  reachBadgeNum: { fontSize: "22px", fontWeight: "700", color: "#d4af37" },
  reachBadgeLabel: { fontSize: "12px", color: "#888", textTransform: "uppercase", letterSpacing: "0.08em" },
  aiTag: { marginTop: "12px", fontSize: "12px", color: "#666", fontStyle: "italic" },
  platformsTitle: { fontSize: "14px", color: "#555", textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: "18px" },
  platformGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: "14px", marginBottom: "40px" },
  platformCard: { border: "1px solid", borderRadius: "14px", padding: "18px 20px", display: "flex", flexDirection: "column", gap: "8px", animation: "fadeUp 0.4s ease both", transition: "transform 0.2s" },
  platformIcon: { fontSize: "22px", fontWeight: "700" },
  platformInfo: { flex: 1 },
  platformName: { fontSize: "13px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px" },
  platformHandle: { fontSize: "14px", color: "#ccc", margin: "0 0 2px" },
  platformFollowers: { fontSize: "12px", color: "#666" },
  verifiedBadge: { color: "#d4af37", fontSize: "11px" },
  visitBtn: { border: "1px solid", borderRadius: "8px", background: "none", fontSize: "12px", padding: "6px 12px", cursor: "pointer", textDecoration: "none", display: "inline-block", marginTop: "6px", fontFamily: "'Georgia', serif", alignSelf: "flex-start" },
  suggestBox: { background: "#0f0c18", border: "1px solid #1e1a28", borderRadius: "14px", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" },
  suggestText: { color: "#888", fontSize: "14px", margin: 0 },
  suggestBtn: { background: "none", border: "1px solid #2e2840", color: "#d4af37", borderRadius: "8px", padding: "8px 18px", cursor: "pointer", fontSize: "13px", fontFamily: "'Georgia', serif" },
  trendingSection: { marginTop: "60px", opacity: 0, transform: "translateY(24px)", transition: "all 0.7s cubic-bezier(.4,0,.2,1)" },
  sectionTitle: { fontSize: "20px", fontWeight: "700", marginBottom: "20px", letterSpacing: "-0.3px" },
  trendGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: "14px" },
  trendCard: { background: "#0f0c18", border: "1px solid #1e1a28", borderRadius: "16px", padding: "20px", textAlign: "center", cursor: "pointer", transition: "all 0.25s", animation: "fadeUp 0.5s ease both", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" },
  trendAvatar: { width: "60px", height: "60px", borderRadius: "50%", objectFit: "cover", border: "2px solid #2e2840", marginBottom: "6px" },
  trendName: { fontSize: "15px", fontWeight: "700", margin: 0, color: "#f0ece8" },
  trendCat: { fontSize: "12px", color: "#d4af37", textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 },
  trendReach: { fontSize: "13px", color: "#555", margin: 0 },
  footer: { borderTop: "1px solid #1e1a28", padding: "24px 40px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", zIndex: 1 },
  footerLogo: { color: "#d4af37", fontSize: "16px", fontWeight: "700" },
  footerText: { color: "#444", fontSize: "12px", letterSpacing: "0.06em" },
};

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #08060e; }
  .fadein { opacity: 1 !important; transform: translateY(0) !important; }
  .card:hover { transform: translateY(-2px); border-color: #2e2840 !important; background: #13101e !important; }
  .pill:hover { border-color: #d4af37; color: #d4af37; }
  .platform-card:hover { transform: translateY(-2px); }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  .spin { animation: spin 0.8s linear infinite; }
  input::placeholder { color: #444; }
  button:focus { outline: none; }
  a { text-decoration: none; }
`;
