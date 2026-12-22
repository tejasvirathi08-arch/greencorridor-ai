# Online account and activity review

## Release

Publish only the contents of dist/online to the existing greencorridor-ai project. No database migration was added. In Supabase Authentication, check URL Configuration for the exact recovery destination https://greencorridor-ai.netlify.app/?reset=1 and confirm that email recovery is enabled. Use the standard confirmation link in the recovery template.

## Acceptance checks

1. Enter a test email on the sign-in form and click Forgot password. Open the newest email in the same browser profile. Choose matching passwords of at least 10 characters. Sign in with the new password. Google users can continue with Google.
2. In Account, save a display name, sign out, then sign back in to confirm persistence. The name is personal account metadata. Roles and participant identity still come from the workspace.
3. As an administrator, open History. Compare the counts to Latest actions. This report covers the last 50 workspace events at most. It excludes authentication events. Check a non-admin account separately.
4. On a slow connection, check progress feedback and retry after a failed request. Refresh before repeating an action whose result is unknown.

## Security and performance findings

- The source SQL enables row-level security and revokes direct table access. The authenticated workspace function checks group membership and roles. The app never uses the editable name for authorization. Production grants and provider settings were inaccessible from this workspace.
- Password recovery uses a separate PKCE verifier with a one-hour acceptance window. The recovery access token stays in page memory. Successful updates and cancellation request local session logout. A server rejection of a resend preserves the previous verifier.
- The generated page uses the public key and a hash for its inline script. The build was checked for secret key markers. This source review did not test the hosted service.
- Unchanged workspace responses skip dashboard rendering, map updates and alert processing. The fallback still polls every five seconds while visible. The admin report indexes members once for each changed state. The tests verify that unchanged responses skip rendering and a role change renders again. No production latency or load measurements were taken.
