import { createActor } from "@/backend";
import type { LeaderboardEntry } from "@/types/game";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useLeaderboard() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      if (!actor) return [];
      const entries = await actor.getLeaderboard();
      return entries.map((e) => ({
        nickname: e.nickname,
        character: e.character,
        totalTimeMs: e.totalTimeMs,
        timestamp: e.timestamp,
      }));
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function useSubmitRaceResult() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      nickname: string;
      character: string;
      totalTimeMs: number;
      lapTimes: number[];
      placement: number;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      await actor.submitRaceResult(
        params.nickname,
        params.character,
        BigInt(params.totalTimeMs),
        params.lapTimes.map((t) => BigInt(t)),
        BigInt(params.placement),
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
    },
  });
}
