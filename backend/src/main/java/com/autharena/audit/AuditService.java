package com.autharena.audit;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AuditService {

    private final AuditEventRepository auditRepository;

    @Autowired
    public AuditService(AuditEventRepository auditRepository) {
        this.auditRepository = auditRepository;
    }

    @Transactional
    public AuditEvent log(String actor, String action, String resourceType, String resourceId, String details) {
        AuditEvent event = new AuditEvent();
        event.setActor(actor);
        event.setAction(action);
        event.setResourceType(resourceType);
        event.setResourceId(resourceId);
        event.setDetails(details);
        return auditRepository.save(event);
    }

    public List<AuditEvent> listRecent() {
        return auditRepository.findTop50ByOrderByCreatedAtDesc();
    }

    public List<AuditEvent> listByActor(String actor) {
        return auditRepository.findByActorOrderByCreatedAtDesc(actor);
    }
}