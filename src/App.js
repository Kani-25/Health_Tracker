import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

// ─── ALL BADGES ───────────────────────────────────────────────────────────────
const ALL_BADGES = [
  { id: "hydration_starter",   icon: "🥇", name: "Hydration Starter",   desc: "Drink 2L of water in a day" },
  { id: "consistency_builder", icon: "🔥", name: "Consistency Builder",  desc: "Achieve a 3-day streak" },
  { id: "hydration_hero",      icon: "🏆", name: "Hydration Hero",       desc: "Hit hydration goal 9 days" },
  { id: "health_hero",         icon: "🛡️", name: "Health Hero",          desc: "Achieve a 7-day streak" },
  { id: "calorie_conscious",   icon: "🥗", name: "Calorie Conscious",    desc: "Log calories for the first time" },
  { id: "perfect_day",         icon: "💯", name: "Perfect Day",          desc: "Score 80/80 in a single day" },
  { id: "sleep_champion",      icon: "😴", name: "Sleep Champion",       desc: "Sleep 8+ hours in a day" },
  { id: "two_week_warrior",    icon: "🌟", name: "Two Week Warrior",     desc: "Achieve a 14-day streak" },
  { id: "monthly_master",      icon: "💎", name: "Monthly Master",       desc: "Achieve a 30-day streak" },
  { id: "health_dedicated",    icon: "🔱", name: "Health Dedicated",     desc: "Achieve a 50-day streak" },
  { id: "century_champion",    icon: "👑", name: "Century Champion",     desc: "Achieve a 100-day streak" },
  { id: "health_god",          icon: "🏅", name: "Health God",           desc: "Achieve a 365-day streak" },
];

// ─── SHIELD MILESTONE CONFIG ──────────────────────────────────────────────────
// Each milestone defines how the shield looks at that streak level
const SHIELD_MILESTONES = [
  { days: 365, label: "Health God",     sublabel: "365-Day Legend",   icon: "🏅", glow: "rgba(255,255,255,0.9)", r: 220, g: 220, b: 220 }, // platinum
  { days: 100, label: "Century Legend", sublabel: "100-Day Champion", icon: "👑", glow: "rgba(180,180,255,0.8)", r: 160, g: 140, b: 220 }, // purple/platinum
  { days: 50,  label: "Dedicated",      sublabel: "50-Day Streak",    icon: "🔱", glow: "rgba(100,200,255,0.7)", r: 100, g: 180, b: 220 }, // blue diamond
  { days: 30,  label: "Monthly Master", sublabel: "30-Day Streak",    icon: "💎", glow: "rgba(100,255,200,0.7)", r: 80,  g: 200, b: 180 }, // teal diamond
  { days: 14,  label: "Two Week Hero",  sublabel: "14-Day Streak",    icon: "🌟", glow: "rgba(212,175,55,0.8)",  r: 212, g: 175, b: 55  }, // gold
  { days: 7,   label: "Health Hero",    sublabel: "7-Day Streak",     icon: "⭐", glow: "rgba(212,175,55,0.6)",  r: 212, g: 175, b: 55  }, // gold
];

function getShieldTheme(streak) {
  for (const m of SHIELD_MILESTONES) {
    if (streak >= m.days) return { ...m, earned: true, progress: 1 };
  }
  // Interpolating grey → gold for streaks < 7
  const progress = Math.min(streak / 7, 1);
  const r = Math.round(180 + (212 - 180) * progress);
  const g = Math.round(180 + (175 - 180) * progress);
  const b = Math.round(180 + (55  - 180) * progress);
  return {
    r, g, b,
    earned: false,
    progress,
    label: streak === 0 ? "Unearned" : `${streak} / 7 days`,
    sublabel: "Keep going!",
    icon: null,
    glow: null,
  };
}

// ─── SHIELD BADGE ─────────────────────────────────────────────────────────────
function ShieldBadge({ streak }) {
  const theme = getShieldTheme(streak);
  const { r, g, b, earned, label, sublabel, icon, glow } = theme;

  const fillColor   = `rgb(${r},${g},${b})`;
  const borderColor = `rgb(${Math.round(r*0.65)},${Math.round(g*0.65)},${Math.round(b*0.65)})`;
  const shineColor  = `rgb(${Math.min(255,Math.round(r*1.3))},${Math.min(255,Math.round(g*1.25))},${Math.min(255,Math.round(b*1.2))})`;

  // Next milestone info for progress display
  const nextMilestone = SHIELD_MILESTONES.slice().reverse().find(m => streak < m.days);
  const prevMilestone = SHIELD_MILESTONES.find(m => streak >= m.days);
  const prevDays = prevMilestone ? prevMilestone.days : 0;
  const nextDays = nextMilestone ? nextMilestone.days : null;
  const segProgress = nextDays ? Math.min((streak - prevDays) / (nextDays - prevDays), 1) : 1;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg viewBox="0 0 200 230" width="140" height="161" xmlns="http://www.w3.org/2000/svg"
        style={{ transition: "all 0.8s ease", filter: earned && glow ? `drop-shadow(0 0 16px ${glow})` : "none" }}>
        <defs>
          <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={shineColor} />
            <stop offset="50%" stopColor={fillColor} />
            <stop offset="100%" stopColor={borderColor} />
          </linearGradient>
          <linearGradient id="borderGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={shineColor} />
            <stop offset="100%" stopColor={borderColor} />
          </linearGradient>
        </defs>
        <path d="M100 8 L185 40 L185 120 Q185 190 100 222 Q15 190 15 120 L15 40 Z" fill="url(#borderGrad)" stroke={borderColor} strokeWidth="2" />
        <path d="M100 18 L175 46 L175 120 Q175 182 100 210 Q25 182 25 120 L25 46 Z" fill="url(#shieldGrad)" />
        <path d="M60 30 Q55 80 65 110" fill="none" stroke={shineColor} strokeWidth="6" strokeLinecap="round" opacity="0.5" />
        {icon
          ? <text x="100" y="98" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: "34px" }}>{icon}</text>
          : <text x="100" y="95" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: "28px", fontWeight: "700", fill: borderColor, fontFamily: "system-ui" }}>{streak}</text>
        }
        <text x="100" y="140" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: "12px", fontWeight: "700", fill: borderColor, fontFamily: "system-ui", letterSpacing: "0.5px" }}>{label}</text>
        <text x="100" y="158" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: "10px", fill: borderColor, fontFamily: "system-ui", opacity: 0.85 }}>{sublabel}</text>
      </svg>

      {/* Progress to next milestone */}
      {nextDays && (
        <div style={{ width: "140px", marginTop: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#9ca3af", marginBottom: "3px" }}>
            <span>{streak} days</span>
            <span>→ {nextDays} days</span>
          </div>
          <div style={{ height: "4px", background: "#e5e7eb", borderRadius: "4px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${segProgress * 100}%`, background: `rgb(${r},${g},${b})`, transition: "width 0.6s ease", borderRadius: "4px" }} />
          </div>
        </div>
      )}
      {!nextDays && (
        <p style={{ fontSize: "11px", color: "#9ca3af", marginTop: "6px" }}>🏅 Max level reached!</p>
      )}
    </div>
  );
}

// ─── BADGE COLLECTION ─────────────────────────────────────────────────────────
function BadgeCollection({ earnedBadges, onClose }) {
  return (
    <div style={styles.pageOverlay}>
      <div style={styles.collectionBox}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "600", color: "#111827" }}>🏅 Badge Collection</h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>
        <p style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "16px" }}>{earnedBadges.length} / {ALL_BADGES.length} earned</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {ALL_BADGES.map((b) => {
            const earned = earnedBadges.includes(b.id);
            return (
              <div key={b.id} style={{ ...styles.collectionBadge, opacity: earned ? 1 : 0.4, borderLeft: `4px solid ${earned ? "#22c55e" : "#d1d5db"}` }}>
                <span style={{ fontSize: "22px", marginRight: "12px" }}>{b.icon}</span>
                <div>
                  <p style={{ fontWeight: "600", fontSize: "14px", color: "#111827" }}>{b.name}</p>
                  <p style={{ fontSize: "12px", color: "#6b7280" }}>{b.desc}</p>
                </div>
                {earned && <span style={styles.earnedPill}>Earned</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── SHARE CARD ───────────────────────────────────────────────────────────────
function ScoreCard({ score, streak, water, sleep, calories, earnedBadges, onClose }) {
  const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const scoreColor = score >= 70 ? "#22c55e" : score >= 40 ? "#f59e0b" : "#ef4444";

  const handleCopy = () => {
    const text =
`💙 ZenoVita — My Daily Score
📅 ${today}

⭐ Score: ${score}/80
🔥 Streak: ${streak} days
💧 Water: ${water}L
😴 Sleep: ${sleep}hrs
🍽️ Calories: ${calories || "—"} kcal
🏅 Badges: ${earnedBadges.length}/${ALL_BADGES.length}

Tracked with ZenoVita 💪`;
    navigator.clipboard.writeText(text).then(() => alert("Copied to clipboard!"));
  };

  return (
    <div style={styles.pageOverlay}>
      <div style={styles.collectionBox}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "600", color: "#111827" }}>📤 Share Your Score</h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>
        <div style={styles.shareCard}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
            <div>
              <p style={{ fontSize: "18px", fontWeight: "700", color: "#111827" }}>💙 ZenoVita</p>
              <p style={{ fontSize: "12px", color: "#9ca3af" }}>{today}</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: "36px", fontWeight: "700", color: scoreColor, lineHeight: 1 }}>{score}</p>
              <p style={{ fontSize: "12px", color: "#9ca3af" }}>/ 80 pts</p>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
            {[
              { label: "🔥 Streak",   value: `${streak} days` },
              { label: "💧 Water",    value: `${water || 0}L` },
              { label: "😴 Sleep",    value: `${sleep || 0} hrs` },
              { label: "🍽️ Calories", value: calories ? `${calories} kcal` : "—" },
            ].map((item) => (
              <div key={item.label} style={styles.shareStatBox}>
                <p style={{ fontSize: "11px", color: "#9ca3af" }}>{item.label}</p>
                <p style={{ fontSize: "16px", fontWeight: "600", color: "#111827" }}>{item.value}</p>
              </div>
            ))}
          </div>
          <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: "12px" }}>
            <p style={{ fontSize: "12px", color: "#9ca3af", marginBottom: "6px" }}>🏅 {earnedBadges.length}/{ALL_BADGES.length} badges earned</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {ALL_BADGES.map((b) => (
                <span key={b.id} style={{ fontSize: "18px", opacity: earnedBadges.includes(b.id) ? 1 : 0.2 }}>{b.icon}</span>
              ))}
            </div>
          </div>
        </div>
        <button onClick={handleCopy} style={{ ...styles.button, marginTop: "14px" }}>📋 Copy Score Card</button>
      </div>
    </div>
  );
}

// ─── MILESTONE POPUP ──────────────────────────────────────────────────────────
function MilestonePopup({ milestone, onClose }) {
  return (
    <div style={styles.overlay}>
      <div style={{ ...styles.popup, background: "linear-gradient(135deg, #1a1a2e, #16213e)" }}>
        <p style={{ fontSize: "48px", marginBottom: "8px" }}>{milestone.icon}</p>
        <h2 style={{ color: "#fff", fontSize: "20px", marginBottom: "6px" }}>🎉 Milestone Unlocked!</h2>
        <p style={{ color: "#d1d5db", marginBottom: "4px", fontSize: "16px", fontWeight: "700" }}>{milestone.label}</p>
        <p style={{ color: "#9ca3af", marginBottom: "20px", fontSize: "13px" }}>{milestone.sublabel}</p>
        <button onClick={onClose} style={{ ...styles.button, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)" }}>
          Awesome! 🙌
        </button>
      </div>
    </div>
  );
}

// ─── AUTH SCREEN ──────────────────────────────────────────────────────────────
function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setError("");
    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (e) {
      setError(e.message.replace("Firebase: ", "").replace(/ \(auth\/.*\)/, ""));
    }
    setLoading(false);
  };

  return (
    <div style={styles.authPage}>
      <div style={styles.authBox}>
        <h1 style={{ fontSize: "28px", textAlign: "center", marginBottom: "6px" }}>💙 ZenoVita</h1>
        <p style={{ textAlign: "center", color: "#6b7280", fontSize: "14px", marginBottom: "24px" }}>Your personal health tracker</p>
        <div style={styles.tabRow}>
          <button onClick={() => setIsLogin(true)} style={{ ...styles.tab, ...(isLogin ? styles.tabActive : {}) }}>Login</button>
          <button onClick={() => setIsLogin(false)} style={{ ...styles.tab, ...(!isLogin ? styles.tabActive : {}) }}>Register</button>
        </div>
        <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={styles.input} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={styles.input} />
        {error && <p style={{ color: "#b91c1c", fontSize: "13px", marginBottom: "10px" }}>{error}</p>}
        <button onClick={handle} style={styles.button} disabled={loading}>
          {loading ? "Please wait..." : isLogin ? "Login" : "Create Account"}
        </button>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [water, setWater] = useState("");
  const [sleep, setSleep] = useState("");
  const [calories, setCalories] = useState("");
  const [exercise, setExercise] = useState(false);
  const [tip, setTip] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hydrationProgress, setHydrationProgress] = useState(0);
  const [earnedBadgeIds, setEarnedBadgeIds] = useState([]);
  const [lastUpdated, setLastUpdated] = useState("");
  const [scoreHistory, setScoreHistory] = useState({});
  const [showBadges, setShowBadges] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  const [milestonePopup, setMilestonePopup] = useState(null); // { icon, label, sublabel }
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setAuthReady(true); });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        const data = snap.data();
        setStreak(data.streak || 0);
        setHydrationProgress(data.hydrationProgress || 0);
        setEarnedBadgeIds(data.earnedBadgeIds || []);
        setLastUpdated(data.lastUpdated || "");
        const history = data.scoreHistory || {};
        setScoreHistory(history);
        const today = new Date().toDateString();
        if (history[today] != null) setScore(history[today]);
      }
    };
    load();
  }, [user]);

  const saveToFirestore = async (data) => {
    if (!user) return;
    setSaving(true);
    try { await setDoc(doc(db, "users", user.uid), data, { merge: true }); }
    catch (e) { console.error("Save failed:", e); }
    setSaving(false);
  };

  const getHealthTip = (waterVal, sleepVal, calVal, total) => {
    if (sleepVal < 5) return "😴 Sleep more — your recovery is low";
    if (waterVal < 1.5) return "💧 Drink more water — hydration is low";
    if (calVal > 2500) return "🍽️ Watch your calorie intake today";
    if (total < 50) return "⚡ Try improving consistency today";
    if (total >= 70) return "🔥 Excellent job! Keep it up";
    return "👍 You are on a good track";
  };

  const calculateScore = async () => {
    const today = new Date().toDateString();
    if (lastUpdated === today) { setMsg("Already submitted today!"); return; }
    setMsg("");

    const waterVal = Number(water);
    const sleepVal = Number(sleep);
    const calVal   = Number(calories);

    let total = 0;
    total += waterVal >= 2 ? 20 : waterVal >= 1 ? 10 : 0;
    total += sleepVal >= 7 ? 30 : sleepVal >= 5 ? 15 : 0;
    total += exercise ? 30 : 0;

    setScore(total);
    setTip(getHealthTip(waterVal, sleepVal, calVal, total));

    const newStreak = total >= 60 ? streak + 1 : 0;
    setStreak(newStreak);

    let newHydration = hydrationProgress;
    if (waterVal >= 2) {
      newHydration = Math.min(9, hydrationProgress + 1);
      setHydrationProgress(newHydration);
    }

    // Update badges
    let updated = [...earnedBadgeIds];
    const add = (id) => { if (!updated.includes(id)) updated.push(id); };
    if (waterVal >= 2)      add("hydration_starter");
    if (newStreak >= 3)     add("consistency_builder");
    if (newStreak >= 7)     add("health_hero");
    if (newStreak >= 14)    add("two_week_warrior");
    if (newStreak >= 30)    add("monthly_master");
    if (newStreak >= 50)    add("health_dedicated");
    if (newStreak >= 100)   add("century_champion");
    if (newStreak >= 365)   add("health_god");
    if (newHydration >= 9)  add("hydration_hero");
    if (calVal > 0)         add("calorie_conscious");
    if (sleepVal >= 8)      add("sleep_champion");
    if (total === 80)       add("perfect_day");
    setEarnedBadgeIds(updated);

    // Check for shield milestone popup
    const hitMilestone = SHIELD_MILESTONES.find(
      (m) => newStreak === m.days && streak < m.days
    );
    if (hitMilestone) {
      setMilestonePopup(hitMilestone);
    }

    const newHistory = { ...scoreHistory, [today]: total };
    setScoreHistory(newHistory);
    setLastUpdated(today);

    await saveToFirestore({
      streak: newStreak,
      hydrationProgress: newHydration,
      earnedBadgeIds: updated,
      lastUpdated: today,
      scoreHistory: newHistory,
    });
  };

  const handleLogout = async () => {
    await signOut(auth);
    setScore(0); setStreak(0); setHydrationProgress(0);
    setEarnedBadgeIds([]); setLastUpdated(""); setScoreHistory({});
    setWater(""); setSleep(""); setCalories(""); setExercise(false);
    setTip(""); setMsg("");
  };

  if (!authReady) return <div style={{ ...styles.authPage, color: "#6b7280" }}>Loading...</div>;
  if (!user) return <AuthScreen />;

  // Current shield theme for streak label in header
  const theme = getShieldTheme(streak);

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* HEADER */}
        <div style={styles.header}>
          <h1 style={styles.title}>💙 ZenoVita</h1>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <p style={{ fontSize: "11px", color: "#9ca3af", maxWidth: "120px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</p>
            <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
          </div>
        </div>

        {/* MILESTONE BANNER — shows current shield level */}
        {streak > 0 && (
          <div style={{ ...styles.milestoneBanner, background: theme.earned ? `linear-gradient(90deg, rgb(${theme.r},${theme.g},${theme.b}), rgb(${Math.round(theme.r*0.8)},${Math.round(theme.g*0.8)},${Math.round(theme.b*0.8)}))` : "#f3f4f6" }}>
            <span style={{ fontSize: "16px" }}>{theme.icon || "🔥"}</span>
            <span style={{ fontSize: "13px", fontWeight: "600", color: theme.earned ? "#fff" : "#374151" }}>
              {theme.earned ? `${theme.label} — ${streak} day streak!` : `${streak} days — keep going!`}
            </span>
          </div>
        )}

        {/* INPUTS */}
        <div style={styles.card}>
          <input placeholder="Water (L)" type="number" value={water} onChange={(e) => setWater(e.target.value)} style={styles.input} />
          <input placeholder="Sleep (hrs)" type="number" value={sleep} onChange={(e) => setSleep(e.target.value)} style={styles.input} />
          <input placeholder="Calories (kcal)" type="number" value={calories} onChange={(e) => setCalories(e.target.value)} style={styles.input} />
          <label style={styles.checkbox}>
            <input type="checkbox" checked={exercise} onChange={(e) => setExercise(e.target.checked)} />
            Exercise Done
          </label>
          <button style={styles.button} onClick={calculateScore} disabled={saving}>
            {saving ? "Saving..." : "Calculate Health Score"}
          </button>
          {msg && <p style={styles.errorMsg}>{msg}</p>}
        </div>

        {/* SHIELD + STATS */}
        <div style={styles.dashboard}>
          <div style={styles.badgeCard}>
            <ShieldBadge streak={streak} />
          </div>
          <div style={styles.rightColumn}>
            <div style={styles.statBox}>
              <p style={styles.statLabel}>⭐ Score</p>
              <h2 style={styles.statValue}>{score}</h2>
              <p style={styles.statSub}>/ 80</p>
            </div>
            <div style={styles.statBox}>
              <p style={styles.statLabel}>🔥 Streak</p>
              <h2 style={styles.statValue}>{streak}</h2>
              <p style={styles.statSub}>days</p>
            </div>
            {calories && (
              <div style={styles.statBox}>
                <p style={styles.statLabel}>🍽️ Calories</p>
                <h2 style={{ ...styles.statValue, fontSize: "20px" }}>{Number(calories).toLocaleString()}</h2>
                <p style={styles.statSub}>kcal</p>
              </div>
            )}
          </div>
        </div>

        {/* HYDRATION BAR */}
        <div style={styles.card}>
          <p style={styles.sectionHeading}>💧 Hydration Level</p>
          <div style={styles.bar}>
            <div style={{ ...styles.fill, width: `${(hydrationProgress / 9) * 100}%` }} />
          </div>
          <p style={styles.hydrationCount}>{hydrationProgress} / 9 days hit</p>
        </div>

        {/* HEALTH TIP */}
        {tip && (
          <div style={styles.tipBox}>
            <p style={styles.tipLabel}>🧠 Health Tip</p>
            <b>{tip}</b>
          </div>
        )}

        {/* ACTION BUTTONS */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "24px" }}>
          <button style={styles.outlineBtn} onClick={() => setShowBadges(true)}>
            🏅 Badges ({earnedBadgeIds.length}/{ALL_BADGES.length})
          </button>
          <button style={styles.outlineBtn} onClick={() => setShowShareCard(true)}>
            📤 Share Score
          </button>
        </div>
      </div>

      {showBadges && <BadgeCollection earnedBadges={earnedBadgeIds} onClose={() => setShowBadges(false)} />}
      {showShareCard && (
        <ScoreCard score={score} streak={streak} water={water} sleep={sleep}
          calories={calories} earnedBadges={earnedBadgeIds} onClose={() => setShowShareCard(false)} />
      )}
      {milestonePopup && (
        <MilestonePopup milestone={milestonePopup} onClose={() => setMilestonePopup(null)} />
      )}
    </div>
  );
}

export default App;

/* ===================== STYLES ===================== */
const styles = {
  page: { minHeight: "100vh", background: "#f4f6fb", display: "flex", justifyContent: "center", alignItems: "flex-start", paddingTop: "24px", fontFamily: "system-ui" },
  container: { width: "400px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  title: { fontSize: "24px", fontWeight: "700" },
  logoutBtn: { padding: "6px 14px", border: "1px solid #d1d5db", borderRadius: "8px", background: "#fff", cursor: "pointer", fontSize: "13px", color: "#374151" },
  milestoneBanner: { display: "flex", alignItems: "center", gap: "8px", padding: "10px 14px", borderRadius: "12px", marginBottom: "12px", transition: "all 0.6s ease" },
  authPage: { minHeight: "100vh", background: "#f4f6fb", display: "flex", justifyContent: "center", alignItems: "center", fontFamily: "system-ui" },
  authBox: { background: "#fff", padding: "32px", borderRadius: "20px", boxShadow: "0 10px 40px rgba(0,0,0,0.1)", width: "360px" },
  tabRow: { display: "flex", marginBottom: "20px", background: "#f3f4f6", borderRadius: "10px", padding: "4px" },
  tab: { flex: 1, padding: "8px", border: "none", borderRadius: "8px", background: "transparent", cursor: "pointer", fontSize: "14px", fontWeight: "500", color: "#6b7280" },
  tabActive: { background: "#fff", color: "#111827", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" },
  card: { background: "#fff", padding: "20px", borderRadius: "16px", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", marginBottom: "12px" },
  input: { width: "100%", padding: "10px", marginBottom: "10px", borderRadius: "10px", border: "1px solid #ddd", fontSize: "15px", boxSizing: "border-box" },
  checkbox: { display: "flex", gap: "8px", marginBottom: "10px", alignItems: "center" },
  button: { width: "100%", padding: "10px", border: "none", borderRadius: "10px", background: "#111827", color: "white", cursor: "pointer", fontSize: "15px" },
  outlineBtn: { flex: 1, padding: "10px", borderRadius: "10px", border: "1px solid #d1d5db", background: "#fff", cursor: "pointer", fontSize: "13px", fontWeight: "500", color: "#374151" },
  errorMsg: { marginTop: "10px", color: "#b91c1c", fontSize: "13px" },
  dashboard: { display: "flex", gap: "12px", marginBottom: "12px", alignItems: "stretch" },
  badgeCard: { background: "#fff", borderRadius: "16px", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", padding: "16px", display: "flex", alignItems: "center", justifyContent: "center", flex: 1 },
  rightColumn: { display: "flex", flexDirection: "column", gap: "12px", flex: 1 },
  statBox: { flex: 1, background: "#fff", padding: "16px", borderRadius: "16px", textAlign: "center", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" },
  statLabel: { fontSize: "13px", color: "#6b7280", marginBottom: "4px" },
  statValue: { fontSize: "30px", fontWeight: "600", color: "#111827", lineHeight: 1 },
  statSub: { fontSize: "12px", color: "#9ca3af", marginTop: "4px" },
  sectionHeading: { fontSize: "14px", fontWeight: "500", marginBottom: "10px", color: "#374151" },
  bar: { width: "100%", height: "10px", background: "#e5e7eb", borderRadius: "10px", overflow: "hidden" },
  fill: { height: "100%", background: "linear-gradient(90deg, #00c6ff, #0072ff)", transition: "width 0.4s" },
  hydrationCount: { fontSize: "12px", color: "#9ca3af", marginTop: "6px", textAlign: "right" },
  tipBox: { background: "#fff", borderRadius: "16px", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", padding: "16px 20px", marginBottom: "12px" },
  tipLabel: { fontSize: "13px", marginBottom: "4px", color: "#6b7280" },
  overlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.6)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 999 },
  popup: { background: "white", padding: "30px 25px", borderRadius: "20px", textAlign: "center", width: "300px" },
  pageOverlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 999, padding: "20px", boxSizing: "border-box" },
  collectionBox: { background: "#fff", borderRadius: "20px", padding: "24px", width: "100%", maxWidth: "380px", maxHeight: "80vh", overflowY: "auto" },
  collectionBadge: { display: "flex", alignItems: "center", background: "#f9fafb", padding: "12px", borderRadius: "10px", position: "relative" },
  earnedPill: { position: "absolute", right: "12px", background: "#dcfce7", color: "#16a34a", fontSize: "11px", fontWeight: "600", padding: "2px 8px", borderRadius: "20px" },
  closeBtn: { background: "none", border: "none", fontSize: "18px", cursor: "pointer", color: "#6b7280", padding: "4px 8px" },
  shareCard: { background: "#f9fafb", borderRadius: "16px", padding: "20px", border: "1px solid #e5e7eb" },
  shareStatBox: { background: "#fff", borderRadius: "10px", padding: "10px 12px", border: "1px solid #e5e7eb" },
};
