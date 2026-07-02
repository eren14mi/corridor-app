import React, { useState, useMemo } from "react";
import {
  Home, Send, Clock, User, ChevronLeft, ChevronRight, ChevronDown,
  Plus, Check, ArrowRight, Building2, Wallet, Banknote, Search, Bell
} from "lucide-react";

// ---------- design tokens ----------
const C = {
  ink: "#12213E",
  inkSoft: "#1B3157",
  teal: "#0E3B36",
  gold: "#F2A93B",
  goldSoft: "#FBDFA8",
  paper: "#FBF7F0",
  card: "#FFFFFF",
  slate: "#4B5266",
  slateLight: "#8A90A3",
  line: "#E7E2D6",
  success: "#3E8E5A",
};

const fontDisplay = { fontFamily: "'Fraunces', Georgia, serif" };
const fontMono = { fontFamily: "'IBM Plex Mono', monospace" };

// ---------- mock data ----------
const CORRIDORS = [
  { code: "NG", name: "Nigeria", currency: "NGN", flag: "🇳🇬", rate: 612.4, fee: 2.99, minutes: 8 },
  { code: "PH", name: "Philippines", currency: "PHP", flag: "🇵🇭", rate: 59.8, fee: 1.99, minutes: 15 },
  { code: "IN", name: "India", currency: "INR", flag: "🇮🇳", rate: 91.2, fee: 1.49, minutes: 3 },
  { code: "MX", name: "Mexico", currency: "MXN", flag: "🇲🇽", rate: 19.6, fee: 2.49, minutes: 20 },
  { code: "KE", name: "Kenya", currency: "KES", flag: "🇰🇪", rate: 141.7, fee: 1.99, minutes: 10 },
];

const RECIPIENTS = [
  { id: 1, name: "Amara Okafor", corridor: "NG", method: "Bank deposit", initials: "AO" },
  { id: 2, name: "Rosa Villanueva", corridor: "PH", method: "GCash wallet", initials: "RV" },
  { id: 3, name: "Priya Nair", corridor: "IN", method: "Bank deposit", initials: "PN" },
];

const ACTIVITY = [
  { id: 1, name: "Amara Okafor", corridor: "NG", amount: 200, status: "Delivered", date: "Jun 28" },
  { id: 2, name: "Rosa Villanueva", corridor: "PH", amount: 120, status: "Delivered", date: "Jun 21" },
  { id: 3, name: "Priya Nair", corridor: "IN", amount: 75, status: "Delivered", date: "Jun 12" },
];

const METHODS = [
  { id: "bank", label: "Bank deposit", sub: "1–2 business days", icon: Building2 },
  { id: "wallet", label: "Mobile wallet", sub: "Minutes", icon: Wallet },
  { id: "cash", label: "Cash pickup", sub: "Ready in 1 hour", icon: Banknote },
];

// ---------- small building blocks ----------
function StatusPill({ children }) {
  return (
    <span
      className="text-xs font-medium px-2 py-1 rounded-full"
      style={{ background: C.goldSoft, color: "#8A5A0A" }}
    >
      {children}
    </span>
  );
}

// The signature "corridor" visual: a route line between origin and destination
function CorridorLine({ fromLabel, toFlag, toLabel, progress = 0, compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-col items-center">
        <div
          className="rounded-full flex items-center justify-center font-semibold text-sm"
          style={{ width: compact ? 32 : 40, height: compact ? 32 : 40, background: C.ink, color: C.goldSoft }}
        >
          🇩🇪
        </div>
        {!compact && <span className="text-[10px] mt-1" style={{ color: C.slateLight }}>{fromLabel}</span>}
      </div>

      <div className="flex-1 relative" style={{ height: 2 }}>
        <div className="absolute inset-0" style={{ borderTop: `2px dashed ${C.line}` }} />
        <div
          className="absolute top-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `${progress}%`,
            width: 8,
            height: 8,
            background: C.gold,
            transform: "translate(-50%, -50%)",
            boxShadow: `0 0 0 4px ${C.goldSoft}`,
          }}
        />
      </div>

      <div className="flex flex-col items-center">
        <div
          className="rounded-full flex items-center justify-center text-lg"
          style={{ width: compact ? 32 : 40, height: compact ? 32 : 40, background: "#F1EEE4" }}
        >
          {toFlag}
        </div>
        {!compact && <span className="text-[10px] mt-1" style={{ color: C.slateLight }}>{toLabel}</span>}
      </div>
    </div>
  );
}

function BottomNav({ screen, setScreen }) {
  const items = [
    { id: "home", icon: Home, label: "Home" },
    { id: "send", icon: Send, label: "Send" },
    { id: "activity", icon: Clock, label: "Activity" },
    { id: "profile", icon: User, label: "Profile" },
  ];
  return (
    <div
      className="flex justify-around items-center px-2 py-3 border-t"
      style={{ background: C.card, borderColor: C.line }}
    >
      {items.map((it) => {
        const active = screen === it.id || (screen === "sendReview" && it.id === "send") || (screen === "tracking" && it.id === "activity");
        return (
          <button
            key={it.id}
            onClick={() => setScreen(it.id)}
            className="flex flex-col items-center gap-1 px-3 py-1"
          >
            <it.icon size={20} color={active ? C.ink : C.slateLight} strokeWidth={active ? 2.4 : 1.8} />
            <span className="text-[10px]" style={{ color: active ? C.ink : C.slateLight, fontWeight: active ? 600 : 400 }}>
              {it.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ScreenHeader({ title, onBack }) {
  return (
    <div className="flex items-center gap-2 px-5 pt-6 pb-4">
      {onBack && (
        <button onClick={onBack} className="p-1 -ml-1">
          <ChevronLeft size={22} color={C.ink} />
        </button>
      )}
      <h1 className="text-lg font-semibold" style={{ color: C.ink, ...fontDisplay }}>{title}</h1>
    </div>
  );
}

// ---------- screens ----------
function HomeScreen({ setScreen }) {
  return (
    <div className="flex-1 overflow-y-auto" style={{ background: C.paper }}>
      <div className="px-5 pt-7 pb-5 flex items-center justify-between">
        <div>
          <p className="text-xs" style={{ color: C.slateLight }}>Good evening</p>
          <p className="text-lg font-semibold" style={{ color: C.ink, ...fontDisplay }}>Jonas</p>
        </div>
        <button className="p-2 rounded-full" style={{ background: C.card }}>
          <Bell size={18} color={C.ink} />
        </button>
      </div>

      {/* hero send card */}
      <div className="mx-5 rounded-2xl p-5" style={{ background: C.ink }}>
        <p className="text-xs mb-3" style={{ color: C.goldSoft }}>Send money abroad</p>
        <CorridorLine fromLabel="You" toFlag="🌍" toLabel="Anywhere" progress={0} />
        <button
          onClick={() => setScreen("send")}
          className="mt-5 w-full rounded-xl py-3 font-semibold text-sm flex items-center justify-center gap-2"
          style={{ background: C.gold, color: C.ink }}
        >
          Start a transfer <ArrowRight size={16} />
        </button>
      </div>

      {/* saved corridors */}
      <div className="px-5 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold" style={{ color: C.ink }}>Your corridors</h2>
          <span className="text-xs" style={{ color: C.slateLight }}>Live rates</span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {CORRIDORS.map((c) => (
            <div
              key={c.code}
              className="rounded-xl p-3 flex-shrink-0"
              style={{ background: C.card, width: 128, border: `1px solid ${C.line}` }}
            >
              <div className="text-xl mb-2">{c.flag}</div>
              <p className="text-xs font-medium" style={{ color: C.ink }}>{c.name}</p>
              <p className="text-[11px] mt-1" style={{ color: C.slateLight, ...fontMono }}>
                1€ = {c.rate} {c.currency}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* recent activity */}
      <div className="px-5 mt-6 pb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold" style={{ color: C.ink }}>Recent activity</h2>
          <button onClick={() => setScreen("activity")} className="text-xs" style={{ color: C.slateLight }}>See all</button>
        </div>
        <div className="rounded-xl overflow-hidden" style={{ background: C.card, border: `1px solid ${C.line}` }}>
          {ACTIVITY.map((a, i) => {
            const corridor = CORRIDORS.find((c) => c.code === a.corridor);
            return (
              <div
                key={a.id}
                className="flex items-center justify-between px-4 py-3"
                style={{ borderTop: i > 0 ? `1px solid ${C.line}` : "none" }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="rounded-full flex items-center justify-center text-xs font-semibold"
                    style={{ width: 34, height: 34, background: "#F1EEE4", color: C.ink }}
                  >
                    {corridor.flag}
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: C.ink }}>{a.name}</p>
                    <p className="text-[11px]" style={{ color: C.slateLight }}>{a.date} · {a.status}</p>
                  </div>
                </div>
                <p className="text-sm font-semibold" style={{ ...fontMono, color: C.ink }}>€{a.amount}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SendScreen({ setScreen, form, setForm }) {
  const corridor = CORRIDORS.find((c) => c.code === form.corridor) || CORRIDORS[0];
  const converted = useMemo(() => (parseFloat(form.amount || 0) * corridor.rate).toFixed(2), [form.amount, corridor]);
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: C.paper }}>
      <ScreenHeader title="Send money" onBack={() => setScreen("home")} />

      <div className="px-5">
        {/* corridor selector */}
        <button
          onClick={() => setPickerOpen((p) => !p)}
          className="w-full flex items-center justify-between rounded-xl px-4 py-3 mb-3"
          style={{ background: C.card, border: `1px solid ${C.line}` }}
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">{corridor.flag}</span>
            <span className="text-sm font-medium" style={{ color: C.ink }}>Sending to {corridor.name}</span>
          </div>
          <ChevronDown size={16} color={C.slateLight} />
        </button>

        {pickerOpen && (
          <div className="rounded-xl mb-3 overflow-hidden" style={{ background: C.card, border: `1px solid ${C.line}` }}>
            {CORRIDORS.map((c, i) => (
              <button
                key={c.code}
                onClick={() => { setForm((f) => ({ ...f, corridor: c.code })); setPickerOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-left"
                style={{ borderTop: i > 0 ? `1px solid ${C.line}` : "none" }}
              >
                <span className="text-lg">{c.flag}</span>
                <span className="text-sm" style={{ color: C.ink }}>{c.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* amount entry */}
        <div className="rounded-2xl p-5 mb-3" style={{ background: C.ink }}>
          <p className="text-xs mb-2" style={{ color: C.goldSoft }}>You send</p>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-3xl" style={{ ...fontDisplay, color: "#fff" }}>€</span>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              placeholder="0"
              className="bg-transparent text-3xl w-full outline-none"
              style={{ ...fontDisplay, color: "#fff" }}
            />
          </div>
          <div style={{ borderTop: `1px solid #2A3E63` }} className="pt-4">
            <p className="text-xs mb-1" style={{ color: C.goldSoft }}>Recipient gets</p>
            <p className="text-2xl" style={{ ...fontMono, color: C.gold }}>
              {corridor.currency} {converted}
            </p>
          </div>
        </div>

        <div className="rounded-xl px-4 py-3 mb-4 text-xs" style={{ background: C.card, border: `1px solid ${C.line}`, color: C.slate }}>
          <div className="flex justify-between py-1">
            <span>Exchange rate</span>
            <span style={fontMono}>1€ = {corridor.rate} {corridor.currency}</span>
          </div>
          <div className="flex justify-between py-1">
            <span>Transfer fee</span>
            <span style={fontMono}>€{corridor.fee}</span>
          </div>
          <div className="flex justify-between py-1">
            <span>Arrives in</span>
            <span style={fontMono}>~{corridor.minutes} min</span>
          </div>
        </div>

        <button
          disabled={!form.amount}
          onClick={() => setScreen("sendMethod")}
          className="w-full rounded-xl py-3 font-semibold text-sm mb-6"
          style={{
            background: form.amount ? C.gold : C.line,
            color: form.amount ? C.ink : C.slateLight,
          }}
        >
          Continue
        </button>
      </div>
    </div>
  );
}

function MethodScreen({ setScreen, form, setForm }) {
  return (
    <div className="flex-1 overflow-y-auto" style={{ background: C.paper }}>
      <ScreenHeader title="Delivery method" onBack={() => setScreen("send")} />
      <div className="px-5 flex flex-col gap-3">
        {METHODS.map((m) => {
          const active = form.method === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setForm((f) => ({ ...f, method: m.id }))}
              className="flex items-center gap-3 rounded-xl px-4 py-4 text-left"
              style={{
                background: C.card,
                border: `1.5px solid ${active ? C.gold : C.line}`,
              }}
            >
              <div className="rounded-full p-2" style={{ background: active ? C.goldSoft : "#F1EEE4" }}>
                <m.icon size={18} color={C.ink} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color: C.ink }}>{m.label}</p>
                <p className="text-xs" style={{ color: C.slateLight }}>{m.sub}</p>
              </div>
              {active && <Check size={18} color={C.gold} />}
            </button>
          );
        })}

        <button
          disabled={!form.method}
          onClick={() => setScreen("sendReview")}
          className="w-full rounded-xl py-3 font-semibold text-sm mt-3"
          style={{
            background: form.method ? C.gold : C.line,
            color: form.method ? C.ink : C.slateLight,
          }}
        >
          Continue
        </button>
      </div>
    </div>
  );
}

function ReviewScreen({ setScreen, form }) {
  const corridor = CORRIDORS.find((c) => c.code === form.corridor) || CORRIDORS[0];
  const converted = (parseFloat(form.amount || 0) * corridor.rate).toFixed(2);
  const method = METHODS.find((m) => m.id === form.method);
  const recipient = RECIPIENTS.find((r) => r.corridor === form.corridor) || RECIPIENTS[0];

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: C.paper }}>
      <ScreenHeader title="Review transfer" onBack={() => setScreen("sendMethod")} />
      <div className="px-5">
        <div className="rounded-2xl p-5 mb-4" style={{ background: C.card, border: `1px solid ${C.line}` }}>
          <CorridorLine fromLabel="You" toFlag={corridor.flag} toLabel={corridor.name} progress={0} />
          <div className="mt-5 flex items-center gap-3">
            <div
              className="rounded-full flex items-center justify-center text-xs font-semibold"
              style={{ width: 36, height: 36, background: C.ink, color: C.goldSoft }}
            >
              {recipient.initials}
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: C.ink }}>{recipient.name}</p>
              <p className="text-xs" style={{ color: C.slateLight }}>{method?.label}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl px-4 py-3 mb-6 text-sm" style={{ background: C.card, border: `1px solid ${C.line}`, color: C.slate }}>
          <div className="flex justify-between py-2" style={{ borderBottom: `1px solid ${C.line}` }}>
            <span>You send</span>
            <span style={{ ...fontMono, color: C.ink, fontWeight: 600 }}>€{form.amount}</span>
          </div>
          <div className="flex justify-between py-2" style={{ borderBottom: `1px solid ${C.line}` }}>
            <span>Fee</span>
            <span style={fontMono}>€{corridor.fee}</span>
          </div>
          <div className="flex justify-between py-2" style={{ borderBottom: `1px solid ${C.line}` }}>
            <span>Rate</span>
            <span style={fontMono}>1€ = {corridor.rate} {corridor.currency}</span>
          </div>
          <div className="flex justify-between py-3">
            <span className="font-medium" style={{ color: C.ink }}>Recipient gets</span>
            <span style={{ ...fontMono, color: C.success, fontWeight: 600 }}>
              {corridor.currency} {converted}
            </span>
          </div>
        </div>

        <button
          onClick={() => setScreen("tracking")}
          className="w-full rounded-xl py-3 font-semibold text-sm mb-6"
          style={{ background: C.gold, color: C.ink }}
        >
          Confirm & send
        </button>
      </div>
    </div>
  );
}

function TrackingScreen({ setScreen, form }) {
  const corridor = CORRIDORS.find((c) => c.code === form.corridor) || CORRIDORS[0];
  const steps = [
    { label: "Transfer sent", done: true },
    { label: "Processing payment", done: true },
    { label: `Converting to ${corridor.currency}`, done: false },
    { label: "Delivered", done: false },
  ];
  const progress = 40;

  return (
    <div className="flex-1 overflow-y-auto" style={{ background: C.paper }}>
      <ScreenHeader title="Track transfer" onBack={() => setScreen("home")} />
      <div className="px-5">
        <div className="rounded-2xl p-5 mb-5" style={{ background: C.ink }}>
          <StatusPill>On its way</StatusPill>
          <div className="mt-4">
            <CorridorLine fromLabel="You" toFlag={corridor.flag} toLabel={corridor.name} progress={progress} />
          </div>
          <p className="text-xs mt-4" style={{ color: C.goldSoft }}>
            Estimated arrival in ~{corridor.minutes} minutes
          </p>
        </div>

        <div className="rounded-xl overflow-hidden" style={{ background: C.card, border: `1px solid ${C.line}` }}>
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3" style={{ borderTop: i > 0 ? `1px solid ${C.line}` : "none" }}>
              <div
                className="rounded-full flex items-center justify-center"
                style={{ width: 22, height: 22, background: s.done ? C.success : "#F1EEE4" }}
              >
                {s.done && <Check size={13} color="#fff" />}
              </div>
              <span className="text-sm" style={{ color: s.done ? C.ink : C.slateLight, fontWeight: s.done ? 500 : 400 }}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ActivityScreen({ setScreen }) {
  return (
    <div className="flex-1 overflow-y-auto" style={{ background: C.paper }}>
      <ScreenHeader title="Activity" />
      <div className="px-5">
        <div className="rounded-xl overflow-hidden" style={{ background: C.card, border: `1px solid ${C.line}` }}>
          {ACTIVITY.map((a, i) => {
            const corridor = CORRIDORS.find((c) => c.code === a.corridor);
            return (
              <button
                key={a.id}
                onClick={() => setScreen("tracking")}
                className="w-full flex items-center justify-between px-4 py-3 text-left"
                style={{ borderTop: i > 0 ? `1px solid ${C.line}` : "none" }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="rounded-full flex items-center justify-center text-xs"
                    style={{ width: 34, height: 34, background: "#F1EEE4" }}
                  >
                    {corridor.flag}
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: C.ink }}>{a.name}</p>
                    <p className="text-[11px]" style={{ color: C.slateLight }}>{a.date} · {a.status}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-semibold" style={{ ...fontMono, color: C.ink }}>€{a.amount}</span>
                  <ChevronRight size={14} color={C.slateLight} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ProfileScreen() {
  return (
    <div className="flex-1 overflow-y-auto" style={{ background: C.paper }}>
      <ScreenHeader title="Profile" />
      <div className="px-5 flex flex-col items-center pt-2 pb-6">
        <div
          className="rounded-full flex items-center justify-center text-xl font-semibold mb-3"
          style={{ width: 72, height: 72, background: C.ink, color: C.goldSoft }}
        >
          JS
        </div>
        <p className="text-base font-semibold" style={{ color: C.ink, ...fontDisplay }}>Jonas Schmidt</p>
        <p className="text-xs mb-6" style={{ color: C.slateLight }}>Bremen, Germany</p>

        <div className="w-full rounded-xl overflow-hidden" style={{ background: C.card, border: `1px solid ${C.line}` }}>
          {["Saved recipients", "Payment methods", "Identity verification", "Notifications", "Help & support"].map((item, i) => (
            <div
              key={item}
              className="flex items-center justify-between px-4 py-3"
              style={{ borderTop: i > 0 ? `1px solid ${C.line}` : "none" }}
            >
              <span className="text-sm" style={{ color: C.ink }}>{item}</span>
              <ChevronRight size={15} color={C.slateLight} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- root ----------
export default function CorridorApp() {
  const [screen, setScreen] = useState("home");
  const [form, setForm] = useState({ corridor: "NG", amount: "", method: "" });

  const screens = {
    home: <HomeScreen setScreen={setScreen} />,
    send: <SendScreen setScreen={setScreen} form={form} setForm={setForm} />,
    sendMethod: <MethodScreen setScreen={setScreen} form={form} setForm={setForm} />,
    sendReview: <ReviewScreen setScreen={setScreen} form={form} />,
    tracking: <TrackingScreen setScreen={setScreen} form={form} />,
    activity: <ActivityScreen setScreen={setScreen} />,
    profile: <ProfileScreen />,
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-4" style={{ background: "#EDE9DD", minHeight: 700 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
      `}</style>
      <div
        className="flex flex-col overflow-hidden"
        style={{
          width: 390,
          height: 720,
          background: C.paper,
          borderRadius: 36,
          border: "10px solid #1a1a1a",
          fontFamily: "'Inter', sans-serif",
          boxShadow: "0 30px 60px rgba(0,0,0,0.25)",
        }}
      >
        {screens[screen]}
        <BottomNav screen={screen} setScreen={setScreen} />
      </div>
    </div>
  );
}
