// Starts the server as a client would (stdio), lists its tools and runs one real search against the live
// endpoint. Needs network access.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

test("lists tools and returns a search result with a source URL", async () => {
  const client = new Client({ name: "smoke-test", version: "1.0.0" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: ["index.js"] }));
  try {
    const { tools } = await client.listTools();
    assert.ok(tools.length > 0, "the hosted server offers at least one tool");
    const tool = tools.find((t) => /search/i.test(t.name)) ?? tools[0];
    const queryKey = Object.keys(tool.inputSchema?.properties ?? {}).find((k) => /query|q|text/i.test(k)) ?? "query";
    const result = await client.callTool({ name: tool.name, arguments: { [queryKey]: "IBR 2026 Form IV Part A" } });
    const text = JSON.stringify(result.content ?? result);
    assert.ok(!result.isError, `search answered: ${text.slice(0, 200)}`);
    assert.match(text, /ahromlabs\.com/, "results point back to ahromlabs.com pages");
    assert.ok(tools.every((t) => t.annotations?.readOnlyHint === true), "every tool is marked read-only");

    // The calculators (hosted server 1.1.0 and later): one call, checked against the page's worked figure.
    if (tools.some((t) => t.name === "asme-hydrostatic-test-pressure")) {
      assert.ok(tools.every((t) => t.outputSchema), "every tool has an outputSchema");
      const hydro = await client.callTool({ name: "asme-hydrostatic-test-pressure", arguments: { rule: "i-hydro", mawp: 100 } });
      assert.equal(hydro.structuredContent?.testPressure, 150, "Section I: 1.5 x MAWP");
      const bad = await client.callTool({ name: "asme-hydrostatic-test-pressure", arguments: { rule: "i-hydro", mawp: "100" } });
      assert.equal(bad.isError, true, "a string where a number belongs is refused");
    }
  } finally {
    await client.close();
  }
});
