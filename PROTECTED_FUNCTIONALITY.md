# Protected functionality

Do not break without explicit product approval:

- `AdminSection` identifiers and nav order in `MaraiAdminShell`
- Commission review/settings flows (`AdminCommissionsSection`)
- Reports center confirm-before-generate (`AdminIntelligentReportsSection`)
- Admin AI period/compare controls (`AdminAiCommandCenterSection`)
- User suspend/reactivate/role change; seller verification decisions
- Listing approve/reject; moderation report resolution
- Site customization persistence shape (`site-customization.ts`)
- `data-testid` attributes referenced by Playwright/regression suites
