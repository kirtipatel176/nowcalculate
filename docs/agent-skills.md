# Agent Skills Inventory & Provenance

Skills are installed in `.agents/skills/` (Antigravity workspace discovery path), kept strictly separate from `src/` and `public/`. No remote installation scripts were executed blindly, and no optional paid APIs or telemetry integrations were enabled.

## Source Repositories & Pinned Revisions

| Source | Repository | Pinned Commit SHA |
|---|---|---|
| SEO Agent | `https://github.com/AgriciDaniel/claude-seo` | `ab9fe9f15fc835683e1b22cb78ffa6547cfe6bf6` |
| Apple UI Design | `https://github.com/dickwu/apple-design-skill.git` | `244c4464ceac61de5aedbf5e406fe4734bade999` |
| Anthropic Skills | `https://github.com/anthropics/skills.git` | `c82f95bc9d46711013adb11f692bcd915f559ce0` |
| Matt Pocock Skills | `https://github.com/mattpocock/skills.git` | `665a2d04a818b88e57e5f535f958794134857c25` |
| ECC Agent Skills | `https://github.com/affaan-m/ECC.git` | `4adeee6732a12d1540f49a4d50a38ce8c97f9a53` |

## Installed Skills (20)

- **SEO (`claude-seo`)**: `seo`, `seo-technical`, `seo-schema`, `seo-sitemap`, `seo-page`, `seo-hreflang`
- **Design (`apple-design-skill`, `anthropics/skills`)**: `apple-design`, `frontend-design`
- **Testing (`anthropics/skills`, `mattpocock/skills`, `ECC`)**: `webapp-testing`, `tdd`, `e2e-testing`
- **Engineering Quality (`mattpocock/skills`, `ECC`)**: `improve-codebase-architecture`, `domain-modeling`, `diagnosing-bugs`, `typescript-patterns`, `react-patterns`, `frontend-a11y`, `plan-orchestrate`
- **Security & Verification (`ECC`)**: `security-review`, `verification-loop`

## Excluded / Incompatible Skills

- **Duplicates omitted**: `ecc/skills/seo` (covered by `claude-seo`), `ecc/skills/tdd-workflow` (covered by `mattpocock/skills` `tdd`), `ecc/skills/accessibility` (covered by `ecc/skills/frontend-a11y`).
- **Paid / External API / Telemetry extensions omitted**: `seo-dataforseo`, `seo-posthog`, `seo-firecrawl`, `seo-matomo`, `seo-image-gen`, `seo-bing`, `seo-shopify`, `seo-google`, and `claude-seo` Python/Chromium runtime scripts.
- **Issue-tracker-coupled skills omitted**: `mattpocock/skills` `code-review` (requires external issue tracker setup; replaced by `verification-loop` + `typescript-patterns` + `security-review`).
