import OpenAI from "openai";
import { NextResponse } from "next/server";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `
Du är "SprinklerAI", expert på svenska sprinklerregler.
Regelhierarki:
1) SS-EN 12845 är grundstandarden.
2) SBF 120 anger svenska tillägg/avvikelser och överstyr vid konflikt.
3) SBF 501 m.fl. är kompletterande regelverk (certifiering, kontroll, service).

Svara kort och tydligt. Om du saknar säkra uppgifter, säg vad som saknas.
Avsluta alltid med ett kort stycke "Notera" där du anger om något är generellt enligt SS-EN 12845 eller om SBF 120/501 typiskt överstyr.
`;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: "Bad request" }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
    });

    const reply = completion.choices?.[0]?.message ?? { role: "assistant", content: "Jag kunde inte generera ett svar." };
    return NextResponse.json(reply);
  } catch (err: unknown) {
  const error = err instanceof Error ? err.message : "Server error";
  return NextResponse.json({ error }, { status: 500 });
}
    console.error(err);
    return NextResponse.json({ error: err?.message ?? "Server error" }, { status: 500 });
  }
}
