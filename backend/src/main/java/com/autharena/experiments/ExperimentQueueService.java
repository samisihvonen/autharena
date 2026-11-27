package com.autharena.experiments;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
public class ExperimentQueueService {

    private static final String QUEUE_KEY = "autharena:experiments:queue";
    private static final String STATUS_KEY_PREFIX = "autharena:experiments:status:";

    private final StringRedisTemplate redisTemplate;

    @Autowired
    public ExperimentQueueService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public void enqueue(String experimentId, Map<String, Object> payload) {
        String json = "{"
            + "\"experimentId\":\"" + experimentId + "\","
            + "\"enqueuedAt\":\"" + Instant.now() + "\""
            + "}";
        redisTemplate.opsForList().leftPush(QUEUE_KEY, json);
        redisTemplate.opsForValue().set(STATUS_KEY_PREFIX + experimentId, "QUEUED");
    }

    public List<String> peekQueue(int count) {
        List<String> items = redisTemplate.opsForList().range(QUEUE_KEY, 0, count - 1);
        return items != null ? items : List.of();
    }

    public int queueSize() {
        Long size = redisTemplate.opsForList().size(QUEUE_KEY);
        return size != null ? size.intValue() : 0;
    }

    public void setStatus(String experimentId, String status) {
        redisTemplate.opsForValue().set(STATUS_KEY_PREFIX + experimentId, status);
    }

    public String getStatus(String experimentId) {
        return redisTemplate.opsForValue().get(STATUS_KEY_PREFIX + experimentId);
    }
}