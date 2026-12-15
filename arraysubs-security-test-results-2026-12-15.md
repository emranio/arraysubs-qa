# ArraySubs and ArraySubs Pro release checks

15 December 2026 UTC · LocalWP wp-test2 · Local changes only

**QA-01 through QA-05 were corrected and retested locally.** The remaining discrepancies involved packaging, dependencies and two Core test scripts. No new vulnerability in the plugins’ own application code was confirmed by these checks. The earlier Subscription Box fix was already present and passed its regression tests.

| Plugin | Version | Starting revision | Verified replacement ZIP |
| --- | --- | --- | --- |
| ArraySubs | 2.1.4 | `ed5153f` | 1,092 files including 547 PHP files under `src/` and 286 compiled assets |
| ArraySubs Pro | 1.3.3 | `093e390` | 372 files including 251 PHP files under `src/` and 93 compiled assets |

Both ZIPs passed CRC checks. Every packaged file matched the local build byte for byte, including the vendor files after the packaging rename. Core’s separate publishing folder also matched the extracted ZIP. The previous archives and staging folder were saved outside the web root. Nothing was published, pushed or deployed.

## Retest results

| Check | Result |
| --- | --- |
| Builds | Both production builds and translation template generation passed. |
| Dependencies | Both projects returned zero advisories in the production and full npm and Composer checks, including the two local PHP-Scoper locks. |
| PHP | 31 of 31 standalone scripts passed. The two repaired Core scripts ran directly. |
| JavaScript | 198 of 198 Jest tests across 20 suites, all 72 Node translation tests and the separate notification preferences check passed. |
| LocalWP | 18 of 18 applicable WP-CLI runs passed from the repositories. The same 18 passed using code extracted from the replacement ZIPs. |
| Browser | The box editor, cart, block and classic checkouts, subscription details, orders, renewals, admin navigation and email previews preserved the expected content. Desktop and mobile widths were checked. |
| Cleanup | Test records and the customer session were removed. The active plugin list and ArraySubs settings matched the initial snapshot. |

The LocalWP tests used WordPress 7.2 and WooCommerce 11.1.3 with TranslatePress. The two Polylang integration runs from the earlier disposable shop could not be repeated on this configuration. The initial results are recorded separately in the private report. No payment was submitted and no mail was sent to customers.

QA tickets #55, #150 and #175 were closed on the owner’s confirmation that the issues were already fixed. Their payment-provider and deployment-specific scenarios were outside this retest.

[Private report with hashes and visual evidence](../../../../qa/arraysubs-security-review-2026-12-15.md) · [Local screenshots](../../../../qa/arraysubs-visual-2026-12-15/)

These are defensive regression and dependency checks. They do not cover every permission, input or output path or establish that no other issues exist.
