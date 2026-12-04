Auth with approval flow (Firebase)

1) User submits a signup request via public API (no Firebase account provisioning yet).
   - Frontend: POST VITE_SIGNUP_API_URL/requests with { email, displayName, note }.
   - Backend: store in Firestore (status=pending), notify commissioners (email/PubSub).

2) Commissioner reviews in Admin and approves or rejects.
   - Frontend: /admin/requests uses approve/reject endpoints.
   - Backend (approve):
     - Add email to an "approved" collection or mark approved=true for that request.
     - Optionally create a Firebase Auth user and send invite if password auth is desired; for Google sign-in, rely on email allowlist.
   - Backend (reject): set status=rejected.

3) User signs in with Google (Firebase Auth). Admin access is granted by email allowlist.

Environment variables
- VITE_SIGNUP_API_URL: Base URL to your Cloud Run/Functions endpoint managing requests.
- VITE_COMMISSIONERS: Comma-separated emails with commissioner rights.

Security notes
- Do not embed any service account credentials in the frontend.
- Restrict Cloud Functions/Run endpoints with Firebase Authentication and Firestore security rules.
