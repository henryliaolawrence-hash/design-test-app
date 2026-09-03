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

const FLAVOR_NAMES = {
  A: "Himalayan Salt",
  B: "Sweet Chili",
  C: "Sweet Glaze",
} as const;

const FLAVOR_PAIRS = [
  "Himalayan Salt + Sweet Glaze",
  "Himalayan Salt + Sweet Chili",
  "Sweet Glaze + Sweet Chili",
] as const;

const SPICE_OPTIONS = [
  "I love spicy snacks",
  "I like some spice",
  "I usually prefer non-spicy snacks",
  "I avoid spicy foods",
] as const;

type PurchaseIntent = (typeof PURCHASE_INTENT_OPTIONS)[number];

export default function SurveyPage() {
  const params = useParams();
  const surveyId = (params as any)?.surveyId as string | undefined;

  const survey = useMemo(
    () => (surveyId ? SURVEYS[surveyId] : undefined),
    [surveyId]
  );

  const isFlavorSurvey = surveyId === "lumbung-flavors-v1";

  // Q1
  const [selected, setSelected] =
    useState<"A" | "B" | "C" | "D" | null>(null);

  // Q2
  const [flavorIntent, setFlavorIntent] = useState<
    Record<string, PurchaseIntent | "">
  >({
    "Himalayan Salt": "",
    "Sweet Chili": "",
    "Sweet Glaze": "",
  });

  // Q3
  const [preferredPair, setPreferredPair] = useState("");

  // Q4
  const [leastFlavor, setLeastFlavor] = useState("");
  const [leastFlavorWhy, setLeastFlavorWhy] = useState("");

  // Q5
  const [spicePreference, setSpicePreference] = useState("");

  // Q6
  const [overallPurchaseIntent, setOverallPurchaseIntent] =
    useState<PurchaseIntent | "">("");

  // Q7
  const [attentionComment, setAttentionComment] = useState("");

  // Optional email
  const [email, setEmail] = useState("");

  // Zoom
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);

  // Submission
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setZoomSrc(null);
    }

    if (zoomSrc) window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomSrc]);

  const emailTrim = email.trim();

  const emailLooksOk =
    emailTrim.length === 0 ||
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim);

  const canSubmit =
    !!selected &&
    flavorIntent["Himalayan Salt"] !== "" &&
    flavorIntent["Sweet Chili"] !== "" &&
    flavorIntent["Sweet Glaze"] !== "" &&
    preferredPair !== "" &&
    leastFlavor !== "" &&
    spicePreference !== "" &&
    overallPurchaseIntent !== "" &&
    emailLooksOk;

  async function onSubmit() {
    if (!canSubmit) {
      setError(
        !emailLooksOk
          ? "That email doesn’t look valid (or leave it blank)."
          : "Please complete all required questions."
      );
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const flavorChoice =
        selected && selected !== "D"
          ? FLAVOR_NAMES[selected]
          : "";

      const payload = {
        test_id: survey!.id,

        // Q1: favorite flavor
        choice: flavorChoice,

        // Q2: demand by flavor
        himalayanSaltIntent: flavorIntent["Himalayan Salt"],
        sweetChiliIntent: flavorIntent["Sweet Chili"],
        sweetGlazeIntent: flavorIntent["Sweet Glaze"],

        // Q3: preferred 2-flavor portfolio
        preferredPair,

        // Q4: rejection risk
        leastFlavor,
        leastFlavorWhy,

        // Q5: spicy-food diagnostic
        spicePreference,

        // Q6: overall product demand
        overallPurchaseIntent,

        // Q7: spontaneous product appeal
        attentionComment,

        // Optional sample signup
        email: emailTrim || "",

        // Legacy fields
        comment: attentionComment,
        likelihood: overallPurchaseIntent,
      };

      const resp = await fetch("/api/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await resp.json().catch(() => ({}));

      if (!resp.ok || data?.ok === false) {
        throw new Error(data?.error || "Submit failed");
      }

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

  if (!isFlavorSurvey) {
    return (
      <div className="page">
        <div className="card center">
          <div className="titlePlain">Survey unavailable</div>
          <div className="muted">
            This survey is not currently being run.
          </div>
        </div>
        <style>{css}</style>
      </div>
    );
  }

  if (done) {
    return (
      <div className="page">
        <div className="card center">
          <div className="titlePlain">Thank you! 🎉</div>
          <div className="muted">
            Your response has been recorded.
          </div>
        </div>
        <style>{css}</style>
      </div>
    );
  }

  return (
    <div className="page">
      {/* HEADER */}
      <div className="header">
        <div className="title">
          Help Us Pick Our Launch Flavors 🌱
        </div>

        <div className="subtitle">
          We’re launching a new crunchy plant-based snack and need your gut reaction.
          <br />
          <strong>Takes about 60 seconds.</strong>
        </div>
      </div>

      {/* Q1 */}
      <div className="card">
        <div className="sectionTitle">
          1) Which flavor would you be MOST excited to try?
        </div>

        <div className="grid3">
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
                >
                  <div className="zoomHint">Click to zoom</div>

                  <Image
                    src={opt.imageUrl}
                    alt={opt.label}
                    fill
                    className="img"
                    sizes="(max-width: 700px) 100vw, 33vw"
                    priority={opt.id === "A"}
                  />
                </div>

                <div className="tileFooter">
                  <div className="flavorLabel">
                    {opt.label}
                    {isSelected ? <span className="check">✓</span> : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Q2 */}
      <div className="card">
        <div className="sectionTitle">
          2) How interested would you be in buying each flavor?
        </div>

        <div className="muted questionHelp">
          Give us your gut reaction to each one.
        </div>

        {Object.values(FLAVOR_NAMES).map((flavor) => (
          <div className="flavorRow" key={flavor}>
            <div className="flavorRowName">{flavor}</div>

            <select
              className="input"
              value={flavorIntent[flavor]}
              onChange={(e) =>
                setFlavorIntent((prev) => ({
                  ...prev,
                  [flavor]: e.target.value as PurchaseIntent,
                }))
              }
            >
              <option value="">Select…</option>

              {PURCHASE_INTENT_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* Q3 */}
      <div className="card">
        <div className="sectionTitle">
          3) If we launched only TWO flavors, which pair would you most want to see?
        </div>

        <div className="choiceStack">
          {FLAVOR_PAIRS.map((pair) => (
            <button
              key={pair}
              type="button"
              className={`choiceButton ${
                preferredPair === pair ? "choiceButtonActive" : ""
              }`}
              onClick={() => setPreferredPair(pair)}
            >
              {pair}
            </button>
          ))}
        </div>
      </div>

      {/* Q4 */}
      <div className="card">
        <div className="sectionTitle">
          4) Which flavor would you be LEAST likely to buy?
        </div>

        <div className="choiceStack">
          {[
            "Himalayan Salt",
            "Sweet Glaze",
            "Sweet Chili",
            "I’d happily buy all three",
          ].map((option) => (
            <button
              key={option}
              type="button"
              className={`choiceButton ${
                leastFlavor === option ? "choiceButtonActive" : ""
              }`}
              onClick={() => setLeastFlavor(option)}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="optionalQuestion">
          <div className="label">
            Why? <span className="mutedInline">(optional)</span>
          </div>

          <input
            value={leastFlavorWhy}
            onChange={(e) => setLeastFlavorWhy(e.target.value)}
            className="input"
            placeholder="What makes you less interested in this flavor?"
          />
        </div>
      </div>

      {/* Q5 */}
      <div className="card">
        <div className="sectionTitle">
          5) Which statement best describes you?
        </div>

        <div className="muted questionHelp">
          Thinking specifically about spicy food.
        </div>

        <div className="choiceStack">
          {SPICE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={`choiceButton ${
                spicePreference === option ? "choiceButtonActive" : ""
              }`}
              onClick={() => setSpicePreference(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Q6 */}
      <div className="card">
        <div className="sectionTitle">
          6) Overall, how likely would you be to buy this product if you saw it for $5.99 on Amazon?
        </div>

        <div className="choiceStack">
          {PURCHASE_INTENT_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={`choiceButton ${
                overallPurchaseIntent === option ? "choiceButtonActive" : ""
              }`}
              onClick={() => setOverallPurchaseIntent(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Q7 */}
      <div className="card">
        <div className="sectionTitle">
          7) What caught your attention about this product, if anything?
        </div>

        <div className="muted questionHelp">
          Optional — one sentence is enough.
        </div>

        <textarea
          value={attentionComment}
          onChange={(e) => setAttentionComment(e.target.value)}
          className="input textarea"
          rows={3}
          placeholder="What stood out to you?"
        />
      </div>

      {/* EMAIL */}
      <div className="card">
        <div className="giftBox">
          <div className="giftTitle">
            🎁 Get early access + free samples when we launch
          </div>

          <div className="muted" style={{ marginTop: 6 }}>
            Optional — leave your email and we’ll reach out about samples.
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
            <div className="error">
              That email doesn’t look valid (or leave it blank).
            </div>
          ) : null}

          <div className="tiny">
            No spam. We’ll only contact you about launch + sample logistics.
          </div>
        </div>

        {error ? <div className="error">{error}</div> : null}
      </div>

      {/* SUBMIT */}
      <div className="submitBar">
        <div className="muted" style={{ marginTop: 0 }}>
          {selected ? (
            <>
              Most excited to try:{" "}
              <span className="strong">
                {selected !== "D" ? FLAVOR_NAMES[selected] : ""}
              </span>
            </>
          ) : (
            "Start with your favorite flavor above."
          )}
        </div>

        <button
          onClick={onSubmit}
          disabled={!canSubmit || submitting}
          className="submitBtn"
        >
          {submitting ? "Submitting…" : "Submit"}
        </button>
      </div>

      {/* ZOOM */}
      {zoomSrc && (
        <div
          className="zoomOverlay"
          onClick={() => setZoomSrc(null)}
        >
          <div
            className="zoomContent"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={zoomSrc}
              className="zoomImage"
              alt="Zoomed flavor"
            />

            <div className="zoomCloseHint">
              Click outside or press Esc to close
            </div>
          </div>
        </div>
      )}

      <style>{css}</style>
    </div>
  );
}

const css = `
  :root {
    --bg: #f6f7fb;
    --card: #ffffff;
    --text: #111827;
    --muted: #6b7280;
    --border: rgba(17,24,39,0.12);
    --shadow: 0 10px 25px rgba(17,24,39,0.06);
    --accent: #7c3aed;
    --accent2: #06b6d4;
  }

  * { box-sizing: border-box; }

  body {
    margin: 0;
    font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial;
    background: var(--bg);
    color: var(--text);
  }

  .page {
    max-width: 1180px;
    margin: 0 auto;
    padding: 28px 20px 40px;
  }

  .header {
    background: linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.10));
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 20px 18px 18px;
    box-shadow: var(--shadow);
    margin-bottom: 16px;
  }

  .title {
    font-size: 34px;
    font-weight: 950;
    letter-spacing: -0.03em;
    line-height: 1.05;
    background: linear-gradient(135deg, #7c3aed, #06b6d4);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .titlePlain {
    font-size: 24px;
    font-weight: 900;
  }

  .subtitle {
    margin-top: 10px;
    font-size: 15px;
    color: #374151;
    line-height: 1.4;
  }

  .muted {
    color: var(--muted);
    font-size: 13px;
    margin-top: 6px;
  }

  .mutedInline {
    color: var(--muted);
    font-size: 13px;
    font-weight: 650;
  }

  .strong {
    color: var(--text);
    font-weight: 900;
  }

  .card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 16px;
    box-shadow: var(--shadow);
    margin-top: 14px;
  }

  .center {
    text-align: center;
    padding: 26px;
  }

  .sectionTitle {
    font-size: 15px;
    font-weight: 850;
    margin-bottom: 10px;
  }

  .questionHelp {
    margin-top: -4px;
    margin-bottom: 12px;
  }

  .grid3 {
    display: grid;
    gap: 14px;
    grid-template-columns: 1fr;
  }

  @media (min-width: 740px) {
    .grid3 {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  .tile {
    appearance: none;
    border: 1px solid var(--border);
    border-radius: 18px;
    background: #fff;
    overflow: hidden;
    cursor: pointer;
    text-align: left;
    padding: 0;
    transition: transform .08s ease, box-shadow .12s ease, border-color .12s ease;
  }

  .tile:hover {
    transform: translateY(-1px);
    box-shadow: 0 14px 30px rgba(17,24,39,0.10);
  }

  .tileSelected {
    border-color: rgba(124,58,237,0.6);
    box-shadow: 0 0 0 3px rgba(124,58,237,0.18), 0 14px 30px rgba(17,24,39,0.10);
  }

  .imgWrap {
    position: relative;
    width: 100%;
    height: 270px;
    background: #f3f4f6;
    cursor: zoom-in;
  }

  .zoomHint {
    position: absolute;
    top: 10px;
    left: 10px;
    z-index: 2;
    font-size: 12px;
    font-weight: 700;
    color: #111827;
    background: rgba(255,255,255,0.85);
    border: 1px solid rgba(17,24,39,0.12);
    padding: 6px 10px;
    border-radius: 999px;
  }

  .img {
    object-fit: contain;
    padding: 14px;
  }

  .tileFooter {
    padding: 12px 12px 14px;
    text-align: center;
  }

  .flavorLabel {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    font-size: 15px;
    font-weight: 850;
  }

  .check {
    display: inline-flex;
    width: 18px;
    height: 18px;
    border-radius: 999px;
    align-items: center;
    justify-content: center;
    background: rgba(124,58,237,0.14);
    color: var(--accent);
    font-weight: 900;
    font-size: 12px;
  }

  .flavorRow {
    display: grid;
    grid-template-columns: 180px 1fr;
    gap: 12px;
    align-items: center;
    padding: 9px 0;
  }

  .flavorRowName {
    font-size: 14px;
    font-weight: 800;
  }

  @media (max-width: 600px) {
    .flavorRow {
      grid-template-columns: 1fr;
      gap: 6px;
    }
  }

  .input {
    width: 100%;
    border-radius: 14px;
    border: 1px solid rgba(17,24,39,0.18);
    padding: 12px;
    font-size: 14px;
    outline: none;
    background: #fff;
  }

  .input:focus {
    border-color: rgba(124,58,237,0.55);
    box-shadow: 0 0 0 3px rgba(124,58,237,0.12);
  }

  .textarea {
    resize: vertical;
  }

  .choiceStack {
    display: flex;
    flex-direction: column;
    gap: 9px;
    margin-top: 8px;
  }

  .choiceButton {
    width: 100%;
    text-align: left;
    border: 1px solid rgba(17,24,39,0.16);
    background: #fff;
    color: #374151;
    border-radius: 14px;
    padding: 12px 14px;
    font-size: 14px;
    cursor: pointer;
  }

  .choiceButton:hover {
    background: rgba(124,58,237,0.04);
  }

  .choiceButtonActive {
    border-color: rgba(124,58,237,0.55);
    background: rgba(124,58,237,0.10);
    color: #3b0764;
    font-weight: 800;
  }

  .optionalQuestion {
    margin-top: 16px;
  }

  .label {
    display: block;
    font-size: 13px;
    font-weight: 700;
    color: #374151;
    margin-bottom: 8px;
  }

  .giftBox {
    border: 1px dashed rgba(124,58,237,0.35);
    background: linear-gradient(135deg, rgba(124,58,237,0.06), rgba(6,182,212,0.05));
    border-radius: 18px;
    padding: 14px;
  }

  .giftTitle {
    font-size: 15px;
    font-weight: 900;
  }

  .tiny {
    margin-top: 10px;
    font-size: 12px;
    color: var(--muted);
  }

  .error {
    margin-top: 12px;
    color: #b91c1c;
    font-size: 13px;
    font-weight: 700;
  }

  .submitBar {
    margin-top: 16px;
    background: rgba(255,255,255,0.90);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 14px;
    box-shadow: var(--shadow);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    position: sticky;
    bottom: 12px;
    backdrop-filter: blur(10px);
    z-index: 10;
  }

  .submitBtn {
    border: none;
    border-radius: 14px;
    padding: 12px 18px;
    font-size: 14px;
    font-weight: 900;
    color: white;
    cursor: pointer;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    min-width: 170px;
  }

  .submitBtn:disabled {
    cursor: not-allowed;
    background: #e5e7eb;
    color: #9ca3af;
  }

  .zoomOverlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.78);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 18px;
  }

  .zoomContent {
    max-width: min(1100px,96vw);
    max-height: 92vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .zoomImage {
    max-width: 96vw;
    max-height: 86vh;
    object-fit: contain;
    border-radius: 14px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.45);
  }

  .zoomCloseHint {
    font-size: 12px;
    color: rgba(255,255,255,0.75);
  }
`;