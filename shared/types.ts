export type Depth = "brief" | "standard";

export type ExplainMode = "explain" | "simpler" | "deeper" | "ask";

export type ExplainRequest = {
  text: string;
  context: string;
  title: string;
  url: string;
  depth: Depth;
  mode: ExplainMode;
  followup?: string;
  prior?: string;
};
