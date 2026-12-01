package com.autharena.api;

import com.autharena.audit.AuditEvent;
import com.autharena.audit.AuditService;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/audit")
public class AuditController {

    private final AuditService auditService;

    @Autowired
    public AuditController(AuditService auditService) {
        this.auditService = auditService;
    }

    @GetMapping
    public ResponseEntity<List<AuditEvent>> listRecent() {
        return ResponseEntity.ok(auditService.listRecent());
    }

    @GetMapping("/actor")
    public ResponseEntity<List<AuditEvent>> listByActor(@RequestParam String actor) {
        return ResponseEntity.ok(auditService.listByActor(actor));
    }
}