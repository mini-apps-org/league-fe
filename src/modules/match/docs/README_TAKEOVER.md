# Take-over: surviving a reload

Why `useSavedTakeoverRequest` (`src/modules/match/hooks/useSavedTakeoverRequest.ts`) exists.

`useScorekeeperControl` brings back this phone's own take-over request from the scorekeepers
poll, but only while it is still `PENDING`: it reads `pending_takeover` on the match's row. If
the scorekeeper releases while the requesting phone is reloading or offline, `pending_takeover`
is already `null` when it comes back, and the poll has nothing to restore. The released request
still holds `handoff_draft`, so without the id saved in IndexedDB nobody would load the draft
or send `HANDOFF_RECEIVED`, and the handed-over scores would be lost.

```mermaid
sequenceDiagram
    participant R as Requesting phone
    participant S as IndexedDB (draft store)
    participant BE as league-be
    participant H as Scorekeeping phone

    R->>BE: POST .../takeover-requests
    BE-->>R: { id }
    R->>S: writeOwnTakeover({ id, holderName })
    Note over R: Reload / Wi-Fi drops
    H->>BE: PATCH RELEASE + handoff_draft
    Note over BE: pending_takeover = null<br/>handoff_delivered_at = null
    Note over R: Page opens again
    R->>BE: GET .../scorekeepers (poll)
    BE-->>R: pending_takeover = null
    Note over R: The poll restore does not run
    R->>S: readOwnTakeover() (useSavedTakeoverRequest)
    S-->>R: { id, holderName }
    R->>BE: GET .../takeover-requests/:id
    BE-->>R: RELEASED + handoff_draft
    R->>R: replaceDraft(events)
    R->>BE: PATCH HANDOFF_RECEIVED
    R->>S: deleteOwnTakeover()
```

When `GET .../takeover-requests/:id` answers 403 or 404 instead, the hook deletes the saved
request and clears it, so the phone stops waiting on a request it can no longer read.
