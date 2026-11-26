package com.autharena.leaderboard;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeaderboardEntryRepository extends JpaRepository<LeaderboardEntry, UUID> {

    List<LeaderboardEntry> findByCategoryOrderByRankPositionAsc(LeaderboardEntry.Category category);

    List<LeaderboardEntry> findByCategoryAndIsLocalOrderByRankPositionAsc(
        LeaderboardEntry.Category category, Boolean isLocal);

    List<LeaderboardEntry> findAllByOrderByCategoryAscRankPositionAsc();
}