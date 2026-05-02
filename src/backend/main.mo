import List "mo:core/List";
import LeaderboardTypes "types/leaderboard";
import LeaderboardMixin "mixins/leaderboard-api";

actor {
  let raceResults = List.empty<LeaderboardTypes.RaceResult>();
  include LeaderboardMixin(raceResults);
};
