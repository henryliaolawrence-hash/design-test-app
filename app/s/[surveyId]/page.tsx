"use client";

import Image from "next/image";
import { useMemo, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { SURVEYS } from "../../../lib/surveys";

const PURCHASE_INTENT_OPTIONS = [
  "Definitely would buy",
  "Probably would buy",
  "Might consider",
  "Probably wouldn’t",
  "Definitely wouldn’t",
] as const;

const BRAND_FEEL_OPTIONS = [
  "Premium",
  "Healthy",
  "Protein-focused",
  "Authentic",
  "Modern",
  "Generic",
  "Other",
] as const;

type PurchaseIntent = (typeof PURCHASE_INTENT_OPTIONS)[number];
type BrandFeel = (typeof BRAND_FEEL_OPTIONS)[number];

export default function SurveyPage() {
  const params = useParams();
  const surveyId = (params as any)?.surveyId as string | undefined;
  const survey = useMemo(() => (surveyId ? SURVEYS[surveyId] : undefined), [surveyId]);

  const [selected, setSelected] = useState<"A" | "B" | "C" | "D" | null>(null);

  // Q2–Q5
  const [emotionalReason, setEmotionalReason] = useState("");
  const [clarity, setClarity] = useState("");
  const [purchaseIntent, setPurchaseIntent] = useState<PurchaseIntent | "">("");
  const [brandFeels, setBrandFeels] = useState<BrandFeel[]>([]);
  const [brandOther, setBrandOther] = useState("");

  // Optional email capture
  const [email, setEmail] = useState("");

  // Zoom modal
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  // Close zoom on ESC
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setZoomSrc(null);
    }
    if (zoomSrc) window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomSrc]);

  function toggleBrandFeel(v: BrandFeel) {
    setError("");

    setBrandFeels((prev) => {
      const exists = prev.includes(v);
      if (exists) {
        const next = prev.filter((x) => x !== v);
        if (v === "Other") setBrandOther("");
        return next;
      }

      // hard limit: max 2
      if (prev.length >= 2) {
        setError("Please select up to 2 brand feels.");
        return prev;
      }

      return [...prev, v];
    });
  }

  const needsOtherText = brandFeels.includes("Other");

  const emailTrim = email.trim();
  const emailLooksOk =
    emailTrim.length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim);

  const canSubmit =
    !!selected &&
    emotionalReason.trim().length > 0 &&
    clarity.trim().length > 0 &&
    purchaseIntent !== "" &&
    brandFeels.length >= 1 &&
    brandFeels.length <= 2 &&
    (!needsOtherText || brandOther.trim().length > 0) &&
    emailLooksOk;

  async function onSubmit() {
    if (!canSubmit) {
      setError(
        !emailLooksOk
          ? "That email doesn’t look valid (or leave it blank)."
          : "Please complete: Why you chose it, Clarity, Purchase intent, and Brand feel (up to 2). If you chose Other, add text."
      );
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const resp = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          test_id: survey!.id,
          choice: selected,

          // new structured fields
          emotionalReason,
          clarity,
          purchaseIntent,
          brandFeels,
          brandOther: needsOtherText ? brandOther : "",
          email: emailTrim || "",

          // legacy fields (safe to keep)
          comment: emotionalReason,
          likelihood: purchaseIntent,
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || data?.ok === false) throw new Error(data?.error || "Submit failed");

      setDone(true);
    } catch (e: any) {
      setError(e?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (!survey) {
    return (
      <div className="page">
        <div className="card center">
          <div className="titlePlain">Survey not found</div>
          <div className="muted">Check the link or survey ID.</div>
        </div>
        <style>{css}</style>
      </div>
    );
  }

  if (done) {
    return (
      <div className="page">
        <div className="card center">
          <div className="titlePlain">Thank you!</div>
          <div className="muted">Your response has been recorded.</div>
        </div>
        <style>{css}</style>
      </div>
    );
  }

  return (
    <div className="page">
      {/* Header (brand-neutral) */}
      <div className="header">
        <div className="title">You’re Helping Launch Our New Snack 🚀</div>
        <div className="subtitle">
          If you saw these on Amazon, which would you be most likely to buy?
          <br />
          <strong>Fast gut reactions are best.</strong>
        </div>
      </div>

      {/* 1) Choice */}
      <div className="card">
        <div className="sectionTitle">1) Which design would you buy?</div>

        <div className="grid4">
          {survey.options.map((opt) => {
            const isSelected = selected === opt.id;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelected(opt.id)}
                className={`tile ${isSelected ? "tileSelected" : ""}`}
              >
                <div
                  className="imgWrap"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomSrc(opt.imageUrl);
                  }}
                  style={{ cursor: "zoom-in" }}
                >
                  <div className="zoomHint">Click to zoom</div>

                  <Image
                    src={opt.imageUrl}
                    alt={opt.label}
                    fill
                    className="img"
                    sizes="(max-width: 900px) 100vw, 25vw"
                    priority={opt.id === "A"}
                  />
                </div>

                <div className="tileFooter">
                  <div className="pill">
                    {opt.label}
                    {isSelected ? <span className="check">✓</span> : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2–5 + email */}
      <div className="card">
        <div className="sectionTitle">2) Why did you choose this design?</div>
        <div className="muted" style={{ marginTop: -4, marginBottom: 10 }}>
          One sentence is enough.
        </div>
        <textarea
          value={emotionalReason}
          onChange={(e) => setEmotionalReason(e.target.value)}
          className="input textarea"
          rows={3}
          placeholder="What stood out? What felt premium / tasty / trustworthy?"
        />

        <div className="divider" />

        <div className="sectionTitle">
          3) Before reading closely, what did you think this product was?
        </div>
        <input
          value={clarity}
          onChange={(e) => setClarity(e.target.value)}
          className="input"
          placeholder='e.g., "chips", "crackers", "protein snack", "not sure"...'
        />

        <div className="divider" />

        <div className="sectionTitle">
          4) If this was $5.99 on Amazon, how likely are you to buy it?
        </div>
        <select
          value={purchaseIntent}
          onChange={(e) => setPurchaseIntent(e.target.value as any)}
          className="input"
        >
          <option value="">Select…</option>
          {PURCHASE_INTENT_OPTIONS.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>

        <div className="divider" />

        <div className="sectionTitle">
          5) Based on this packaging alone, what does this brand feel like?{" "}
          <span className="mutedInline">(Select up to 2)</span>
        </div>

        <div className="chips">
          {BRAND_FEEL_OPTIONS.map((v) => {
            const active = brandFeels.includes(v);
            return (
              <button
                key={v}
                type="button"
                className={`chip ${active ? "chipActive" : ""}`}
                onClick={() => toggleBrandFeel(v)}
              >
                {v}
              </button>
            );
          })}
        </div>

        {needsOtherText ? (
          <div style={{ marginTop: 12 }}>
            <label className="label">Other (please specify)</label>
            <input
              value={brandOther}
              onChange={(e) => setBrandOther(e.target.value)}
              className="input"
              placeholder="Type your answer…"
            />
          </div>
        ) : null}

        <div className="divider" />

        <div className="giftBox">
          <div className="giftTitle">🎁 Get early access + free samples when we launch</div>
          <div className="muted" style={{ marginTop: 6 }}>
            Optional — leave your email and we’ll reach out to ship samples (for real).
          </div>

          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            placeholder="Email (optional)"
            inputMode="email"
            autoComplete="email"
            style={{ marginTop: 10 }}
          />

          {!emailLooksOk ? (
            <div className="error" style={{ marginTop: 10 }}>
              That email doesn’t look valid (or leave it blank).
            </div>
          ) : null}

          <div className="tiny">
            No spam. We’ll only contact you about launch + sample logistics.
          </div>
        </div>

        {error ? <div className="error">{error}</div> : null}
      </div>

      {/* Submit */}
      <div className="submitBar">
        <div className="muted" style={{ marginTop: 0 }}>
          {selected ? (
            <>
              Selected: <span className="strong">{selected}</span>
            </>
          ) : (
            "Select a design to start."
          )}
        </div>

        <button onClick={onSubmit} disabled={!canSubmit || submitting} className="submitBtn">
          {submitting ? "Submitting…" : "Submit"}
        </button>
      </div>

      {/* Zoom modal */}
      {zoomSrc && (
        <div className="zoomOverlay" onClick={() => setZoomSrc(null)}>
          <div className="zoomContent" onClick={(e) => e.stopPropagation()}>
            <img src={zoomSrc} className="zoomImage" alt="Zoomed packaging" />
            <div className="zoomCloseHint">Click outside or press Esc to close</div>
          </div>
        </div>
      )}

      <style>{css}</style>
    </div>
  );
}

const css = `
  :root{
    --bg:#f6f7fb;
    --card:#ffffff;
    --text:#111827;
    --muted:#6b7280;
    --border: rgba(17,24,39,0.12);
    --shadow: 0 10px 25px rgba(17,24,39,0.06);
    --accent:#7c3aed;
    --accent2:#06b6d4;
  }
  *{ box-sizing:border-box; }
  body{ margin:0; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; background: var(--bg); color: var(--text); }

  .page{ max-width:1180px; margin:0 auto; padding:28px 20px 40px; }

  .header{
    background: linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.10));
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 20px 18px 18px;
    box-shadow: var(--shadow);
    margin-bottom: 16px;
  }
  .title{
    font-size: 34px;
    font-weight: 950;
    letter-spacing: -0.03em;
    line-height: 1.05;
    background: linear-gradient(135deg, #7c3aed, #06b6d4);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .titlePlain{
    font-size: 24px;
    font-weight: 900;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }
  .subtitle{
    margin-top: 10px;
    font-size: 15px;
    font-weight: 500;
    color: #374151;
    line-height: 1.4;
  }
  .subtitle strong{ font-weight: 800; }

  .muted{ color:var(--muted); font-size:13px; margin-top:6px; }
  .mutedInline{ color:var(--muted); font-size:13px; font-weight:650; }
  .strong{ color:var(--text); font-weight:900; }

  .card{
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 16px;
    box-shadow: var(--shadow);
    margin-top: 14px;
  }
  .center{ text-align:center; padding: 26px; }

  .sectionTitle{ font-size:15px; font-weight:850; margin-bottom: 10px; }
  .divider{ height:1px; background: rgba(17,24,39,0.10); margin: 16px 0; }

  /* GRID: 1 col mobile, 2 col tablet, 4 col desktop */
  .grid4{ display:grid; gap:14px; grid-template-columns: 1fr; }
  @media (min-width: 740px){ .grid4{ grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (min-width: 980px){ .grid4{ grid-template-columns: repeat(4, minmax(0, 1fr)); } }

  .tile{
    appearance:none;
    border: 1px solid var(--border);
    border-radius: 18px;
    background: #fff;
    overflow:hidden;
    cursor:pointer;
    text-align:left;
    padding:0;
    transition: transform .08s ease, box-shadow .12s ease, border-color .12s ease;
  }
  .tile:hover{ transform: translateY(-1px); box-shadow: 0 14px 30px rgba(17,24,39,0.10); }
  .tileSelected{
    border-color: rgba(124,58,237,0.6);
    box-shadow: 0 0 0 3px rgba(124,58,237,0.18), 0 14px 30px rgba(17,24,39,0.10);
  }

  .imgWrap{
    position:relative;
    width:100%;
    height:190px;
    background:#f3f4f6;
  }
  @media (min-width:980px){ .imgWrap{ height:200px; } }

  .zoomHint{
    position:absolute;
    top:10px;
    left:10px;
    z-index:2;
    font-size:12px;
    font-weight:700;
    color:#111827;
    background: rgba(255,255,255,0.85);
    border: 1px solid rgba(17,24,39,0.12);
    padding: 6px 10px;
    border-radius: 999px;
    backdrop-filter: blur(6px);
  }

  .img{ object-fit: contain; padding: 14px; }

  .tileFooter{ padding: 12px 12px 14px; text-align:center; }
  .pill{
    display:inline-flex; align-items:center; gap:8px;
    padding: 6px 10px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: rgba(17,24,39,0.03);
    font-size: 12px;
    color: var(--muted);
    margin: 0 auto;
  }
  .check{
    display:inline-flex; width:18px; height:18px; border-radius:999px;
    align-items:center; justify-content:center;
    background: rgba(124,58,237,0.14);
    color: var(--accent);
    font-weight: 900;
    font-size: 12px;
  }

  .label{ display:block; font-size:13px; font-weight:700; color:#374151; margin-bottom:8px; }
  .input{
    width:100%;
    border-radius: 14px;
    border: 1px solid rgba(17,24,39,0.18);
    padding: 12px 12px;
    font-size: 14px;
    outline: none;
    background: #fff;
  }
  .input:focus{ border-color: rgba(124,58,237,0.55); box-shadow: 0 0 0 3px rgba(124,58,237,0.12); }
  .textarea{ resize: vertical; }

  .chips{
    display:flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 6px;
  }
  .chip{
    border: 1px solid rgba(17,24,39,0.16);
    background: rgba(17,24,39,0.03);
    color: #374151;
    border-radius: 999px;
    padding: 9px 12px;
    font-size: 13px;
    cursor: pointer;
  }
  .chipActive{
    border-color: rgba(124,58,237,0.55);
    background: rgba(124,58,237,0.12);
    color: #3b0764;
    font-weight: 800;
  }

  .giftBox{
    border: 1px dashed rgba(124,58,237,0.35);
    background: linear-gradient(135deg, rgba(124,58,237,0.06), rgba(6,182,212,0.05));
    border-radius: 18px;
    padding: 14px;
  }
  .giftTitle{
    font-size: 15px;
    font-weight: 900;
    letter-spacing: -0.01em;
  }
  .tiny{
    margin-top: 10px;
    font-size: 12px;
    color: var(--muted);
  }

  .error{ margin-top: 12px; color: #b91c1c; font-size: 13px; font-weight: 700; }

  .submitBar{
    margin-top: 16px;
    background: rgba(255,255,255,0.85);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 14px;
    box-shadow: var(--shadow);
    display:flex;
    align-items:center;
    justify-content: space-between;
    gap: 12px;
    position: sticky;
    bottom: 12px;
    backdrop-filter: blur(10px);
    z-index: 10;
  }
  .submitBtn{
    border:none;
    border-radius: 14px;
    padding: 12px 18px;
    font-size: 14px;
    font-weight: 900;
    color: white;
    cursor: pointer;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    box-shadow: 0 10px 22px rgba(124,58,237,0.25);
    min-width: 170px;
  }
  .submitBtn:hover{ filter: brightness(1.02); transform: translateY(-1px); }
  .submitBtn:disabled{
    cursor:not-allowed;
    background: #e5e7eb;
    color: #9ca3af;
    box-shadow:none;
    transform:none;
  }

  /* ZOOM MODAL */
  .zoomOverlay{
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.78);
    display:flex;
    align-items:center;
    justify-content:center;
    z-index: 1000;
    padding: 18px;
  }
  .zoomContent{
    max-width: min(1100px, 96vw);
    max-height: 92vh;
    display:flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  .zoomImage{
    max-width: 96vw;
    max-height: 86vh;
    object-fit: contain;
    border-radius: 14px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.45);
    background: rgba(255,255,255,0.04);
  }
  .zoomCloseHint{
    font-size: 12px;
    color: rgba(255,255,255,0.75);
  }
`;