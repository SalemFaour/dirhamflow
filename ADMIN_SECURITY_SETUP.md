# Admin access security setup

The admin page permits only the verified Google account `nomanromane@gmail.com`.

## Firebase Realtime Database rules

The browser login check is not sufficient on its own. In Firebase Console, open **Realtime Database → Rules** and add the following condition to every path that an administrator can read, modify, or delete:

```json
auth != null
&& auth.token.email == "nomanromane@gmail.com"
&& auth.token.email_verified == true
&& auth.token.firebase.sign_in_provider == "google.com"
```

For example, an admin-only branch can use:

```json
{
  "rules": {
    "admins": {
      ".read": "auth != null && auth.token.email == 'nomanromane@gmail.com' && auth.token.email_verified == true && auth.token.firebase.sign_in_provider == 'google.com'",
      ".write": "auth != null && auth.token.email == 'nomanromane@gmail.com' && auth.token.email_verified == true && auth.token.firebase.sign_in_provider == 'google.com'"
    }
  }
}
```

Merge the same trusted-token condition into the existing rules for `users`, `invoices`, `pools`, `investments`, and `transactions`; do not overwrite the application's current user-access rules blindly.

## Recommended hardening

For a production finance application, move deletion and other administrator actions into a server-side Firebase Admin SDK endpoint. That endpoint must verify the Firebase ID token and enforce the same approved-email and Google-provider checks before changing data.
