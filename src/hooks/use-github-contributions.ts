import { useEffect, useState } from "react";
import { type GitHubContributions, parseGitHubContributions } from "@/lib/site-stats";

const CONTRIBUTIONS_URL = "https://github-contributions-api.jogruber.de/v4/zubayerhimel?y=last";

let liveRequest: Promise<GitHubContributions | null> | undefined;

const loadLiveContributions = () => {
  liveRequest ??= fetch(CONTRIBUTIONS_URL, { signal: AbortSignal.timeout(10_000) })
    .then((response) => {
      if (!response.ok) throw new Error(`Contribution API responded ${response.status}`);
      return response.json();
    })
    .then(parseGitHubContributions)
    .catch((error: unknown) => {
      console.warn(`[site-stats] GitHub contributions unavailable: ${(error as Error).message}`);
      return null;
    });
  return liveRequest;
};

export const useGitHubContributions = (fallback: GitHubContributions | null) => {
  const [contributions, setContributions] = useState(fallback);

  useEffect(() => {
    let active = true;
    void loadLiveContributions().then((latest) => {
      if (active && latest) setContributions(latest);
    });
    return () => {
      active = false;
    };
  }, []);

  return contributions;
};
