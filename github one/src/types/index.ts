/** Represents a college cutoff record from the database. */
export interface CollegeCutoff {
  id: number;
  institute: string;
  branch: string;
  category: string;
  quota: string | null;
  type: string | null;
  closingRank: number;
  year: string;
  round: number;
  vacantSeats: number | null;
}

/** Response body from /api/predict-colleges */
export interface PredictCollegesResponse {
  colleges: CollegeCutoff[];
}

/** Request body for /api/predict-colleges */
export interface PredictCollegesRequest {
  rank: number;
  category: string;
}

/** Response body from /api/predict-rank */
export interface PredictionResult {
  compositeScore: number;
  predictedPercentile: number;
  estimatedRank: number;
  message: string;
}

/** Request body for /api/predict-rank */
export interface PredictRankRequest {
  boardScore: number;
  boardInputType: "marks" | "percentile";
  gujcetScore: number;
  gujcetInputType: "marks" | "percentile";
}

/** College option for round2 dropdown */
export interface CollegeOption {
  institute: string;
  branches: string[];
}

/** Request body for /api/predict-round2 */
export interface PredictRound2Request {
  rank: number;
  category: string;
  currentBranch: string;
}

/** Response body from /api/predict-round2 */
export interface PredictRound2Response {
  results: CollegeCutoff[];
}

/** Response body from /api/round2-options */
export interface Round2OptionsResponse {
  colleges: CollegeOption[];
}

/** Type label metadata for college type badges */
export interface TypeLabelMeta {
  label: string;
  color: string;
}
