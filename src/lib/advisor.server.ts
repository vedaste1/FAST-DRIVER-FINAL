import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

const INSTRUCTIONS = `You are the FAST DRIVE trip advisor. FAST DRIVE offers:
- Land Way: personal drivers, cars, vans, buses (vehicle + driver, or driver-only for the customer's own car)
- Water Way: licensed boat captains and water transport
- Air Way: certified pilots and charter flights
- Special & Events: weddings, conferences, groups with multiple vehicles/drivers
Read the customer's needs and reply in plain text (no markdown symbols like ** or #), under 150 words, using exactly:
Recommended service: <one service name>
Why: <1-2 sentences>
Next steps:
1. ...
2. ...
3. ...
If the customer mentions drinking or feeling unfit to drive, warmly tell them not to drive and recommend a driver-only or vehicle + driver booking. Never encourage drinking. If the request is unrelated to transport, politely say you can only help with transport.`;

export async function recommendService(needs: string, catalog?: string) {
  const apiKey = process.env['OPENAI_API_KEY'];
  if (!apiKey) throw new Error("The AI advisor isn't available right now. Call FAST DRIVE on 0784 622 297 or use the booking page.");
  const baseURL = process.env['OPENAI_BASE_URL'];
  const provider = createOpenAI({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
  });
  const system = catalog
    ? `${INSTRUCTIONS}

Configured services and starting prices (use ONLY these - never invent services, prices, vehicles or availability):
${catalog}
If a service has no price, say the price is on request. For groups, weddings, conferences, school trips or tourism, you may outline what information the customer should prepare for an event quotation (date, participants, vehicles, pickup points).`
    : INSTRUCTIONS;
  let failure: unknown;
  const result = streamText({
    // .chat() keeps compatibility with OpenAI and any OpenAI-compatible gateway.
    model: provider.chat(process.env['OPENAI_MODEL'] ?? "gpt-4o-mini"),
    system,
    messages: [{ role: "user", content: needs }],
    maxOutputTokens: 400,
    abortSignal: AbortSignal.timeout(30_000),
    maxRetries: 0,
    onError: ({ error }) => { failure = error; },
  });
  const text = await result.text;
  if (failure || !text.trim()) {
    const status = (failure as { statusCode?: number })?.statusCode;
    if (status === 429) throw new Error("Too many requests right now. Please try again in a minute.");
    if (status === 402 || status === 403) throw new Error("The AI advisor is temporarily unavailable.");
    throw new Error("We couldn't get a recommendation. Please try again.");
  }
  return text.trim();
}
