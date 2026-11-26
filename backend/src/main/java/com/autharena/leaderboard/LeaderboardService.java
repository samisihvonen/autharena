package com.autharena.leaderboard;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class LeaderboardService {

    private final LeaderboardEntryRepository entryRepository;

    @Autowired
    public LeaderboardService(LeaderboardEntryRepository entryRepository) {
        this.entryRepository = entryRepository;
    }

    public List<LeaderboardEntry> listAll() {
        return entryRepository.findAllByOrderByCategoryAscRankPositionAsc();
    }

    public List<LeaderboardEntry> listByCategory(LeaderboardEntry.Category category) {
        return entryRepository.findByCategoryOrderByRankPositionAsc(category);
    }

    public List<LeaderboardEntry> listByCategoryAndLocal(LeaderboardEntry.Category category, Boolean isLocal) {
        return entryRepository.findByCategoryAndIsLocalOrderByRankPositionAsc(category, isLocal);
    }

    @Transactional
    public LeaderboardEntry createOrUpdateEntry(LeaderboardEntry entry) {
        if (entry.getCalculatedAt() == null) {
            entry.setCalculatedAt(Instant.now());
        }
        return entryRepository.save(entry);
    }

    @Transactional
    public void deleteEntry(UUID id) {
        entryRepository.deleteById(id);
    }
}