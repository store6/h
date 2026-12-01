# Capability Map: حِرفة 3D Gaming Desk Configurator

| Module id | Responsibility | Depends on |
|---|---|---|
| `foundation` | Design tokens, fonts, option catalog, pricing tables, URL helpers | — |
| `state` | Immutable configurator reducer, deep-link hydration, copy-spec text | `foundation` |
| `commerce` | Price breakdown, quantity multiplication, store URL with all selected options | `foundation`, `state` |
| `scene` | Procedural R3F room/desk/setup, add-on geometry, lighting, camera presets, PC animation | `foundation`, `state` |
| `ui` | RTL header, 5 configurator cards, viewport overlays, sticky store CTA, responsive layout | `state`, `commerce`, `scene` |
| `verification` | Unit tests for pure logic, production build, browser runtime QA | all |

Build order: `foundation` → `state` → `commerce` → `scene` → `ui` → `verification`.

Every module is specified in `docs/SPEC.md` under its own section and implemented in dependency order.
