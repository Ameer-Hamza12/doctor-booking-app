# Incident Response Plan

## Incident 1: Database Performance (Slow Queries)
**Issue**: 5-8s response times, 95% CPU, 5M records in `appointments`.
**Query**: `SELECT * FROM appointments WHERE doctor_id = ? AND appointment_date >= NOW()`

### Immediate Fix (within 15 minutes)
1.  **Index Optimization**: Check if an index exists on `(doctor_id, appointment_date)`. If not, create it immediately.
    ```javascript
    db.appointments.createIndex({ doctor_id: 1, appointment_date: 1 });
    ```
2.  **Kill Long-Running Queries**: Identify and terminate the most intensive queries clogging the queue.

### Long-term Optimizations
1.  **Archiving**: Move older, completed appointments to a separate `appointments_archive` collection.
2.  **Pagination**: Ensure the API forces pagination (e.g., limit to 50 results).
3.  **Read Replicas**: Deploy a replica set and route GET requests to secondary nodes.

---

## Incident 2: Production Bug (500 Error after Deployment)
**Issue**: Integrity constraint violation during booking.

### Immediate Action Plan
1.  **Rollback**: Immediately roll back to the last stable deployment version.
2.  **Verify Status**: Check if errors subside after rollback to stop further failed bookings.

### Root Cause Investigation
1.  **Log Analysis**: Examine the specific SQL/Mongo error. An "Integrity constraint violation" usually means a unique index was violated or a non-nullable field was missing.
2.  **Migration Review**: Check if the recent deployment included a DB migration that changed schema requirements.

### Prevention
1.  **Staging Environment**: Implement a staging environment that mirrors production closely.
2.  **Unit & Integration Tests**: Add automated tests specifically for the booking flow's edge cases.
3.  **Blue-Green Deployment**: Use a strategy that allows testing in production before cutting over 100% of traffic.

---

## Incident 3: Security Breach (Unauthorized Access)
**Issue**: Unauthorized access to `/api/patients/{id}/appointments` from one IP.

### Likely Vulnerability
- **Broken Object Level Authorization (BOLA/IDOR)**: The endpoint likely only checked if the user was *authenticated*, but not if the `id` in the URL belonged to the *logged-in user*.

### Immediate Steps
1.  **Block IP**: Block the malicious IP at the WAF or Firewall level.
2.  **Audit Logs**: Check the full extent of the data accessed.
3.  **Revoke Tokens**: Force-rotate tokens if necessary for affected users.

### Preventive Measures
1.  **Authorization Logic**: Implement a "Relationship Check" middleware.
    ```javascript
    if (req.user.id !== req.params.id) return res.status(403).send('Forbidden');
    ```
2.  **Rate Limiting**: Implement rate limiting per IP and per user account.
3.  **Security Audits**: Perform regular penetration testing and vulnerability scans.
