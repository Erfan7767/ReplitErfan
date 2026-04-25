/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface KimiResponse {
  choices: {
    message: {
      content: string;
      role: string;
    };
  }[];
}

export async function chatWithKimi(messages: any[]) {
  const apiKey = process.env.KIMI_API_KEY;
  if (!apiKey) {
    throw new Error("KIMI_API_KEY is not configured.");
  }

  const response = await fetch("https://api.moonshot.cn/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "moonshot-v1-8k",
      messages: messages,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Kimi API Error: ${response.status} - ${JSON.stringify(errorData)}`);
  }

  return await response.json() as KimiResponse;
}
