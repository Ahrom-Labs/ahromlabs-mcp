# ahromlabs-mcp

An MCP server for [Ahrom Labs](https://ahromlabs.com)' published guides: search them, and run the calculators on their pages. Topics: ERP requirements for Indian manufacturers and traders, IBR 2026 boiler forms, ASME pressure vessels, interior BOQs, TallyPrime integration, US sales tax and AI assistants over business data.

It is a thin proxy: it runs locally over stdio, reads the hosted endpoint from the server card at `https://ahromlabs.com/.well-known/mcp/server-card.json`, and offers that server's tools to your client unchanged, with the descriptions, input and output schemas and annotations the site defines. Read-only, public content only, no sign-in.

## Tools

Every tool is read-only (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`) and has an `outputSchema`; results come as text and as `structuredContent`. Invalid arguments give an `isError` result that says which one.

| Tool | What it does |
|---|---|
| `search` | Searches the guides; returns passages, best first, each with the URL of its page. Up to 10 searches a minute per address and a monthly allowance shared by everyone. |
| `get-page` | Returns one ahromlabs.com page in full as Markdown, from its URL or path (such as `/asme/u-stamp`), so a search result can be read whole. Not counted against the search allowance. |
| `asme-hydrostatic-test-pressure` | Minimum ASME test pressure: Section VIII Div. 1 hydrostatic (UG-99(b)) or pneumatic (UG-100), or Section I (PG-99). |
| `asme-shell-thickness` | Required thickness of a cylindrical or spherical shell under internal pressure (UG-27), optionally the MAWP of a given thickness. |
| `asme-welder-continuity` | When a welder's Section IX qualification lapses (QW-322), from the last weld date. |
| `asme-head-thickness` | Required thickness of a formed head (2:1 ellipsoidal, torispherical, hemispherical) under internal pressure (UG-32). |
| `asme-external-pressure-cylinder` | Allowable external pressure (vacuum) of a cylinder (UG-28). |
| `asme-nozzle-reinforcement` | Area-replacement check for a nozzle under internal pressure (UG-37). |
| `reorder-point-safety-stock` | Reorder point and safety stock by the max-minus-average or service-level method. |
| `india-import-landed-cost` | Landed cost of an import into India: assessable value, BCD, SWS, IGST and clearing charges. |
| `job-cost-estimate` | Cost and margin of a machining or fabrication job; estimate vs actual variance. |
| `us-sales-tax-nexus-check` | Whether a seller must register in one US state: physical presence (including marketplace inventory) first, then the economic nexus threshold, lookback and grace period. |
| `us-mechanics-lien-deadlines` | Mechanics lien notice and filing deadlines on a private commercial job, by state and role. |
| `erp-cost-of-ownership` | Total cost of owning an ERP or inventory system over 1 to 5 years for a number of users. |
| `erp-requirements-shortlist` | The testable ERP requirements that apply to an Indian manufacturer, trader or project business. |
| `boq-line-check` | Checks one interior BOQ line for unit, quantity, specification and measurement basis. |
| `ibr-form-lookup` | Finds Indian Boiler Regulations 2026 forms by number, title or purpose, with the Gazette PDF. |

The calculators run the same code as the calculators on their pages, and each description links the page that explains it. The list is the hosted server's (17 tools on 14 Dec 2026, after `get-page` was added): when the site adds a tool, this server offers it without a new release, so it can't drift from `https://ahromlabs.com/mcp`.

## Use it

Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "ahromlabs-search": { "command": "npx", "args": ["-y", "github:Ahrom-Labs/ahromlabs-mcp"] }
  }
}
```

Or run it yourself: `npm install`, then `node index.js`. Docker: `docker build -t ahromlabs-mcp . && docker run -i ahromlabs-mcp`.

Clients that speak streamable HTTP can connect to the hosted endpoint directly; see [ahromlabs.com/agents](https://ahromlabs.com/agents).

## Test

`npm test` starts the server, lists its tools, runs one real search and, when the endpoint offers it, one calculator (needs network). To test against a local copy of the site, point `AHROMLABS_SERVER_CARD` at a card whose endpoint is your local `/mcp`.

## What it covers

- [ERP requirements](https://ahromlabs.com/erp): 71 testable requirements, with Indian statutory rules quoted
- [IBR 2026 guide](https://ahromlabs.com/ibr): every form, registration documents, record keeping
- [Interior BOQ guide](https://ahromlabs.com/boq): how to write one, a 41-item library
- [ASME guides](https://ahromlabs.com/asme), [US sales tax](https://ahromlabs.com/sales-tax) and [manufacturing](https://ahromlabs.com/manufacturing), with their calculators
- [AI assistants guide](https://ahromlabs.com/ai-assistant): how an assistant should answer from your records without inventing numbers
- [Engineering notes](https://ahromlabs.com/notes) and [patterns](https://ahromlabs.com/patterns) from systems in production

MIT licence. Built by Ahrom Labs, Ahmedabad.
