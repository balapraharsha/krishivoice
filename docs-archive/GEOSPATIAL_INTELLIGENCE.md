# From reports to an inspection lead

Open **Supervisor → Geographic intelligence** in the [desk](https://krishivoice-vercel.vercel.app/desk.html). The default five invented reports include two visits to A, two other rice farms and a cotton record. The rice group counts three farms. Switching to **This session** removes the scenario. Save synthetic locations from a worker case and confirm facts first.

[Client implementation](../docs/ops.js) uses a north-up local equirectangular grid for rendering and Haversine distance with a 6,371 km Earth radius for membership. Positions are schematic and require no third-party tile requests. Select a marker for the report and follow its case link.

1. Exclude missing data, uncertainty over 100 m and unconfirmed cases. Apply UTC dates, farm, crop, symptom and review filters.
2. For each anchor include exact case-insensitive crop and symptom matches within 2 km and ±72 hours by default. Both parameters are editable. Rejected reports cannot contribute.
3. Count distinct uppercase farm codes. Three or more prompt inspection. Each anchor has its own neighborhood. There is no transitive merging.

Farm codes and accuracy are self-reported. Synonyms across languages can split a group. Markers may overlap. The grid is unsuitable for navigation. A reviewed record does not verify a cluster. No prediction or outbreak inference has been tested.

[Scenario and drill-down screenshot](../evidence/region.png) · [Unit checks](../evaluation/ops.test.mjs)
