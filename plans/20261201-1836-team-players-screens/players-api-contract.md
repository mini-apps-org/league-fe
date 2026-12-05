# Players API contract (proposed for league-be)

Status: **proposed by league-fe, not implemented in league-be.** league-fe's `src/api/playersAPI.ts`
and `src/types/players.ts` follow this document exactly. Change both sides together.

Conventions are league-be's own: snake_case JSON, `handler.SuccessResponse` envelope, cursor paging
with `metadata.next_cursor` / `total` (`total` on the first page only), `sort` as a field name with
an optional `-` prefix, 6-digit error codes, CSRF on writes.

All routes sit under `/api/v1` and need a session.

## Shared shapes

```jsonc
// PlayerTeamRef: one team a player is (or was) on, within one division.
{
  "team_id": "uuid",
  "team_code": "41501",
  "team_name": "Corner Pocket Crew",
  "division_id": "uuid",
  "division_name": "8-Ball Open"
}
```

## GET /players

The Players list. Permission: `player.read`.

| Query         | Type                         | Notes                                                       |
| ------------- | ---------------------------- | ----------------------------------------------------------- |
| `q`           | string                       | Case-insensitive match on `full_name` or `member_id`        |
| `skill_level` | int 2–7                      | Exact match                                                 |
| `is_paid`     | `true` \| `false`            | Absent = both                                               |
| `team_status` | `on_team` \| `free_agent`    | On at least one active roster / on none                     |
| `sort`        | `full_name` `member_id` `skill_level` `created_at`, each with optional `-` | Default `full_name` |
| `limit`       | int 1–200                    | Default as other lists                                      |
| `cursor`      | string                       | Previous page's `next_cursor`, same filters and sort only   |

`200`:

```jsonc
{
  "data": [
    {
      "id": "uuid",
      "member_id": "24090012", // '' until one is assigned
      "full_name": "Minh Tran",
      "skill_level": 6,
      "is_paid": true,
      "active_teams": [/* PlayerTeamRef, active rosters only (left_at IS NULL) */],
      "created_at": "RFC 3339",
      "updated_at": "RFC 3339"
    }
  ],
  "metadata": { "count": 10, "total": 214, "has_more": true, "next_cursor": "…" }
}
```

Errors: `400001` for a bad filter, sort or limit.

## POST /players

Create a player. Permission: `player.create`.

```jsonc
{
  "full_name": "Lan Nguyen",   // required, trimmed, 1–100 chars
  "member_id": "26100022",     // optional; '' or absent = not assigned yet (players.member_id is assigned by hand)
  "skill_level": 4,            // required, 2–7
  "is_paid": false             // required
}
```

`201` with the `GET /players/{id}` body. Errors: `400001` invalid field, `409001` the member ID is
already taken (`players_member_id_key`).

## GET /players/{id}

The player profile. Permission: `player.read`.

```jsonc
{
  "data": {
    "id": "uuid",
    "member_id": "24090012",
    "full_name": "Minh Tran",
    "skill_level": 6,
    "is_paid": true,
    "active_teams": [
      {
        /* PlayerTeamRef */
        "is_captain": true,
        "joined_at": "RFC 3339",
        // from players_stats for (player, division); 0 before the first match
        "matches_played": 14,
        "matches_won": 10,
        "total_points": 38
      }
    ],
    "past_stints": [
      // closed team_rosters rows, newest left_at first
      { /* PlayerTeamRef */ "joined_at": "RFC 3339", "left_at": "RFC 3339" }
    ],
    "created_at": "RFC 3339",
    "updated_at": "RFC 3339"
  }
}
```

Errors: `400001` id is not a UUID, `404001` no such player.

## PATCH /players/{id}

Partial update: an absent field is unchanged. Permission: `player.update`; changing
`skill_level` also needs `player.change_skill_level` and writes a `skill_level_history` row
(the new level applies from the next match).

```jsonc
{
  "full_name": "Minh Tran",
  "member_id": "24090012",   // cannot be cleared once assigned
  "skill_level": 5,
  "skill_level_reason": "Moved up after week 6",  // optional, stored on skill_level_history
  "is_paid": true
}
```

`200` with the `GET /players/{id}` body. Errors: `400001` invalid field, `403005` missing
`player.change_skill_level`, `404001` no such player, `409001` member ID taken.

## Adding a player to a team

No new route: the profile's Add to team calls the existing `POST /teams-roster/{team_id}?division_id=`
with `{ "player_id" }`. Its `409001` covers "already on a team in this division", "over a roster
rule" and "session ended"; `403005` covers "not the captain" and "a captain adding an unpaid
member".

## Not in this contract (and why)

- **Play days / "nights".** `divisions` has no play-day column, so the canvas's nights strip, the
  "Free on Tuesday" filter and the same-night clash can't be served. Adding them needs a schema
  change first (`divisions.play_day`), then a `nights` array on `PlayerTeamRef` and a `free_on`
  filter on `GET /players`.
- **An eligibility dry-run.** league-fe checks what the profile already proves (fees paid, not
  already in that division) and leaves the roster rules to the add's own answer.
- **Deleting players** (`player.delete` exists, but no canvas screen uses it).
