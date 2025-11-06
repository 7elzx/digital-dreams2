import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { prompt, style, size } = await req.json();

    const apiKey = process.env.STABILITY_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing STABILITY_API_KEY" }, { status: 500 });
    }

    const aspect_ratio = "2:3";
      

    const finalPrompt = `${prompt}. Style: ${style}. High detail, clean composition, cinematic lighting, poster design, crisp edges, print-ready look.`;

    const form = new FormData();
    form.append("prompt", finalPrompt);
    form.append("output_format", "png");
    form.append("aspect_ratio", aspect_ratio);

    const resp = await fetch("https://api.stability.ai/v2beta/stable-image/generate/core", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "image/*",
      },
      body: form,
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return NextResponse.json({ error: errText }, { status: resp.status });
    }

    const arrayBuffer = await resp.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const imageUrl = `data:image/png;base64,${base64}`;

    return NextResponse.json({ imageUrl });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Unknown error" }, { status: 500 });
  }
}
