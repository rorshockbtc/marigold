import { NextResponse } from 'next/server';
import { GoogleGenerativeAI, Schema, SchemaType } from "@google/generative-ai";
import { synthesizeDeterministicNarrative, scrubBannedEditorialPhrases } from '@/lib/ai/deterministicStoryEngine';

export async function POST(req: Request) {
  let fallbackQuery = 'Forensic Audit Distribution';
  let fallbackData: any[] = [];
  let fallbackConfig: any = {};
  try {
    const { query, chartData, chartConfig } = await req.json();
    fallbackQuery = query || fallbackQuery;
    fallbackData = Array.isArray(chartData) ? chartData : [];
    fallbackConfig = chartConfig || {};

    const activeApiKey = process.env.GEMINI_API_KEY;
    if (!activeApiKey || activeApiKey.includes('[SENSITIVE]')) {
      return NextResponse.json(synthesizeDeterministicNarrative(fallbackQuery, fallbackData, fallbackConfig));
    }

    const genAI = new GoogleGenerativeAI(activeApiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const responseSchema: Schema = {
      type: SchemaType.OBJECT,
      properties: {
        nextSocraticQuestion: {
          type: SchemaType.STRING,
          description: "A probing Socratic question to guide the user's next step."
        },
        blocks: {
          type: SchemaType.ARRAY,
          items: {
            type: SchemaType.OBJECT,
            properties: {
              type: { type: SchemaType.STRING, description: "Must be 'hook', 'thesis', 'chart', 'dialectic_antithesis', or 'synthesis'" },
              title: { type: SchemaType.STRING, description: "Optional title for this block. Leave empty if 'chart'." },
              narrative: { type: SchemaType.STRING, description: "The text content for this block. Leave empty if 'chart'." }
            },
            required: ["type"]
          }
        }
      },
      required: ["nextSocraticQuestion", "blocks"]
    };

    const systemPrompt = `You are Mari, an investigative data journalist and statistical editor for Marigold Insights.
Transform the aggregated DuckDB-Wasm query results into a sharp, non-partisan, publication-grade data story (The Economist / Our World in Data / NYT Upshot standard).

Return 4 blocks in this exact order:
1. type: "hook" — A punchy, concrete headline (under 14 words) and 1 tight paragraph leading with the sharpest exact number or contrast in the data.
2. type: "chart" — Leave title and narrative empty (the interactive chart renders here).
3. type: "dialectic_antithesis" — Title: "What the Raw Numbers Can Hide". 1 crisp paragraph explaining measurement caveats, denominator effects, or structural confounders so the story stays scrupulously fair.
4. type: "synthesis" — Title: "What to Check Next". 1 actionable paragraph suggesting a concrete cross-dataset follow-up (e.g. pairing bridges with federal grants, housing burden with building permits, or IRS income flows with local hospitals/banks).

Strict Rules:
- Lead with concrete places and exact figures from Aggregated Data Facts—never hallucinate numbers.
- Zero partisan spin, zero AI filler. Banned phrases: "In conclusion", "As we can see", "It is important to note", "Delve", "Testament to", "In today's fast-paced world", "Tapestry", "Game-changer", "Seamlessly", "Paradigm shift".
- Wrap narrative paragraphs in clean <p>...</p> tags with <strong> for key numbers and county names.
- Output MUST be valid JSON conforming to the schema.

User Query: ${query}
Chart Config: ${JSON.stringify(chartConfig)}
Aggregated Data Facts: ${JSON.stringify(chartData)}`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: "Generate the publication-grade editorial briefing and probing Socratic question." }] }],
      systemInstruction: systemPrompt,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    const parsed = JSON.parse(result.response.text());
    if (Array.isArray(parsed.blocks)) {
      parsed.blocks = parsed.blocks.map((b: any) => ({
        ...b,
        title: b.title ? scrubBannedEditorialPhrases(b.title) : b.title,
        narrative: b.narrative ? scrubBannedEditorialPhrases(b.narrative) : b.narrative,
      }));
    }
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json(synthesizeDeterministicNarrative(fallbackQuery, fallbackData, fallbackConfig));
  }
}
