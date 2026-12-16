window.FIGURES = [
  {
    "id": "figure1",
    "label": "Figure 1",
    "short": "Framework overview",
    "title": "Overview of the MICTer framework",
    "image": "assets/figures/figure1.webp?v=20261216",
    "pdf": "assets/pdfs/figure1.pdf?v=20261216",
    "legend": "Figure 1  Overview of the MICTer framework\n\na, A manifold-informed autoencoder learns a low-dimensional representation of cell states by reconstructing gene expression and preserving diffusion geodesic distances. b, The negative potential gradient drives cell-state transitions, and a growth field changes population mass. Training combines matching, manifold geometry, dynamic and physics losses. The transition score C(t) combines the magnitude of potential change at fixed states, Q(t), with dynamical action, A(t). c, Applications include trajectory reconstruction, localization of candidate transition windows, in silico perturbation and functional analysis."
  },
  {
    "id": "figure2",
    "label": "Figure 2",
    "short": "Endoderm",
    "title": "MICTer reconstructs endoderm differentiation and localizes candidate critical-transition windows",
    "image": "assets/figures/figure2.webp?v=20261201",
    "pdf": "assets/pdfs/figure2.pdf?v=20261201",
    "legend": "Figure 2  MICTer reconstructs endoderm differentiation and localizes candidate critical-transition windows\n\na, Schematic of hESC differentiation towards definitive endoderm. b, Observed (black boxes) and reconstructed (red dashed boxes) populations in a shared projection; colours indicate time. c, MICTer and PRESCIENT velocity fields. d, Observed and predicted cell counts. e, Potential over UMAP coordinates, with cells coloured by time. f, Mean transition score, with candidate windows at 4.2–6.6 h and 24.6–28.2 h and score peaks at 6.6 h and 28.2 h. Stars mark the window onsets (posterior support ≥ 99.9%). g, Mean expression of NANOG, GDF3, TBXT and KDR. Bands show the 25th–75th and 10th–90th percentiles. h, Standardized expression of 30 genes selected by potential-gradient sensitivity. i, Differential expression between 24 h and 36 h. j, Potential sensitivity scores for selected genes, coloured by functional category. k, Inferred ligand–receptor communication across the transition towards definitive endoderm."
  },
  {
    "id": "figure3",
    "label": "Figure 3",
    "short": "Targeted iPSC",
    "title": "MICTer localizes candidate critical transition windows during iPSC differentiation",
    "image": "assets/figures/figure3.webp?v=20261201",
    "pdf": "assets/pdfs/figure3.pdf?v=20261201",
    "legend": "Figure 3  MICTer localizes candidate critical transition windows during iPSC differentiation\n\na, Observed and reconstructed populations in a shared UMAP; colours indicate time. b, Projected velocity fields from MICTer and comparison methods. c, W1 and MMD2 reconstruction errors; dots show seven fitted time points (boxes, medians and interquartile ranges; whiskers, 1.5 IQR). d, Potential landscape with mesodermal (M) and endodermal (EN) branches. e, Mean transition score across 32 simulations. Stars mark days 1.03 and 1.95, with posterior support for score increases of at least 95%. f, Top 20 genes ranked by mean absolute decoded velocity during days 2–2.5. g, Observed median expression of GATA6, ENG, BMP2 and TUBB. Bands show the 30th–70th percentiles. h, Mean changes from control in predicted M and EN proportions (percentage points) at day 5 after perturbation at day 2 or day 3."
  },
  {
    "id": "figure4",
    "label": "Figure 4",
    "short": "EMT and MET",
    "title": "MICTer localizes a candidate critical-transition window during EMT and MET",
    "image": "assets/figures/figure4.webp?v=20261201",
    "pdf": "assets/pdfs/figure4.pdf?v=20261201",
    "legend": "Figure 4  MICTer localizes a candidate critical-transition window during EMT and MET\n\na, EMT/MET schematic with observed populations (black boxes) and reconstructed populations at days 4, 16, and 22 (red dashed boxes). b, MICTer and PRESCIENT velocity fields. c, Observed and predicted total and population-specific cell counts. d, W₁ and MMD² reconstruction errors. e, Potential landscape with cells coloured by sampling day. f, Mean transition score across 32 simulations, computed in a trailing 2.5-day window and normalized to day 7. Shading marks days 19.7–22.3, with a peak at day 22.3. The star marks the onset (posterior support ≥ 99%). g, Standardized expression of 30 genes selected by potential sensitivity. h, Predicted day-30 distributions after EMT-module overexpression initiated at day 0, 2 or 18, compared with untreated control. i, Predicted mesenchymal fractions at day 30 following day-0 perturbations of EMT- and MET-promoting modules; the sign indicates the perturbed module and the magnitude indicates dose strength."
  },
  {
    "id": "figure5",
    "label": "Figure 5",
    "short": "Pancreatic endocrine",
    "title": "MICTer identifies candidate transition windows and β–EC fate branching during pancreatic endocrine differentiation",
    "image": "assets/figures/figure5.webp?v=20261201",
    "pdf": "assets/pdfs/figure5.pdf?v=20261201",
    "legend": "Figure 5  MICTer identifies candidate transition windows and β–EC fate branching during pancreatic endocrine differentiation\n\na, Differentiation schematic highlighting candidate windows and stages. b, Observed and reconstructed populations in a shared MaLCE UMAP, coloured by time. c, MICTer and PRESCIENT velocity fields. d, W₁ and MMD² reconstruction errors across four evaluated post-initial time points; boxes show medians and interquartile ranges, with 1.5×IQR whiskers. e, Potential landscape with β-cell and EC-like branches. f, Predicted (bands) and observed (circles) cell-type proportions; circle size indicates cell count. g, Candidate windows at days 1.12–1.50 and 2.75–3.03, with posterior support P ≥ 0.95 at onset and peaks at days 1.50 and 3.03. h, Fate-probability-weighted log1p expression of lineage markers. Bands show the weighted interquartile range. i, Gene ranking by integrated potential sensitivity. j, Predicted changes in day-4 β-cell proportion after single-gene perturbations at days 1 and 3 across perturbation strengths. Red indicates β-cell gain and blue indicates EC-cell gain. k, CellChat-inferred communication networks at days 1 and 4; ribbon widths indicate communication weights."
  },
  {
    "id": "figure6",
    "label": "Figure 6",
    "short": "Cardiac differentiation",
    "title": "MICTer identifies candidate transition windows and CM–CF fate branching during human iPSC cardiac differentiation",
    "image": "assets/figures/figure6.webp?v=20261201",
    "pdf": "assets/pdfs/figure6.pdf?v=20261201",
    "legend": "Figure 6  MICTer identifies candidate transition windows and CM–CF fate branching during human iPSC cardiac differentiation\n\na, Cardiac differentiation schematic. b, Observed and reconstructed populations in a shared MaLCE UMAP, coloured by day. c, MICTer and PRESCIENT velocity fields. d, Potential landscape showing CM and CF branches. e, Predicted (bands) and observed (circles) cell-type proportions; circle size indicates cell count. f, Candidate windows at days 1.48–1.80 and 2.60–3.20, with posterior support P ≥ 0.95 at onset. g, Gene ranking by integrated potential sensitivity. h, Expression of four marker modules across cell states. Ridge areas represent gene detection rates; expression densities among detected cells are normalized within each gene to 0–1. i, Predicted CM and CF fate probabilities after day-3 overexpression of CRHBP, COL3A1 or CDH11. Perturbation strength is expressed in standard deviations. Shading marks doses more than 10 standard deviations from the reference, outside the training distribution."
  }
];
