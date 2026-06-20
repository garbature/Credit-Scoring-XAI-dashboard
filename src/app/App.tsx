import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Shield,
  User,
} from "lucide-react";

const RISK_SCORE = 75;

const cashFlowData = [
  { month: "Jan", income: 32.5, expense: 28.1 },
  { month: "Feb", income: 30.2, expense: 31.4 },
  { month: "Mar", income: 35.1, expense: 26.8 },
  { month: "Apr", income: 28.6, expense: 33.2 },
  { month: "May", income: 31.0, expense: 29.5 },
  { month: "Jun", income: 30.0, expense: 34.3 },
];

const aiExplanations = [
  {
    type: "negative",
    text: "Late payment — consumer loan Q1 2024, 47 days overdue (CICB record)",
  },
  {
    type: "negative",
    text: "DTI at 42% exceeds bank threshold of 35% for this loan tier",
  },
  {
    type: "negative",
    text: "Outstanding debt grew 18% YoY; cash outflow exceeded income in 3 of 6 months",
  },
  {
    type: "positive",
    text: "Stable salary deposits from FPT Corp for 24+ consecutive months",
  },
  {
    type: "positive",
    text: "Zero NSF events or returned transactions in trailing 6-month period",
  },
];

// Gauge math: arc goes clockwise from 180° (left) through 270° (top) to 0° (right)
// Score maps: 0→180°, 100→360°, so angle = 180 + (score/100)*180
const CX = 160;
const CY = 152;
const R = 116;

function polarPt(angleDeg: number, radius = R) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

function arcPath(startDeg: number, endDeg: number, radius = R) {
  const s = polarPt(startDeg, radius);
  const e = polarPt(endDeg, radius);
  const span = Math.abs(endDeg - startDeg);
  const largeArc = span > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

function GaugeChart() {
  const scoreAngle = 180 + (RISK_SCORE / 100) * 180;
  const greenEndAngle = 180 + (40 / 100) * 180; // 252°
  const yellowEndAngle = 180 + (70 / 100) * 180; // 306°

  const needleR = R - 14;
  const needlePt = polarPt(scoreAngle, needleR);
  const basePt1 = polarPt(scoreAngle + 90, 8);
  const basePt2 = polarPt(scoreAngle - 90, 8);

  return (
    <svg
      width="320"
      height="190"
      viewBox="0 0 320 190"
      className="w-full max-w-[300px] mx-auto block"
    >
      {/* Shadow glow behind active zone */}
      <defs>
        <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Background track */}
      <path
        d={arcPath(180.01, 359.99)}
        fill="none"
        stroke="#1e2d45"
        strokeWidth="20"
        strokeLinecap="round"
      />

      {/* Green zone: 0–40 */}
      <path
        d={arcPath(180.01, greenEndAngle)}
        fill="none"
        stroke="#16a34a"
        strokeWidth="20"
        strokeLinecap="butt"
        opacity="0.8"
      />

      {/* Amber zone: 40–70 */}
      <path
        d={arcPath(greenEndAngle, yellowEndAngle)}
        fill="none"
        stroke="#d97706"
        strokeWidth="20"
        strokeLinecap="butt"
        opacity="0.85"
      />

      {/* Red zone: 70–100 */}
      <path
        d={arcPath(yellowEndAngle, 359.99)}
        fill="none"
        stroke="#dc2626"
        strokeWidth="20"
        strokeLinecap="butt"
        opacity="0.85"
      />

      {/* Active score highlight overlay (brighter fill up to score) */}
      <path
        d={arcPath(180.01, scoreAngle)}
        fill="none"
        stroke={
          RISK_SCORE <= 40
            ? "#22c55e"
            : RISK_SCORE <= 70
            ? "#f59e0b"
            : "#ef4444"
        }
        strokeWidth="20"
        strokeLinecap="butt"
        opacity="0.35"
        filter="url(#glow)"
      />

      {/* Needle */}
      <polygon
        points={`${needlePt.x.toFixed(2)},${needlePt.y.toFixed(2)} ${basePt1.x.toFixed(2)},${basePt1.y.toFixed(2)} ${basePt2.x.toFixed(2)},${basePt2.y.toFixed(2)}`}
        fill="#f1f5f9"
        opacity="0.92"
      />
      <circle cx={CX} cy={CY} r={9} fill="#1e2d45" stroke="#64748b" strokeWidth="1.5" />
      <circle cx={CX} cy={CY} r={4} fill="#94a3b8" />

      {/* Zone tick marks */}
      {[0, 20, 40, 60, 80, 100].map((pct) => {
        const a = 180 + (pct / 100) * 180;
        const inner = polarPt(a, R - 13);
        const outer = polarPt(a, R + 13);
        return (
          <line
            key={pct}
            x1={inner.x.toFixed(2)} y1={inner.y.toFixed(2)}
            x2={outer.x.toFixed(2)} y2={outer.y.toFixed(2)}
            stroke="#334155"
            strokeWidth="1.5"
          />
        );
      })}

      {/* Zone labels */}
      <text
        x={polarPt(180, R + 28).x}
        y={polarPt(180, R + 28).y + 4}
        textAnchor="middle"
        fill="#16a34a"
        fontSize="9"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
        letterSpacing="0.05em"
      >
        LOW
      </text>
      <text
        x={polarPt(270, R + 28).x}
        y={polarPt(270, R + 28).y + 4}
        textAnchor="middle"
        fill="#f59e0b"
        fontSize="9"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
        letterSpacing="0.05em"
      >
        MED
      </text>
      <text
        x={polarPt(359, R + 28).x - 4}
        y={polarPt(359, R + 28).y + 4}
        textAnchor="middle"
        fill="#dc2626"
        fontSize="9"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
        letterSpacing="0.05em"
      >
        HIGH
      </text>

      {/* Score display */}
      <text
        x={CX}
        y={CY + 44}
        textAnchor="middle"
        fill="#f1f5f9"
        fontSize="40"
        fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
      >
        {RISK_SCORE}
      </text>
      <text
        x={CX}
        y={CY + 60}
        textAnchor="middle"
        fill="#475569"
        fontSize="10"
        fontFamily="Inter, sans-serif"
        letterSpacing="0.1em"
      >
        / 100
      </text>
    </svg>
  );
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-[#0f1629] border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-400 mb-1.5 font-mono">{label} 2024</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-4">
          <span style={{ color: p.color }}>{p.name === "income" ? "Income" : "Expense"}</span>
          <span className="font-mono font-semibold text-white">{p.value}M VND</span>
        </div>
      ))}
    </div>
  );
};

export default function App() {
  const [decision, setDecision] = useState<"none" | "approved" | "rejected">("none");

  return (
    <div
      className="min-h-screen bg-background text-foreground"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      {/* Header */}
      <header className="border-b border-border bg-[#060c18] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Shield className="w-4 h-4 text-blue-400" />
          <span
            className="text-xs font-semibold tracking-[0.15em] text-blue-300 uppercase"
            style={{ fontFamily: "JetBrains Mono, monospace" }}
          >
            VietCredit — Credit Review System
          </span>
        </div>
        <div
          className="flex items-center gap-4 text-xs text-slate-500"
          style={{ fontFamily: "JetBrains Mono, monospace" }}
        >
          <span>
            APP:{" "}
            <span className="text-slate-300">LN-2024-0837</span>
          </span>
          <span className="text-slate-700">|</span>
          <span>
            OFFICER:{" "}
            <span className="text-slate-300">NGUYỄN TRẦN THÙY HƯƠNG</span>
          </span>
          <span className="text-slate-700">|</span>
          <span className="text-slate-600">2024-06-20 · 09:41 ICT</span>
        </div>
      </header>

      <main className="p-5 max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* ── LEFT COLUMN ─────────────────────────────────── */}
          <div className="flex flex-col gap-4">

            {/* Customer Profile */}
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-blue-950 border border-blue-700/40 flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-white text-base tracking-tight">
                      Nguyen Van A
                    </h2>
                    <p
                      className="text-[11px] text-slate-500 mt-0.5"
                      style={{ fontFamily: "JetBrains Mono, monospace" }}
                    >
                      CCCD 079 192 034 821 · DOB 15/03/1989
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-600 uppercase tracking-widest">
                    Credit Age
                  </p>
                  <p
                    className="text-xs text-amber-400 font-semibold mt-0.5"
                    style={{ fontFamily: "JetBrains Mono, monospace" }}
                  >
                    4 yr 2 mo
                  </p>
                </div>
              </div>

              {/* Key metrics */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-[#0a1020] border border-white/5 rounded-lg p-3">
                  <p className="text-[10px] uppercase tracking-widest text-slate-600 mb-1.5">
                    Monthly Income
                  </p>
                  <p
                    className="text-2xl font-bold text-emerald-400 leading-none"
                    style={{ fontFamily: "JetBrains Mono, monospace" }}
                  >
                    30M
                  </p>
                  <p className="text-[10px] text-slate-600 mt-1">VND / month</p>
                </div>
                <div className="bg-[#0a1020] border border-white/5 rounded-lg p-3">
                  <p className="text-[10px] uppercase tracking-widest text-slate-600 mb-1.5">
                    Total Debt
                  </p>
                  <p
                    className="text-2xl font-bold text-red-400 leading-none"
                    style={{ fontFamily: "JetBrains Mono, monospace" }}
                  >
                    50M
                  </p>
                  <p className="text-[10px] text-slate-600 mt-1">VND outstanding</p>
                </div>
                <div className="bg-[#150a0a] border border-red-900/40 rounded-lg p-3">
                  <p className="text-[10px] uppercase tracking-widest text-slate-600 mb-1.5">
                    DTI Ratio
                  </p>
                  <div className="flex items-baseline gap-1.5 leading-none">
                    <p
                      className="text-2xl font-bold text-red-400"
                      style={{ fontFamily: "JetBrains Mono, monospace" }}
                    >
                      42%
                    </p>
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mb-0.5" />
                  </div>
                  <p className="text-[10px] text-amber-500 font-semibold mt-1 uppercase tracking-wide">
                    ⚠ Warning
                  </p>
                </div>
              </div>

              {/* DTI bar */}
              <div className="mb-4">
                <div className="flex justify-between text-[10px] text-slate-600 mb-1">
                  <span>DTI vs Threshold (35%)</span>
                  <span className="text-red-400">+7% over limit</span>
                </div>
                <div className="h-1.5 bg-[#1e2d45] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full relative"
                    style={{
                      width: "42%",
                      background: "linear-gradient(to right, #16a34a 0%, #d97706 57%, #dc2626 83%)",
                    }}
                  />
                </div>
                <div className="relative h-3 mt-0.5">
                  <div className="absolute top-0 w-px h-3 bg-slate-400/60" style={{ left: "35%" }}>
                    <span
                      className="absolute top-2 left-1 text-[9px] text-slate-500"
                      style={{ fontFamily: "JetBrains Mono, monospace" }}
                    >
                      35%
                    </span>
                  </div>
                </div>
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  ["Employer", "FPT Corporation"],
                  ["Loan Purpose", "Home Renovation"],
                  ["Request Amount", "200,000,000 VND"],
                  ["Term / Rate", "36 months @ 9.5%"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="bg-[#0a1020] border border-white/5 rounded px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-[11px] text-slate-500 shrink-0">{label}</span>
                    <span
                      className="text-[11px] text-slate-200 text-right truncate"
                      style={{ fontFamily: "JetBrains Mono, monospace" }}
                    >
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cash Flow Chart */}
            <div className="bg-card border border-border rounded-xl p-5 flex-1">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Cash Flow Analysis
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Jan – Jun 2024 · Source: Statement scrape (millions VND)
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500/80" />
                    <span className="text-slate-500">Income</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-sm bg-red-500/70" />
                    <span className="text-slate-500">Expense</span>
                  </div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={195}>
                <BarChart
                  data={cashFlowData}
                  barCategoryGap="28%"
                  barGap={3}
                  margin={{ top: 4, right: 4, left: -8, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="2 4"
                    stroke="#1e2d45"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{
                      fill: "#475569",
                      fontSize: 10,
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: "#475569",
                      fontSize: 10,
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 40]}
                    tickFormatter={(v) => `${v}M`}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar
                    dataKey="income"
                    fill="#10b981"
                    radius={[3, 3, 0, 0]}
                    opacity={0.85}
                  />
                  <Bar
                    dataKey="expense"
                    fill="#ef4444"
                    radius={[3, 3, 0, 0]}
                    opacity={0.75}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ── RIGHT COLUMN ────────────────────────────────── */}
          <div className="flex flex-col gap-4">

            {/* Risk Score Gauge */}
            <div className="bg-card border border-red-900/30 rounded-xl p-5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-sm font-semibold text-white">Risk Score</h3>
                <span
                  className="text-[10px] text-slate-600 uppercase tracking-widest"
                  style={{ fontFamily: "JetBrains Mono, monospace" }}
                >
                  AI Credit Model v3.1
                </span>
              </div>

              <GaugeChart />

              {/* HIGH RISK badge */}
              <div className="flex flex-col items-center gap-2 mt-0">
                <div className="inline-flex items-center gap-2 bg-red-950/70 border border-red-700/40 rounded-full px-5 py-2">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span
                    className="text-sm font-bold text-red-400 tracking-[0.15em] uppercase"
                    style={{ fontFamily: "JetBrains Mono, monospace" }}
                  >
                    HIGH RISK
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Score 75 exceeds internal approval threshold of 65
                </p>
              </div>

              {/* Linear band */}
              <div className="mt-4 px-1">
                <div className="h-2 rounded-full overflow-hidden flex gap-0.5">
                  <div className="flex-[40] bg-emerald-700/80 rounded-l-full" />
                  <div className="flex-[30] bg-amber-600/80" />
                  <div className="flex-[30] bg-red-700/80 rounded-r-full" />
                </div>
                <div className="relative h-4 mt-0.5">
                  <div
                    className="absolute top-0 flex flex-col items-center"
                    style={{ left: `${RISK_SCORE}%`, transform: "translateX(-50%)" }}
                  >
                    <div className="w-0.5 h-2.5 bg-white/70" />
                    <span
                      className="text-[9px] text-white/70 mt-0.5"
                      style={{ fontFamily: "JetBrains Mono, monospace" }}
                    >
                      {RISK_SCORE}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between text-[9px] text-slate-600 mt-1 px-0.5 uppercase tracking-widest">
                  <span>0 — Low</span>
                  <span>Medium</span>
                  <span>High — 100</span>
                </div>
              </div>
            </div>

            {/* AI Decision Explainer */}
            <div className="bg-card border border-border rounded-xl p-5 flex-1">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-blue-900/50 border border-blue-600/30 flex items-center justify-center">
                    <span
                      className="text-blue-400 text-[9px] font-bold"
                      style={{ fontFamily: "JetBrains Mono, monospace" }}
                    >
                      AI
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">
                    Decision Explainer
                  </h3>
                </div>
                <div className="text-right">
                  <p
                    className="text-[10px] text-slate-500"
                    style={{ fontFamily: "JetBrains Mono, monospace" }}
                  >
                    Confidence:{" "}
                    <span className="text-blue-400">91.3%</span>
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {aiExplanations.map((item, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2.5 rounded-lg px-3 py-2.5 transition-colors ${
                      item.type === "negative"
                        ? "bg-red-950/25 border border-red-900/30 hover:bg-red-950/40"
                        : "bg-emerald-950/25 border border-emerald-900/30 hover:bg-emerald-950/40"
                    }`}
                  >
                    {item.type === "negative" ? (
                      <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    )}
                    <span
                      className={`text-[12px] leading-snug ${
                        item.type === "negative"
                          ? "text-red-200/80"
                          : "text-emerald-200/80"
                      }`}
                    >
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* Factor summary */}
              <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="text-slate-500">Negative factors</span>
                    <span
                      className="text-red-400 font-semibold"
                      style={{ fontFamily: "JetBrains Mono, monospace" }}
                    >
                      3
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#1e2d45] rounded-full overflow-hidden">
                    <div className="h-full w-[60%] bg-red-600 rounded-full" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="text-slate-500">Positive factors</span>
                    <span
                      className="text-emerald-400 font-semibold"
                      style={{ fontFamily: "JetBrains Mono, monospace" }}
                    >
                      2
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#1e2d45] rounded-full overflow-hidden">
                    <div className="h-full w-[40%] bg-emerald-600 rounded-full" />
                  </div>
                </div>
              </div>

              {/* Recommendation chip */}
              <div className="mt-4 flex items-center gap-2 bg-red-950/30 border border-red-800/25 rounded-lg px-3 py-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                <p className="text-[11px] text-amber-200/70">
                  Model recommendation:{" "}
                  <span className="font-semibold text-amber-300">
                    Reject
                  </span>{" "}
                  — elevated repayment risk due to DTI breach and prior delinquency.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── ACTION BUTTONS ───────────────────────────────── */}
        <div className="mt-4 flex gap-3">
          <button
            onClick={() => setDecision(decision === "approved" ? "none" : "approved")}
            className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-base tracking-wide transition-all duration-200 cursor-pointer select-none ${
              decision === "approved"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/40"
                : "bg-emerald-600/10 border-2 border-emerald-700/50 text-emerald-400 hover:bg-emerald-600/20 hover:border-emerald-600/60"
            }`}
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            <CheckCircle className="w-5 h-5" />
            {decision === "approved" ? "✓ Application Approved" : "Approve Application"}
          </button>
          <button
            onClick={() => setDecision(decision === "rejected" ? "none" : "rejected")}
            className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-base tracking-wide transition-all duration-200 cursor-pointer select-none ${
              decision === "rejected"
                ? "bg-red-600 text-white shadow-lg shadow-red-900/40"
                : "bg-red-600/10 border-2 border-red-700/50 text-red-400 hover:bg-red-600/20 hover:border-red-600/60"
            }`}
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            <XCircle className="w-5 h-5" />
            {decision === "rejected" ? "✗ Application Rejected" : "Reject Application"}
          </button>
        </div>

        {decision !== "none" && (
          <div
            className={`mt-3 px-4 py-3 rounded-lg text-[12px] font-medium flex items-center gap-2 ${
              decision === "approved"
                ? "bg-emerald-950/50 border border-emerald-800/30 text-emerald-300"
                : "bg-red-950/50 border border-red-800/30 text-red-300"
            }`}
            style={{ fontFamily: "JetBrains Mono, monospace" }}
          >
            <span className="opacity-70">DECISION RECORDED</span>
            <span className="text-slate-600">|</span>
            {decision === "approved"
              ? "LN-2024-0837 approved — forwarded to disbursement team. Estimated release: 3–5 business days."
              : "LN-2024-0837 rejected — applicant notification will be dispatched within 24h. Ref: Policy §4.2 (DTI)."}
          </div>
        )}
      </main>
    </div>
  );
}
