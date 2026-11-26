package com.autharena.api;

import com.autharena.leaderboard.LeaderboardEntry;
import com.autharena.leaderboard.LeaderboardService;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/leaderboard")
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    @Autowired
    public LeaderboardController(LeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }

    @GetMapping
    public ResponseEntity<List<LeaderboardEntry>> listAll(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean local) {
        if (category != null && local != null) {
            LeaderboardEntry.Category cat = LeaderboardEntry.Category.valueOf(category);
            return ResponseEntity.ok(leaderboardService.listByCategoryAndLocal(cat, local));
        }
        if (category != null) {
            LeaderboardEntry.Category cat = LeaderboardEntry.Category.valueOf(category);
            return ResponseEntity.ok(leaderboardService.listByCategory(cat));
        }
        return ResponseEntity.ok(leaderboardService.listAll());
    }

    @PostMapping
    public ResponseEntity<LeaderboardEntry> createOrUpdate(@RequestBody LeaderboardEntry entry) {
        return ResponseEntity.ok(leaderboardService.createOrUpdateEntry(entry));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        leaderboardService.deleteEntry(id);
        return ResponseEntity.noContent().build();
    }
}