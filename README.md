CCFL Dynasty Website (React + TS + MUI + AWS)

Overview
- React + TypeScript app scaffolded with Vite
- Material UI v7.3.1
- Routing via react-router-dom
- Auth context ready for AWS Cognito (mock login until configured)
- Pages: Home, News, Teams, Drafts, Records, Rules, History, Admin (commissioner)

Development
1) Install deps
   npm install
2) Run dev server
   npm run dev
3) Build
   npm run build

Auth & AWS
- aws-exports.ts is a placeholder. Replace with values from Amplify/Cognito.
- After configuring AWS Amplify Auth, replace the mock login in AuthContext with real Auth.signIn/Out/currentAuthenticatedUser.

Commissioner access
- Temporary: login with username "commish" to unlock the Admin dashboard.

Deploying to AWS
- Static hosting: S3 + CloudFront or Amplify Hosting
- API/data (future): AppSync (GraphQL) or API Gateway + Lambda + DynamoDB