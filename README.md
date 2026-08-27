# Job Portal Backend API

A secure REST API for a job portal, built with Node.js, Express and MongoDB. Three roles are
supported — Job Seeker, Employer and Admin — each with its own set of permissions.

## Technologies Used

- Node.js + Express.js
- MongoDB + Mongoose
- JWT authentication stored in httpOnly cookies
- bcryptjs for password hashing
- cookie-parser, cors, helmet, dotenv
- Postman for API testing

## Installation

```bash
git clone <repo-url>
cd job-portal-backend
npm install
cp .env.example .env   # then fill in your own values
npm run dev             # starts the server with nodemon
```

The server runs on `http://localhost:5000` by default.

## Environment Variables

| Variable        | Description                              |
|-----------------|-------------------------------------------|
| PORT            | Port the server listens on                |
| MONGO_URI       | MongoDB connection string                 |
| JWT_SECRET      | Secret used to sign JWTs                  |
| JWT_EXPIRES_IN  | JWT expiry, e.g. `7d`                     |
| NODE_ENV        | `development` or `production`             |
| CLIENT_URL      | Frontend origin allowed by CORS           |

## Folder Structure

```text
job-portal-backend/
├── config/            MongoDB connection
├── controllers/        Route handlers / business logic
├── middleware/         Auth, role checks, error handling
├── models/              Mongoose schemas (User, Job, Application)
├── routes/               Express routers
├── utils/                 generateToken helper
├── server.js
└── .env.example
```

## Roles

- **jobseeker** – browses jobs, applies, tracks own applications
- **employer** – posts jobs, manages own jobs and their applications
- **admin** – manages users and jobs platform-wide (admin accounts are not self-registerable)

## Authentication Flow

1. User registers as `jobseeker` or `employer` via `POST /api/auth/register`.
2. User logs in via `POST /api/auth/login`. The server verifies the password with bcrypt,
   signs a JWT (`{ id, role }`) and sets it as an httpOnly cookie named `token`.
3. Protected routes run through `authMiddleware`, which reads the cookie, verifies the JWT
   and attaches the user to `req.user`.
4. Role-specific routes are additionally wrapped with `roleMiddleware` (`authorize(...roles)`).
5. `POST /api/auth/logout` clears the cookie.

## API Endpoints

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
```

### User
```
GET    /api/users/profile
PUT    /api/users/profile
```

### Jobs
```
GET    /api/jobs                     (public, supports ?location= &employmentType= &keyword=)
GET    /api/jobs/my-jobs             (employer)
GET    /api/jobs/:id                 (public)
POST   /api/jobs                     (employer)
PUT    /api/jobs/:id                 (employer, own job only)
DELETE /api/jobs/:id                 (employer, own job only)
GET    /api/jobs/:id/applications    (employer, own job only)
```

### Applications
```
POST   /api/applications             (jobseeker)
GET    /api/applications/my          (jobseeker)
PATCH  /api/applications/:id/status  (employer, owner of the related job)
```

### Admin
```
GET    /api/admin/users              (?page= &limit= &role=)
GET    /api/admin/users/:id
PATCH  /api/admin/users/:id/status
DELETE /api/admin/users/:id

GET    /api/admin/jobs
GET    /api/admin/jobs/:id
DELETE /api/admin/jobs/:id
```

## Response Format

Success:
```json
{ "success": true, "message": "Job created successfully", "data": {} }
```

Error:
```json
{ "success": false, "message": "You are not authorized to perform this action" }
```

## Testing with Postman

Import the API into Postman and make sure **cookies are enabled** (Settings → General →
"Automatically follow redirects" and cookie jar on) so the httpOnly `token` cookie set on
login is sent back on subsequent requests.

Suggested request list:

1. **Register Job Seeker** – `POST /api/auth/register` with `role: "jobseeker"`
2. **Register Employer** – `POST /api/auth/register` with `role: "employer"`
3. **Login** – `POST /api/auth/login`
4. **Get Current User** – `GET /api/auth/me`
5. **Create Job** – `POST /api/jobs` (logged in as employer)
6. **Get All Jobs** – `GET /api/jobs`
7. **Apply for Job** – `POST /api/applications` (logged in as jobseeker)
8. **Get My Applications** – `GET /api/applications/my`
9. **Get Employer Applications** – `GET /api/jobs/:id/applications`
10. **Update Application Status** – `PATCH /api/applications/:id/status`
11. **Admin Get Users** – `GET /api/admin/users` (logged in as admin)
12. **Admin Delete Job** – `DELETE /api/admin/jobs/:id`
13. **Unauthorized access test** – call any protected route without logging in, expect 401
14. **Forbidden role test** – e.g. a jobseeker calling `POST /api/jobs`, expect 403
15. **Duplicate application test** – apply to the same job twice, expect a 400 error
16. **Logout** – `POST /api/auth/logout`, then retry `GET /api/auth/me` to confirm it fails

### Notes

- There is no self-registration route for admins. Create the first admin manually by
  registering a normal user and then updating their `role` field directly in MongoDB, or by
  seeding one during setup.
- All list responses that could grow large (admin users) support basic pagination via
  `?page=` and `?limit=`.
