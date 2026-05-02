import List "mo:core/List";
import Types "../types/leaderboard";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";

module {
  public func addResult(
    results : List.List<Types.RaceResult>,
    result : Types.RaceResult
  ) : () {
    results.add(result);
  };

  public func getTopTen(
    results : List.List<Types.RaceResult>
  ) : [Types.LeaderboardEntry] {
    let sorted = results.sort(func(a, b) = Nat.compare(a.totalTimeMs, b.totalTimeMs));
    sorted.values()
      .take(10)
      .map(func(r) = {
        nickname = r.nickname;
        character = r.character;
        totalTimeMs = r.totalTimeMs;
        timestamp = r.timestamp;
      })
      |> _.toArray();
  };
};
