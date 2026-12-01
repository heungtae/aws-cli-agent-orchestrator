type WaitLabel = "응답 대기" | "승인 대기";

export async function setHerdrWaitLabel(label?: WaitLabel): Promise<void> {
  const { HERDR_ENV, HERDR_PANE_ID, HERDR_BIN_PATH, HERDR_SOCKET_PATH } = process.env;
  if (HERDR_ENV !== "1" || !HERDR_PANE_ID || !HERDR_BIN_PATH || !HERDR_SOCKET_PATH) return;

  const args = label
    ? ["--state-label", `idle=${label}`, "--state-label", `done=${label}`]
    : ["--clear-state-labels"];
  try {
    const report = Bun.spawn(
      [HERDR_BIN_PATH, "pane", "report-metadata", HERDR_PANE_ID, "--source", "user:aidlc-portfolio", ...args],
      { stdin: "ignore", stdout: "ignore", stderr: "ignore", signal: AbortSignal.timeout(500) },
    );
    await report.exited;
  } catch {
    // Herdr availability does not affect question or approval processing.
  }
}

if (import.meta.main) {
  const action = Bun.argv[2];
  if (action === "question") await setHerdrWaitLabel("응답 대기");
  else if (action === "approval") await setHerdrWaitLabel("승인 대기");
  else if (action === "clear") await setHerdrWaitLabel();
  else {
    console.error("Usage: bun herdr-wait.ts question|approval|clear");
    process.exitCode = 1;
  }
}
