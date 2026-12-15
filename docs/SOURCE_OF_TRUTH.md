# Source of truth

This map says where a fact lives. It does not replace the linked documents.

| Fact                              | Source                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------- |
| Product                           | `docs/PRODUCT.md`                                                            |
| Architecture                      | `docs/ARCHITECTURE.md`                                                       |
| Design                            | `docs/DESIGN_SYSTEM.md`                                                      |
| Content model                     | `docs/CONTENT_MODEL.md`                                                      |
| Launch readiness                  | `docs/launch-readiness/V1.md` (`docs/V1_LAUNCH.md` is a pointer)              |
| History source files              | Sanity Studio. `scripts/history/data/jom-on-this-day.csv` is the December 2026 reset snapshot; do not re-import it over later Studio edits |
| History editorial / public record | Sanity `development`                                                         |
| News / Event public state         | Sanity `development`                                                         |
| Originals public state            | Sanity `development` `article` documents                                     |
| App code                          | GitHub `jewish-original-media/jewish-original`                               |
| Known-good integrated app         | Future `main` (not created yet)                                              |
| Feature work                      | Feature branches, currently `feature/integration-homepage`                   |
| Production host                   | Vercel Production later; do not attach `jewishoriginal.com` from this branch |

Current Integration branch is Preview only. GitHub’s default branch remains
`milestone-1-sanity-history` until a later founder-approved cutover.
