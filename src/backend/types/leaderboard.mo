import Debug "mo:core/Debug";

module {
  public type RaceResult = {
    nickname : Text;
    character : Text;
    totalTimeMs : Nat;
    lapTimes : [Nat];
    placement : Nat;
    timestamp : Int;
  };

  public type LeaderboardEntry = {
    nickname : Text;
    character : Text;
    totalTimeMs : Nat;
    timestamp : Int;
  };
};
