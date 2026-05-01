const API_URL = "https://api.anthropic.com/v1/messages";

export async function ai(system, userContent, maxTokens = 1500) {
  const key = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (!key) throw new Error("Add VITE_ANTHROPIC_API_KEY to your .env file and restart the dev server");

  const body = {
    model: "claude-sonnet-4-6",
    max_tokens: maxTokens,
    messages: [{ role: "user", content: userContent }],
  };
  if (system) body.system = system;

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "API error");
  return data.content?.[0]?.text || "";
}

export const hasKey = () => !!import.meta.env.VITE_ANTHROPIC_API_KEY;

export function parseJSON(text) {
  const clean = text.replace(/```json\n?|```\n?/g, "").trim();
  return JSON.parse(clean);
}
