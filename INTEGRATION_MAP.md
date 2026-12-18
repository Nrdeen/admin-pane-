# Integration map

| Path | Role |
|------|------|
| `src/components/admin/**` | Production admin UI (copied verbatim) |
| `src/lib/api.ts` | Production API client (replaced in preview by alias) |
| `preview/mock/api.ts` | **Preview-only** synthetic API |
| `preview/mock/syntheticData.ts` | Shell props / fixture data |
| `preview/App.tsx` | Preview entry — not shipped to production |
| `src/components/Modal.tsx`, `SafeImage.tsx` | Shared customer UI used by admin |
| `public/**` | Static brand assets |
