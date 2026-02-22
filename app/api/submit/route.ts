import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Accept either env var name (so you don't get stuck)
    const webhookUrl =
      process.env.GOOGLE_WEBHOOK_URL || process.env.GOOGLE_SHEETS_WEBHOOK_URL;

    if (!webhookUrl) {
      return NextResponse.json(
        { ok: false, error: "Missing GOOGLE_WEBHOOK_URL or GOOGLE_SHEETS_WEBHOOK_URL in env" },
        { status: 500 }
      );
    }

    const test_id = String(body?.test_id ?? "");
    const choice = String(body?.choice ?? "");
    if (!test_id || !choice) {
      return NextResponse.json({ ok: false, error: "Missing test_id or choice" }, { status: 400 });
    }

    // Old fields (backward compatible)
    const comment = String(body?.comment ?? "");
    const likelihood = String(body?.likelihood ?? "");

    // New fields
    const emotionalReason = String(body?.emotionalReason ?? comment ?? "");
    const clarity = String(body?.clarity ?? "");
    const purchaseIntent = String(body?.purchaseIntent ?? likelihood ?? "");
    const brandFeels = Array.isArray(body?.brandFeels) ? body.brandFeels.map(String) : [];
    const brandOther = String(body?.brandOther ?? "");
    const email = String(body?.email ?? "");

    const payload = {
      test_id,
      choice,
      emotionalReason,
      clarity,
      purchaseIntent,
      brandFeels,
      brandOther,
      email,
      comment,
      likelihood,
    };

    const resp = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await resp.json().catch(() => ({}));

    if (!resp.ok || data?.ok === false) {
      return NextResponse.json(
        { ok: false, error: data?.error || `Webhook failed (${resp.status})` },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}