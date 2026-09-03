import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const webhookUrl =
      process.env.GOOGLE_SHEETS_WEBHOOK_URL ||
      process.env.GOOGLE_WEBHOOK_URL;

    if (!webhookUrl) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Missing GOOGLE_WEBHOOK_URL or GOOGLE_SHEETS_WEBHOOK_URL in env",
        },
        { status: 500 }
      );
    }

    const payload = {
      test_id: body.test_id || "",
      choice: body.choice || "",

      // Flavor survey fields
      himalayanSaltIntent: body.himalayanSaltIntent || "",
      sweetChiliIntent: body.sweetChiliIntent || "",
      sweetGlazeIntent: body.sweetGlazeIntent || "",
      preferredPair: body.preferredPair || "",
      leastFlavor: body.leastFlavor || "",
      leastFlavorWhy: body.leastFlavorWhy || "",
      spicePreference: body.spicePreference || "",
      overallPurchaseIntent: body.overallPurchaseIntent || "",
      attentionComment: body.attentionComment || "",

      // Existing packaging / legacy fields
      emotionalReasoning: body.emotionalReasoning || "",
      clarity: body.clarity || "",
      purchaseIntent: body.purchaseIntent || "",
      brandFeels: body.brandFeels || "",
      brandOther: body.brandOther || "",
      email: body.email || "",
      comment: body.comment || "",
      likelihood: body.likelihood || "",
    };

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const text = await response.text();

    let data: any = {};

    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    if (!response.ok || data?.ok === false) {
      return NextResponse.json(
        {
          ok: false,
          error: data?.error || "Google Sheets webhook failed",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    return NextResponse.json(
      {
        ok: false,
        error: error?.message || "Submit failed",
      },
      { status: 500 }
    );
  }
}