# Connecting Aspirants — Role-Based Frontend Prototype

## Run the project
1. Extract the ZIP.
2. Open the `ConnectingAspirants_Complete_Prototype` folder in VS Code.
3. Open `index.html` with Live Server.
4. Sign in with one of the demo accounts below.

## Demo logins

| Role | Email | Password |
|---|---|---|
| CEO | ceo@connectingaspirants.com | CEO@1234 |
| Manager | manager@connectingaspirants.com | Mgr@1234 |
| HR | hr@connectingaspirants.com | HR@1234 |
| Admin | admin@connectingaspirants.com | Admin@1234 |
| Employee | aarav@connectingaspirants.com | Emp@1234 |

## Role permissions in this prototype

- **CEO:** company-wide overview, employee directory, clients, projects, services and reports (view-only business records).
- **Manager:** own department's employees and assigned projects; can add/edit/delete projects in the demo.
- **HR:** employee directory and people operations; can add/edit/delete employee records in the demo.
- **Admin:** demo user access directory and system settings. Admin is not automatically given HR or financial access.
- **Employee:** own profile and assigned projects only.

## Important — this is not production authentication
This is a **frontend-only demonstration**. Demo passwords are visible in the JavaScript source, and the role restrictions run in the browser. A user can bypass browser-side checks with developer tools. Do not use these demo credentials for real accounts or deploy this as a secure company system.

Your Flask backend teammate must implement:
- Password hashing (for example, Argon2 or bcrypt); never store plaintext passwords.
- A login endpoint and secure server-managed session (prefer HttpOnly, Secure, SameSite cookies).
- A `/api/auth/me` endpoint to return the authenticated user's identity and role.
- Server-side permission checks on every protected API endpoint.
- Department/team scoping in database queries, not only in JavaScript.
- Database tables for users, roles/permissions, departments, employees, projects, clients, attendance, leave requests and recruitment as required.

Suggested API contract to agree with the backend teammate:
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/employees`
- `GET /api/projects`
- `GET /api/reports`

The frontend currently uses LocalStorage for demo business records and SessionStorage for the demo login session. It does not connect to Flask or MySQL yet. Chart.js and Google Fonts load from CDNs, so internet access is needed for those resources.
