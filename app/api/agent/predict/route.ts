import { parseAgentInput } from "@/lib/agent-input";
import { NextResponse } from "next/server";
import { runAgent } from "@/lib/agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/agent/predict
 * Body: { query: string, isFollowUp?: boolean, contextTeams?: string[], language?: string }
 * Runs the full agent pipeline and returns an AgentResponse.
 */
export async function POST(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => null);
    const parsed = parseAgentInput(body);
    if ("error" in parsed) {
      const error = parsed.error === "missing" ? "Missing 'query'." : "Query too long.";
      return NextResponse.json({ error }, { status: 400 });
    }
    const { input } = parsed;
    const response = await runAgent(input);
    return NextResponse.json(response);
  } catch (err) {
    console.error("[/api/agent/predict] error:", err);
    return NextResponse.json(
      { error: "The agent hit an unexpected error. Please try again." },
      { status: 500 }
    );
  }
}
