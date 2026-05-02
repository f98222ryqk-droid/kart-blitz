import type { backendInterface } from "../backend";

export const mockBackend: backendInterface = {
  getLeaderboard: async () => [
    {
      nickname: "KartKing",
      character: "Blaze",
      timestamp: BigInt(1746000000000),
      totalTimeMs: BigInt(185432),
    },
    {
      nickname: "NeonRacer",
      character: "Specter",
      timestamp: BigInt(1746000010000),
      totalTimeMs: BigInt(192100),
    },
    {
      nickname: "TurboAce",
      character: "Ironclad",
      timestamp: BigInt(1746000020000),
      totalTimeMs: BigInt(197800),
    },
  ],
  submitRaceResult: async () => undefined,
};
