import { NextRequest, NextResponse } from "next/server";
import { striverSheet } from "@/lib/data/sheet";

// ─── Judge0 Config ────────────────────────────────────────────────────────────
const JUDGE0_HOST = "judge0-ce.p.rapidapi.com";
const JUDGE0_KEY  = process.env.JUDGE0_API_KEY ?? "PASTE_YOUR_KEY_HERE";
const JAVA_ID     = 62; // Judge0 language ID for Java (OpenJDK 13.0.1)

export interface ExecuteRequest {
  code:  string;
  stdin?: string;
  problemId?: string; // Phase 7
}

export interface ExecuteResponse {
  stdout:    string | null;
  stderr:    string | null;
  compile:   string | null;
  status:    string;
  time:      string | null;
  memory:    string | null;
  // Phase 7: Multi-testcase evaluation
  testCaseResults?: {
    total: number;
    passed: number;
    firstFailed?: {
      input: string;
      expected: string;
      actual: string;
      hidden: boolean;
    };
  };
}

async function submitAndPoll(code: string, stdin: string): Promise<ExecuteResponse> {
  const headers = {
    "Content-Type":       "application/json",
    "X-RapidAPI-Key":    JUDGE0_KEY,
    "X-RapidAPI-Host":   JUDGE0_HOST,
  };

  // 1. Submit
  const submitRes = await fetch(`https://${JUDGE0_HOST}/submissions?base64_encoded=false&wait=false`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      language_id:      JAVA_ID,
      source_code:      code,
      stdin:            stdin,
      cpu_time_limit:   5,
      memory_limit:     262144,
    }),
  });

  if (!submitRes.ok) {
    const text = await submitRes.text();
    throw new Error(`Judge0 submit failed: ${submitRes.status} — ${text}`);
  }

  const { token } = await submitRes.json() as { token: string };

  // 2. Poll until done (max 10 attempts × 800ms)
  for (let attempt = 0; attempt < 10; attempt++) {
    await new Promise(r => setTimeout(r, 800));

    const pollRes = await fetch(
      `https://${JUDGE0_HOST}/submissions/${token}?base64_encoded=false&fields=status,stdout,stderr,compile_output,time,memory`,
      { headers }
    );

    if (!pollRes.ok) continue;

    const data = await pollRes.json() as {
      status:          { id: number; description: string };
      stdout:          string | null;
      stderr:          string | null;
      compile_output:  string | null;
      time:            string | null;
      memory:          string | null;
    };

    if (data.status.id <= 2) continue; // still processing

    return {
      stdout:  data.stdout ?? null,
      stderr:  data.stderr?.trim()  ?? null,
      compile: data.compile_output?.trim() ?? null,
      status:  data.status.description,
      time:    data.time   ?? null,
      memory:  data.memory ?? null,
    };
  }

  return { stdout: null, stderr: null, compile: null, status: "Timeout", time: null, memory: null };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as ExecuteRequest;

    if (!body.code?.trim()) {
      return NextResponse.json({ error: "No code provided" }, { status: 400 });
    }

    if (JUDGE0_KEY === "PASTE_YOUR_KEY_HERE") {
      return NextResponse.json<ExecuteResponse>({
        stdout:  "// Judge0 API key not configured.\n// Add JUDGE0_API_KEY to your .env.local file.",
        stderr:  null,
        compile: null,
        status:  "API Key Missing",
        time:    null,
        memory:  null,
      });
    }

    let finalCode = body.code;
    let finalStdin = body.stdin ?? "";
    let problem = null;

    if (body.problemId) {
      problem = striverSheet.find(p => p.id === body.problemId);
      if (problem && problem.driverCode) {
        finalCode = body.code + "\n" + problem.driverCode;
        if (problem.testCases && problem.testCases.length > 0) {
          finalStdin = problem.testCases.length + "\n" + problem.testCases.map(tc => tc.input).join("\n");
        }
      }
    }

    const result = await submitAndPoll(finalCode, finalStdin);

    // Evaluate Multi-testcase logic
    if (problem && problem.testCases && problem.testCases.length > 0 && result.status === "Accepted" && !result.stderr && !result.compile) {
      const outputs = (result.stdout || "").split("===TC_END===").map(s => s.trim()).filter(s => s !== "");
      let passed = 0;
      let firstFailed = undefined;

      for (let i = 0; i < problem.testCases.length; i++) {
        const tc = problem.testCases[i];
        const actual = outputs[i] || "";
        if (actual === tc.expected) {
          passed++;
        } else if (!firstFailed) {
          firstFailed = {
            input: tc.input,
            expected: tc.expected,
            actual: actual,
            hidden: tc.hidden
          };
        }
      }

      result.testCaseResults = {
        total: problem.testCases.length,
        passed,
        firstFailed
      };

      if (passed === problem.testCases.length) {
        result.status = "Accepted";
      } else {
        result.status = "Wrong Answer";
      }
    }

    return NextResponse.json<ExecuteResponse>(result);

  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
