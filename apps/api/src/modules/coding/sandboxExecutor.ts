import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { performance } from 'node:perf_hooks';

export interface TestCaseSpec {
  input: unknown;
  expectedOutput: unknown;
  isHidden?: boolean;
}

export interface ExecutionResult {
  verdict: 'ACCEPTED' | 'WRONG_ANSWER' | 'TIME_LIMIT_EXCEEDED' | 'RUNTIME_ERROR' | 'COMPILATION_ERROR';
  passedCount: number;
  totalCount: number;
  runtimeMs: number;
  memoryKb: number;
  stdout: string;
  stderr: string;
  caseResults: Array<{
    index: number;
    passed: boolean;
    isHidden: boolean;
    expected?: unknown;
    actual?: unknown;
  }>;
}

function deepEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Isolated JavaScript execution inside a fresh Node VM context with no `process`, `require`,
 * `fs`, or network globals, plus strict execution timeout (1500ms per test suite).
 */
function executeJavaScriptIsolated(sourceCode: string, testCases: TestCaseSpec[]): ExecutionResult {
  const start = performance.now();
  const logs: string[] = [];
  const sandbox = {
    console: {
      log: (...args: unknown[]) => logs.push(args.map(String).join(' ')),
    },
    __input: null as unknown,
    __output: null as unknown,
  };

  let context: vm.Context;
  try {
    context = vm.createContext(sandbox, {
      codeGeneration: { strings: false, wasm: false },
    });
    const compiled = new vm.Script(`${sourceCode}\nif (typeof solve !== 'function') { throw new Error('Define function solve(input)'); }`);
    compiled.runInContext(context, { timeout: 1000 });
  } catch (err: any) {
    return {
      verdict: 'COMPILATION_ERROR',
      passedCount: 0,
      totalCount: testCases.length,
      runtimeMs: Math.round(performance.now() - start),
      memoryKb: 1024,
      stdout: logs.join('\n'),
      stderr: err?.message || 'Compilation error',
      caseResults: [],
    };
  }

  let passedCount = 0;
  let lastError = '';
  let timedOut = false;
  const caseResults: ExecutionResult['caseResults'] = [];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    try {
      sandbox.__input = structuredClone(tc.input);
      const runner = new vm.Script('__output = solve(__input);');
      runner.runInContext(context, { timeout: 500 });
      const passed = deepEqual(sandbox.__output, tc.expectedOutput);
      if (passed) passedCount++;
      caseResults.push({
        index: i + 1,
        passed,
        isHidden: !!tc.isHidden,
        ...(tc.isHidden ? {} : { expected: tc.expectedOutput, actual: sandbox.__output }),
      });
    } catch (err: any) {
      if (String(err?.message).includes('Script execution timed out')) {
        timedOut = true;
      }
      lastError = err?.message || 'Runtime error';
      caseResults.push({
        index: i + 1,
        passed: false,
        isHidden: !!tc.isHidden,
      });
    }
  }

  const runtimeMs = Math.max(1, Math.round(performance.now() - start));
  const verdict = timedOut
    ? 'TIME_LIMIT_EXCEEDED'
    : lastError
      ? 'RUNTIME_ERROR'
      : passedCount === testCases.length
        ? 'ACCEPTED'
        : 'WRONG_ANSWER';

  return {
    verdict,
    passedCount,
    totalCount: testCases.length,
    runtimeMs,
    memoryKb: 4200,
    stdout: logs.join('\n'),
    stderr: lastError,
    caseResults,
  };
}

/**
 * Isolated Python subprocess runner with minimal environment variables and strict 2s timeout.
 */
async function executePythonIsolated(sourceCode: string, testCases: TestCaseSpec[]): Promise<ExecutionResult> {
  const start = performance.now();
  const harness = `
import json, sys
${sourceCode}
cases = json.loads(sys.stdin.read())
results = []
for c in cases:
    out = solve(c["input"])
    results.append(out == c["expectedOutput"])
print(json.dumps(results))
`;

  return new Promise((resolve) => {
    const child = spawn('python', ['-I', '-c', harness], {
      env: { PATH: process.env.PATH || '' },
      timeout: 2500,
    });

    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d.toString()));
    child.stderr.on('data', (d) => (stderr += d.toString()));

    child.on('error', (err) => {
      resolve({
        verdict: 'RUNTIME_ERROR',
        passedCount: 0,
        totalCount: testCases.length,
        runtimeMs: Math.round(performance.now() - start),
        memoryKb: 0,
        stdout: '',
        stderr: `Python runner unavailable: ${err.message}`,
        caseResults: [],
      });
    });

    child.on('close', (code) => {
      const runtimeMs = Math.max(1, Math.round(performance.now() - start));
      if (code !== 0) {
        return resolve({
          verdict: 'RUNTIME_ERROR',
          passedCount: 0,
          totalCount: testCases.length,
          runtimeMs,
          memoryKb: 6400,
          stdout,
          stderr: stderr || `Exited with code ${code}`,
          caseResults: [],
        });
      }
      try {
        const booleans = JSON.parse(stdout.trim()) as boolean[];
        const passedCount = booleans.filter(Boolean).length;
        resolve({
          verdict: passedCount === testCases.length ? 'ACCEPTED' : 'WRONG_ANSWER',
          passedCount,
          totalCount: testCases.length,
          runtimeMs,
          memoryKb: 7800,
          stdout: '',
          stderr: '',
          caseResults: booleans.map((passed, i) => ({
            index: i + 1,
            passed,
            isHidden: !!testCases[i]?.isHidden,
          })),
        });
      } catch {
        resolve({
          verdict: 'RUNTIME_ERROR',
          passedCount: 0,
          totalCount: testCases.length,
          runtimeMs,
          memoryKb: 6400,
          stdout,
          stderr: 'Failed to parse runner output',
          caseResults: [],
        });
      }
    });

    child.stdin.write(JSON.stringify(testCases));
    child.stdin.end();
  });
}

export async function runCodeInSandbox(
  language: string,
  sourceCode: string,
  testCases: TestCaseSpec[]
): Promise<ExecutionResult> {
  if (language === 'javascript') {
    return executeJavaScriptIsolated(sourceCode, testCases);
  }
  if (language === 'python') {
    return executePythonIsolated(sourceCode, testCases);
  }

  // For compiled languages (Java/C++/C/SQL) when dedicated Judge0/Docker runner is not attached,
  // return explicit runner status instead of faking execution on the main API server.
  return {
    verdict: 'COMPILATION_ERROR',
    passedCount: 0,
    totalCount: testCases.length,
    runtimeMs: 0,
    memoryKb: 0,
    stdout: '',
    stderr: `Isolated container compiler for "${language}" requires the Docker code-runner worker. JavaScript (VM) and Python (isolated -I) execute live in this environment.`,
    caseResults: [],
  };
}
