# Security Specification — Burhan Computer Academy Pishin Typing Studio

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: A user's private profile (`/users/{userId}` containing `email`) is readable and writable exclusively by `request.auth.uid == userId` with verified email on writes.
2. **Immutable Typing Sessions**: Records in `/users/{userId}/sessions/{sessionId}` belong strictly to `userId`, require `incoming().userId == userId == request.auth.uid`, enforce exact `request.time` creation timestamps, reject updates, and cap numeric bounds (`wpm <= 350`, `rawWpm <= 400`, `accuracy 0..100`, `weakKeys.size() <= 10`).
3. **Zero-PII Leaderboard**: `/leaderboard/{userId}` never stores `email` or private fields. Listing requires `isSignedIn() && resource.data.isPublic == true`. Only the owner (`request.auth.uid == userId`) can create, update, or delete their own leaderboard row.
4. **Master Gate**: Creating a typing session verifies the parent user profile exists (`exists(/databases/$(database)/documents/users/$(userId))`).
5. **Default Deny**: Every unmatched path is explicitly denied via `match /{document=**} { allow read, write: if false; }`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. Cross-user profile read (`GET /users/victimUid` as `attackerUid`).
2. Shadow field injection on profile create (`{ ..., isAdmin: true }`).
3. Unverified email write (`email_verified: false` attempting `CREATE /users/{uid}`).
4. Spoofed `uid` mismatch (`CREATE /users/alice` with `uid: "bob"`).
5. Forged historical timestamp (`CREATE /users/{uid}/sessions/{id}` with `createdAt: "2020-01-01"`).
6. Impossible typing speed manipulation (`wpm: 9999`).
7. Unbounded `weakKeys` array DoS (`weakKeys: ["a", ... x 500]`).
8. Mutating an immutable session (`UPDATE /users/{uid}/sessions/{id}`).
9. Poisoned 1KB document ID (`CREATE /users/{uid}/sessions/{'a'.repeat(500)}`).
10. PII leak onto leaderboard (`CREATE /leaderboard/{uid}` including `email: "a@b.com"`).
11. Cross-user leaderboard overwrite (`UPDATE /leaderboard/victimUid` as `attackerUid`).
12. Unauthenticated leaderboard scrape (`LIST /leaderboard` with `request.auth == null`).
