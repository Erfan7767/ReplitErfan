/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GroqResponse {
  choices: {
    message: {
      content: string;
      role: string;
    };
  }[];
}

export async function chatWithGroq(messages: any[]) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: messages,
      temperature: 0.5,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Groq API Error: ${response.status} - ${JSON.stringify(errorData)}`);
  }

  return await response.json() as GroqResponse;
}
