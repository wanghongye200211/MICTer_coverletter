window.FIGURES = [
  {
    "id": "figure1",
    "label": "Figure 1",
    "short": "Framework overview",
    "title": "Overview of the MICTer framework",
    "image": "assets/figures/figure1.webp",
    "pdf": "assets/pdfs/figure1.pdf",
    "legend": "Figure 1  Overview of the MICTer framework\n\na, A manifold-informed autoencoder maps expression snapshots to a low-dimensional transition manifold using diffusion geodesic distances. b, Potential-driven transport models population dynamics in latent space. c, Potential change at fixed states and mass-weighted dynamical activity are combined across stochastic simulations to score candidate transition windows. d, Downstream analyses include trajectory reconstruction, candidate driver-gene identification, in silico perturbation and cell–cell communication."
  },
  {
    "id": "figure2",
    "label": "Figure 2",
    "short": "Endoderm",
    "title": "MICTer reconstructs endoderm differentiation and localizes a candidate critical-transition window",
    "image": "assets/figures/figure2.webp",
    "pdf": "assets/pdfs/figure2.pdf",
    "legend": "Figure 2  MICTer reconstructs endoderm differentiation and localizes a candidate critical-transition window\n\na, Schematic of hESC differentiation towards definitive endoderm. b, Observed (black boxes) and reconstructed (red dashed boxes) populations in a shared projection; colours indicate time. c, MICTer and PRESCIENT velocity fields. d, Observed and predicted cell counts. e, Potential over UMAP coordinates, with cells coloured by time. f, Mean transition score, with candidate windows at 4.2–6.6 h and 24.6–28.2 h and score peaks at 6.6 h and 28.2 h. g, Expression dynamics of NANOG, GDF3, T and KDR. h, Standardized expression of 30 genes selected by potential-gradient sensitivity. i, Differential expression between 24 h and 36 h. j, Selected high-ranking genes coloured by functional category. k, Inferred ligand–receptor communication across the transition towards definitive endoderm."
  },
  {
    "id": "figure3",
    "label": "Figure 3",
    "short": "Targeted iPSC",
    "title": "MICTer localizes a candidate critical transition window during iPSC differentiation",
    "image": "assets/figures/figure3.webp",
    "pdf": "assets/pdfs/figure3.pdf",
    "legend": "Figure 3  MICTer localizes a candidate critical transition window during iPSC differentiation\n\na, Observed and reconstructed populations in a shared UMAP; colours indicate time. b, Projected velocity fields from MICTer and comparison methods. c, W1 and MMD2 reconstruction errors; dots show seven fitted time points (boxes, medians and interquartile ranges; whiskers, 1.5 IQR). d, Potential landscape with mesodermal (M) and endodermal (EN) branches. e, Mean transition score (32 rollouts), with posterior-supported increases at days 1.03 and 1.95. f, Top 20 genes ranked by mean absolute decoded velocity around the second transition. g, GATA6, ENG, BMP2 and TUBB dynamic gene expression. h, Mean changes from control in predicted M and EN proportions at day 5 after perturbation at day 2 or day 3. "
  },
  {
    "id": "figure4",
    "label": "Figure 4",
    "short": "EMT and MET",
    "title": "MICTer localizes a candidate critical-transition window during EMT and MET",
    "image": "assets/figures/figure4.webp",
    "pdf": "assets/pdfs/figure4.pdf",
    "legend": "Figure 4  MICTer localizes a candidate critical-transition window during EMT and MET\n\na, EMT/MET schematic and observed and reconstructed populations on a shared time grid. b, MICTer and PRESCIENT velocity fields. c, Observed and predicted total and population-specific cell counts. d, W₁ and MMD² reconstruction errors. e, Potential landscape with mesenchymal and epithelial branches. f, Mean transition score; shading marks days 19.0–21.6, with a peak at day 21.6. g, Standardized expression of 30 genes selected by potential-gradient sensitivity. h, Predicted day-30 distributions after EMT-module overexpression initiated at day 0, 2 or 18, compared with untreated control. i, Predicted mesenchymal fractions at day 30 following day-0 perturbations of EMT- and MET-promoting modules; signed z values indicate perturbation strengths."
  },
  {
    "id": "figure5",
    "label": "Figure 5",
    "short": "Pancreatic endocrine",
    "title": "MICTer identifies candidate transition windows and β–EC fate branching during pancreatic endocrine differentiation",
    "image": "assets/figures/figure5.webp",
    "pdf": "assets/pdfs/figure5.pdf",
    "legend": "Figure 5  MICTer identifies candidate transition windows and β–EC fate branching during pancreatic endocrine differentiation\n\na, Differentiation schematic highlighting candidate windows and stages. b, Observed and reconstructed populations in a shared MaLCE UMAP, coloured by time. c, MICTer and PRESCIENT velocity fields. d, W₁ and MMD² reconstruction errors across four evaluated post-initial time points; boxes show medians and interquartile ranges, with 1.5×IQR whiskers. e, Potential landscape with β-cell and EC-like branches. f, Predicted (bands) and observed (circles) cell-type proportions; circle size indicates cell count. g, Candidate windows at days 1.15–1.50 and 2.78–3.03, with posterior support P ≥ 0.95 at onset and peaks at days 1.50 and 3.03. h, Fate-probability-weighted log1p expression of lineage markers. i, Gene ranking by integrated potential sensitivity. j, Predicted changes in day-4 β-cell proportion after single-gene perturbations at days 1 and 3 across perturbation strengths. k, CellChat-inferred communication networks at days 1 and 4; ribbon widths indicate communication weights."
  },
  {
    "id": "figure6",
    "label": "Figure 6",
    "short": "Cardiac differentiation",
    "title": "MICTer identifies candidate transition windows and CM–CF fate branching during human iPSC cardiac differentiation",
    "image": "assets/figures/figure6.webp",
    "pdf": "assets/pdfs/figure6.pdf",
    "legend": "Figure 6  MICTer identifies candidate transition windows and CM–CF fate branching during human iPSC cardiac differentiation\n\na, Cardiac differentiation schematic. b, Observed and reconstructed populations in a shared MaLCE UMAP, coloured by day. c, MICTer and PRESCIENT velocity fields. d, Potential landscape showing CM and CF branches. e, Predicted (bands) and observed (circles) cell-type proportions; circle size indicates cell count. f, Candidate windows at days 1.48–1.80 and 2.62–3.20, with posterior support P ≥ 0.95 at onset. g, Gene ranking by integrated potential sensitivity. h, Expression of four marker modules across cell states. Ridge areas represent gene detection rates; expression densities among detected cells are normalized within each gene to 0–1. i, Predicted CM and CF fate-probability changes after day-3 perturbations of CRHBP, LINC01405 and control gene ZCCHC12 across perturbation strengths."
  }
];
