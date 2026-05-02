import List "mo:core/List";
import LeaderboardLib "../lib/leaderboard";
import Types "../types/leaderboard";
import Time "mo:core/Time";

mixin (results : List.List<Types.RaceResult>) {
  public shared func submitRaceResult(
    nickname : Text,
    character : Text,
    totalTimeMs : Nat,
    lapTimes : [Nat],
    placement : Nat
  ) : async () {
    let entry : Types.RaceResult = {
      nickname;
      character;
      totalTimeMs;
      lapTimes;
      placement;
      timestamp = Time.now();
    };
    LeaderboardLib.addResult(results, entry);
  };

  public query func getLeaderboard() : async [Types.LeaderboardEntry] {
    LeaderboardLib.getTopTen(results);
  };
};
