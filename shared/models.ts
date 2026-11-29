export const REASONING_EFFORTS = ["none", "low", "medium", "high", "xhigh"] as const;

export type ReasoningEffort = (typeof REASONING_EFFORTS)[number];

export type GlossModel = {
  id: string;
  label: string;
  efforts: readonly ReasoningEffort[];
};

/** Efforts each model accepts on the xAI chat completions API. */
export const GLOSS_MODELS: readonly GlossModel[] = [
  { id: "grok-4.3", label: "Grok 4.3", efforts: ["none", "low", "medium", "high", "xhigh"] },
  { id: "grok-4.5", label: "Grok 4.5", efforts: ["low", "medium", "high"] },
  { id: "grok-4.6", label: "Grok 4.6", efforts: ["low", "medium", "high", "xhigh"] },
  { id: "grok-4.7", label: "Grok 4.7", efforts: ["low", "medium", "high", "xhigh"] },
];

export const DEFAULT_MODEL = "grok-4.3";
export const DEFAULT_REASONING: ReasoningEffort = "none";

export const REASONING_LABELS: Record<ReasoningEffort, string> = {
  none: "Off",
  low: "Low",
  medium: "Medium",
  high: "High",
  xhigh: "Extra high",
};

export function glossChoice(
  model: unknown,
  reasoning: unknown,
): { model: string; reasoning_effort: ReasoningEffort } {
  const known = GLOSS_MODELS.find((item) => item.id === model) ?? GLOSS_MODELS[0];
  const effort = known.efforts.find((item) => item === reasoning) ?? known.efforts[0];
  return { model: known.id, reasoning_effort: effort };
}

/** Higher effort thinks before the first answer token, so the request is allowed longer. */
export function timeoutForEffort(effort: ReasoningEffort): number {
  if (effort === "high" || effort === "xhigh") return 180_000;
  if (effort === "medium") return 90_000;
  return 45_000;
}
