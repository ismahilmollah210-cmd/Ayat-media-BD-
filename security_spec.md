# Security Specification — AYAT MEDIA BD AI Video Prompt Studio

## 1. Data Invariants
1. Every `/projects/{projectId}` document belongs to exactly one `ownerId` matching `request.auth.uid` with verified email (`request.auth.token.email_verified == true`).
2. Every `/projects/{projectId}/scenes/{sceneId}` document MUST reference an existing parent `/projects/{projectId}` whose `ownerId == request.auth.uid`, and its `projectId` and `ownerId` are immutable.
3. Every `/promptLibrary/{promptId}` document belongs to exactly one `ownerId` matching `request.auth.uid` with verified email.
4. Every `/userSettings/{userId}` document can only be read, created, or updated when `userId == request.auth.uid` and `ownerId == request.auth.uid`.
5. No client may inject shadow fields (`hasOnly`), spoof `ownerId`, tamper with `createdAt`, bypass server timestamps (`request.time`), or poison IDs/strings past blueprint limits.
6. Archived projects (`status == 'archived'`) are terminally locked against content edits (can only be deleted or remain archived).
7. Collection `list` queries on `/projects` and `/promptLibrary` strictly enforce `resource.data.ownerId == request.auth.uid` inside the rules engine.

## 2. The Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Identity Spoofing (Project create)**: Authenticated as `userA`, creates project with `ownerId: "userB"`.
2. **Shadow Field Injection (Project create)**: Adds ghost key `isAdmin: true` or `isVerified: true`.
3. **Unverified Email Write**: `request.auth.token.email_verified == false` attempting to create a project.
4. **Cross-User Scene Write (Master Gate bypass)**: `userB` attempts to create a scene under `userA`'s `/projects/{projectId}/scenes/{sceneId}`.
5. **Orphan Scene Create**: Creating a scene under a non-existent `projectId`.
6. **Project ID Poisoning**: Document ID longer than 128 chars or containing invalid chars (`../bad$id`).
7. **Timestamp Forgery**: Providing a client `createdAt` or `updatedAt` value instead of `request.time`.
8. **Immutable Field Mutation**: Attempting to change `ownerId`, `projectId`, or `createdAt` during an `update`.
9. **Value Poisoning**: Setting `durationSeconds: 999999` or `targetTool: "FAKE_TOOL"` or `title` > 120 chars.
10. **Array Overflow**: Sending `mediaNames` with 25 elements (exceeds cap of 10) or `tags` with 20 elements (exceeds cap of 8).
11. **Terminal State Mutation**: Editing `masterPromptEn` or `title` on a project whose existing `status == "archived"`.
12. **Blanket List Scraping**: Listing `/projects` or `/promptLibrary` without constraining `where('ownerId', '==', auth.uid)`.
