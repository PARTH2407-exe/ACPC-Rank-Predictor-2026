import type { TypeLabelMeta } from "@/types";

export const ALL_COLLEGE_TYPES = ["Govt", "GIA", "AUTO", "SFI", "PPP", "COE"] as const;
export const ALL_QUOTAS = ["GUJCET Based", "JEE Based"] as const;

export const TYPE_LABELS: Record<string, TypeLabelMeta> = {
  "Govt": { label: "Govt", color: "from-blue-400 to-blue-600" },
  "GIA": { label: "Grant-in-Aid", color: "from-emerald-400 to-emerald-600" },
  "AUTO": { label: "Autonomous", color: "from-violet-400 to-violet-600" },
  "SFI": { label: "Self-Financed", color: "from-rose-400 to-rose-600" },
  "PPP": { label: "PPP", color: "from-amber-400 to-amber-600" },
  "COE": { label: "Center of Excellence", color: "from-fuchsia-400 to-fuchsia-600" },
};

export const CATEGORIES = [
  { value: "GEN", label: "OPEN (General)" },
  { value: "SEBC", label: "SEBC (OBC)" },
  { value: "SC", label: "SC" },
  { value: "ST", label: "ST" },
  { value: "EWS", label: "EWS" },
  { value: "TFWS", label: "TFWS (Tuition Fee Waiver)" },
] as const;
