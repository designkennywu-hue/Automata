# B1 · Original static measurements, 27 December 2026

[Current progress](BIOME-REPORT.md) · Historical results from before the changes. The columns below exclude live shadows and moving objects.

The image links show the existing world and the current high-cost geometry. The checks include coordinates and counts. No before/after gain is claimed. [Builder scores and ranked issues](BIOME-AUDIT.md) · [Method](chunk/audit/B1.md) · [Detailed baseline](research/B1-costs.md).

| Baseline and results | Peak triangle view | Triangles | Draws at peak | Most draws | Buffers MiB | p95 ms | Solid |
|---|---|---:|---:|---:|---:|---:|---|
| [Monument](chunk/shots/monument/B1/sheet.jpg) · [checks](chunk/shots/monument/B1/metrics.md) | fountain | 14,160,984 | 1955 | 3725 | 207.5 | pending | pass |
| [Old Town](chunk/shots/oldtown/B1/sheet.jpg) · [checks](chunk/shots/oldtown/B1/metrics.md) | vines | 10,342,234 | 1890 | 1912 | 39.3 | pending | pass |
| [Coast](chunk/shots/coast/B1/sheet.jpg) · [checks](chunk/shots/coast/B1/metrics.md) | beach | 10,044,806 | 274 | 1973 | 159.6 | pending | FAIL |
| [Garrison](chunk/shots/wall/B1/sheet.jpg) · [checks](chunk/shots/wall/B1/metrics.md) | neon | 10,016,923 | 3739 | 3764 | 100.0 | pending | pass |
| [Canopy](chunk/shots/future/B1/sheet.jpg) · [checks](chunk/shots/future/B1/metrics.md) | poster | 5,186,902 | 1401 | 1520 | 23.3 | pending | FAIL |
| [Under City](chunk/shots/under/B1/sheet.jpg) · [checks](chunk/shots/under/B1/metrics.md) | arcade-entry | 4,312,200 | 2025 | 2025 | 110.3 | pending | pass |
| [City](chunk/shots/city/B1/sheet.jpg) · [checks](chunk/shots/city/B1/metrics.md) | teareturn | 1,848,788 | 1040 | 1040 | 45.7 | pending | pass |
| [Cloud Towers](chunk/shots/towers/B1/sheet.jpg) · [checks](chunk/shots/towers/B1/metrics.md) | inside5 | 1,822,123 | 956 | 1751 | 47.4 | pending | pass |
| [Town](chunk/shots/town/B1/sheet.jpg) · [checks](chunk/shots/town/B1/metrics.md) | marketsteps | 1,343,026 | 616 | 616 | 13.5 | pending | FAIL |
| [Suburbs](chunk/shots/suburb/B1/sheet.jpg) · [checks](chunk/shots/suburb/B1/metrics.md) | aldergoods | 1,266,784 | 1298 | 1421 | 34.8 | pending | pass |
| [Square](chunk/shots/square/B1/sheet.jpg) · [checks](chunk/shots/square/B1/metrics.md) | unpack | 336,472 | 146 | 146 | 19.6 | pending | pass |

Static main pass at 16∶9, 1080p. Five primary buffer uploads only. Measured device times and full GPU memory are open. The visible probe covers 27 distinct views. Existing screenshot counters are single readings at other views.
