import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface LeaderboardEntry {
    nickname: string;
    character: string;
    timestamp: bigint;
    totalTimeMs: bigint;
}
export interface backendInterface {
    getLeaderboard(): Promise<Array<LeaderboardEntry>>;
    submitRaceResult(nickname: string, character: string, totalTimeMs: bigint, lapTimes: Array<bigint>, placement: bigint): Promise<void>;
}
