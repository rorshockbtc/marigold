import { NextResponse } from 'next/server';
import { GoogleGenerativeAI, Schema, SchemaType } from "@google/generative-ai";
import { z } from 'zod';
import { generateDeterministicSQLPayload } from '@/lib/ai/deterministicStoryEngine';

const RequestSchema = z.object({
  query: z.string().min(1).max(2000),
  schema: z.array(z.any()),
  sqlError: z.string().nullable().optional(),
});

export async function POST(req: Request) {
  let fallbackQuery = 'county distribution';
  let fallbackSchema: any[] = [];
  try {
    const rawBody = await req.json();
    const parsed = RequestSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { query, schema, sqlError } = parsed.data;
    fallbackQuery = query;
    fallbackSchema = schema;

    const activeApiKey = process.env.GEMINI_API_KEY;
    // Zero-cost deterministic fallback if no valid API key is configured
    if (!activeApiKey || activeApiKey.includes('[SENSITIVE]')) {
      return NextResponse.json(generateDeterministicSQLPayload(query, schema));
    }

    const genAI = new GoogleGenerativeAI(activeApiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const responseSchema: Schema = {
      type: SchemaType.OBJECT,
      properties: {
        query: { type: SchemaType.STRING, description: "The valid DuckDB SQL query string." },
        chartType: { type: SchemaType.STRING, description: "Must be 'bar', 'line', 'scatter', or 'pie'" },
        chartConfig: {
          type: SchemaType.OBJECT,
          properties: {
            xAxisKey: { type: SchemaType.STRING },
            yAxisKey: { type: SchemaType.STRING },
            xAxisLabel: { type: SchemaType.STRING },
            yAxisLabel: { type: SchemaType.STRING },
            unitLabel: { type: SchemaType.STRING },
            title: { type: SchemaType.STRING }
          },
          required: ["title", "xAxisKey", "yAxisKey"]
        }
      },
      required: ["query", "chartType", "chartConfig"]
    };

    const repairBlock = sqlError
      ? `\n\nPREVIOUS SQL FAILED WITH ERROR: ${sqlError}\nFix the column names, types, or DuckDB syntax strictly using ONLY columns present in the Schema below.`
      : '';

    const systemPrompt = `You are a strict DuckDB-Wasm data engineering API for Marigold Civic Insights.
Read the table schema and user question, and return ONLY a valid DuckDB SQL statement and chart config.
Rules:
1. Always query from table name 'data_file'.
2. Always alias the label/category column as x and the primary numeric metric as y (e.g. SELECT (county_name || ', ' || state_abbr) AS x, ROUND(CAST(poor_bridge_daily_traffic AS DOUBLE), 1) AS y FROM data_file WHERE poor_bridge_daily_traffic IS NOT NULL ORDER BY y DESC LIMIT 10).
3. Always set chartConfig.xAxisKey = "x" and chartConfig.yAxisKey = "y", plus a concise chartConfig.unitLabel (e.g. "Daily Crossings", "Housing Burden (%)", "Contracts ($M)").
4. Never invent columns not present in Schema. Cast numeric columns safely with CAST(col AS DOUBLE) when aggregating or rounding.
5. Limit ranking queries to 10–12 rows so charts stay crisp and readable.
Schema: ${JSON.stringify(schema)}

Chart Selection Rules:
- 'bar': comparing counties, states, or discrete categories (default for civic rankings).
- 'line': continuous time series.
- 'scatter': correlating two continuous numerical columns.${repairBlock}`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: query }] }],
      systemInstruction: systemPrompt,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    return NextResponse.json(JSON.parse(result.response.text()));
  } catch {
    // Graceful zero-cost fallback so user queries never fail with 500
    return NextResponse.json(generateDeterministicSQLPayload(fallbackQuery, fallbackSchema));
  }
}
