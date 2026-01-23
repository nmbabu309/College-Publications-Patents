Complete Codebase Analysis
College Publications & Patents Management System
Last Updated: January 23, 2026
System Type: Faculty Publication & Patent Management System
Institution: NRI Institute of Technology

🎯 Executive Summary
This application is a comprehensive faculty research management platform designed to track, manage, and audit academic publications and patents. It features a modern React frontend with a robust Node.js/Express backend, MySQL database, and a custom OTP-based authentication system.

Key Capabilities
✅ Faculty publication and patent submission & tracking
✅ Email-based OTP authentication (no passwords)
✅ Role-based access control (Admin/User)
✅ Comprehensive audit logging for all actions
✅ Bulk import/export via Excel
✅ Custom date validation and formatting
✅ Responsive UI with animations (Framer Motion)
✅ Configurable domain restrictions for email login
📊 Technology Stack
Backend
Technology	Version	Purpose
Node.js	v18+	Runtime environment
Express.js	v5.2.1	Web framework
MySQL	v3.16.0	Database (mysql2 driver)
JWT	v9.0.3	Token-based authentication
Nodemailer	v7.0.11	Email OTP delivery
ExcelJS	v4.4.0	Excel generation/parsing
Helmet	v8.1.0	Security headers
Compression	v1.8.1	Response compression
Frontend
Technology	Version	Purpose
React	v19.2.0	UI framework
Vite	v7.2.4	Build tool & dev server
TailwindCSS	v4.1.18	Styling framework
Framer Motion	v12.23.26	Animations
Axios	v1.13.2	HTTP client
React Router	v7.10.1	Client-side routing
Lucide React	v0.561.0	Icon library
🗄️ Database Architecture
Database: patent_portal (MySQL)
Table 1: patents
Primary data table storing all publication/patent submissions.

CREATE TABLE patents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email TEXT,                      -- Faculty email (ownership)
    facultyName TEXT,                -- Faculty member's name
    designation TEXT,                -- Academic designation/title
    department TEXT,                 -- Department name
    coApplicants TEXT,               -- Co-authors/co-applicants
    patentId TEXT,                   -- Patent/Publication ID
    patentTitle TEXT,                -- Title of work
    approvalType TEXT,               -- Type of approval received
    dateOfApproval DATE,             -- Approval date (MySQL DATE format)
    documentLink TEXT,               -- DOI/Document URL
    authors TEXT                     -- All authors (added recently)
);
Key Points:

id
: Auto-incrementing primary key
patentId + email: Combined uniqueness validation (allows multiple faculty per patent)
dateOfApproval: Stored as MySQL DATE, formatted from frontend input
authors: New field for tracking all contributing authors
Table 2: admins
Stores administrative users with elevated privileges.

CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    EMAIL VARCHAR(255) UNIQUE NOT NULL,  -- Admin email
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
Default Admin: ammanfawaz272@gmail.com (seeded on startup)

Table 3: audit_logs
Comprehensive action tracking for security and accountability.

CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_email TEXT,                     -- Who performed the action
    action TEXT,                         -- Action type (CREATE, UPDATE, DELETE, LOGIN)
    details TEXT,                        -- Human-readable description
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
Logged Actions: LOGIN, CREATE, UPDATE, DELETE, DELETE_ALL

🔐 Authentication & Security
Authentication Flow
Database
Email
Backend
Frontend
User
Database
Email
Backend
Frontend
User
Enter email address
POST /login/otpSend {email}
Generate 6-digit OTP
Store OTP in memory (5min expiry)
Send OTP via Nodemailer
Success response
Enter OTP
POST /login/otpVerify {email, otp}
Validate OTP & expiry
Generate JWT token (30-day expiry)
Log LOGIN action to audit_logs
Return JWT token
Store token in localStorage
Decode JWT to get user email
POST /form/isAdmin (with token)
Return {isAdmin: true/false}
Update AuthContext state
Security Features
JWT-based Sessions

Token expiry: 30 days
Payload: { userEmail: string }
Stored in localStorage
Auto-attached via Axios interceptor
CORS Protection (
index.js
)

Allows: localhost, 127.0.0.1, private IP ranges, configured FRONTEND_URL
Credentials: enabled
Rejects all other origins
Security Headers (Helmet middleware)

X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Strict-Transport-Security (HSTS)
Domain Lock (Frontend)

Environment variable: VITE_ALLOWED_EMAIL_DOMAINS
Format: Comma-separated domains (e.g., nriit.edu.in,admin.com)
Empty value = all domains allowed
Validation: Custom error message for invalid domains
Token Verification Middleware (
middleware/verifyToken.js
)

Validates JWT signature
Extracts user email from token
Attaches to req.user.userEmail
🛣️ API Routes & Endpoints
Authentication Routes (/login)
Method	Endpoint	Auth	Description
POST	/login/otpSend	❌	Generate and send OTP to email
POST	/login/otpVerify	❌	Verify OTP and issue JWT token
OTP Details:

6-digit random number
5-minute expiry
In-memory storage (otpStore object)
Beautiful HTML email template with NRI Institute branding
Form/Publication Routes (/form)
Method	Endpoint	Auth	Description
POST	/form/isAdmin	✅	Check if user is admin
POST	/form/formEntry	✅	Create new publication entry
PUT	/form/formEntryUpdate	✅	Update existing entry (owner/admin only)
DELETE	/form/deleteEntry/:id	✅	Delete entry (owner/admin only)
GET	/form/formGet	✅	Retrieve all publications
GET	/form/downloadExcel	✅	Export all data as Excel file
POST	/form/bulkUpload	✅	Import publications from Excel (admin only)
GET	/form/downloadTemplate	✅	Download Excel template
Key Logic:

Duplicate Prevention: Checks for existing patentId + email combination
Authorization: Users can only edit/delete their own entries; admins can modify all
Date Formatting: 
formatDateForMySQL()
 helper converts various date formats to YYYY-MM-DD
Audit Logging: All CUD operations logged to audit_logs
Admin Routes (/admin)
Method	Endpoint	Auth	Admin Required	Description
GET	/admin/allAdmins	✅	✅	List all administrators
POST	/admin/addAdmin	✅	✅	Add new administrator
POST	/admin/deleteAdmin	✅	✅	Remove admin (cannot self-delete)
GET	/admin/logs	✅	✅	Paginated audit logs
POST	/admin/deleteAll	✅	✅	DANGER: Delete all publications
Pagination (/admin/logs):

Query params: ?page=1&limit=10
Returns: { logs: [], total: number, page: number, totalPages: number }
🎨 Frontend Architecture
Project Structure
frontend/src/
├── api/
│   └── axios.js                 # Configured Axios instance with token interceptor
├── components/
│   ├── auth/
│   │   └── LoginModal.jsx       # Two-step OTP login modal
│   ├── common/
│   │   ├── Header.jsx           # App header with auth buttons
│   │   ├── Footer.jsx           # App footer
│   │   ├── CustomDatePicker.jsx # Calendar date input component
│   │   ├── LoadingSpinner.jsx   # Loading indicator
│   │   ├── LoadingSkeleton.jsx  # Skeleton loader for tables
│   │   └── DeveloperModal.jsx   # Developer credits modal
│   ├── data/
│   │   ├── AdminPage.jsx        # Admin dashboard (logs, user mgmt)
│   │   └── PublicationsTable.jsx # Data table with search/filter
│   └── forms/
│       ├── UploadForm.jsx       # Main publication submission form
│       ├── EditPublicationModal.jsx # Edit wrapper modal
│       └── BulkImport.jsx       # Excel bulk upload component
├── context/
│   └── AuthContext.jsx          # Global auth state provider
├── hooks/
│   └── useInView.js             # Intersection observer hook for animations
├── pages/
│   ├── Home.jsx                 # Landing page
│   └── Upload.jsx               # Upload page (protected route)
├── config/
│   └── dropdownOptions.js       # Centralized dropdown options
├── App.jsx                      # Router & protected route setup
├── index.css                    # Global styles (TailwindCSS)
└── main.jsx                     # React root entry point
Routing Architecture
Routes (
App.jsx
):

/                  → Home.jsx (public)
/upload            → Upload.jsx (protected)
/admin-dashboard   → AdminPage.jsx (protected, admin only - UI check)
Protected Route Wrapper:

Checks isAuthenticated from AuthContext
Redirects to / if not logged in
Shows loading state during auth initialization
State Management
AuthContext (
context/AuthContext.jsx
)
Global State:

{
  user: { userEmail: string } | null,
  isAuthenticated: boolean,
  isAdmin: boolean,
  loading: boolean,
  login: (token: string) => void,
  logout: () => void
}
Initialization Flow:

Check localStorage for token on mount
Decode JWT to extract userEmail
Call /form/isAdmin to check admin status
Update global state
Key Components
1. LoginModal (
components/auth/LoginModal.jsx
)
Features:

Two-step process: Email → OTP
Domain validation (respects VITE_ALLOWED_EMAIL_DOMAINS)
Email normalization (lowercase)
Animated transitions (Framer Motion)
Error handling with user-friendly messages
Auto-close on successful login
2. UploadForm (
components/forms/UploadForm.jsx
)
Features:

Dynamic field visibility based on publication type
Custom date picker with validation
Dropdown options from centralized config
Real-time validation & error messages
Dual mode: Create vs. Edit
Success/error notifications
Pre-fills user email from auth context
Form Fields:

Email, Faculty Name, Designation, Department
Co-Applicants, Patent ID, Title
Approval Type, Date of Approval, Document Link (DOI), Authors
3. PublicationsTable (
components/data/PublicationsTable.jsx
)
Features:

Live search across all fields
Column-specific filters
Edit/Delete actions (conditional on ownership/admin)
Excel export functionality
Loading skeletons
Responsive design
Animated row rendering (stagger effect)
4. AdminPage (
components/data/AdminPage.jsx
)
Features:

Admin verification on load
Admin user management (add/remove)
Paginated audit log viewer
Publication table with full CRUD
Bulk import Excel functionality
Danger Zone: Delete all data (double confirmation)
Tab-based navigation
5. BulkImport (
components/forms/BulkImport.jsx
)
Features:

Drag-and-drop Excel upload
Template download
Client-side Excel parsing (xlsx library)
Batch submission to backend
Detailed error reporting
Duplicate detection
Styling Approach
TailwindCSS v4 with custom configuration:

Color Palette: Blue-based theme (slate, blue, indigo)
Gradients: bg-gradient-to-br from-blue-50 to-indigo-50
Animations: Custom fadeIn, slideIn, scaleIn keyframes
Responsive: Mobile-first breakpoints
Dark Mode: Not implemented (future consideration)
Framer Motion Patterns:

// Common animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};
🔄 Data Flow Examples
Creating a New Publication
Database
Backend
API
UploadForm
User
Database
Backend
API
UploadForm
User
alt
[Duplicate Found]
[No Duplicate]
Fill form & click Submit
Validate required fields
Format date (DD/MM/YYYY → YYYY-MM-DD)
POST /form/formEntry + JWT token
Request with Authorization header
Verify JWT token
Check duplicate (patentId + email)
Error: Publication exists
Show error message
INSERT INTO patents
INSERT INTO audit_logs (CREATE action)
Success response
Show success message
Clear form
Bulk Import Workflow
No
Yes
Yes
No
Admin uploads Excel file
File parsed client-sidexlsx library
Valid format?
Show error details
Extract rows as JSON
Send array toPOST /form/bulkUpload
Backend validates each row
Duplicates?
Skip duplicatesLog to audit
Insert valid rows
Return summary:success/failed counts
Display results to admin
🚀 Deployment Architecture
Environment Variables
Backend (
.env
):

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=patent_portal
# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
# Email (Nodemailer)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=app-specific-password
# Server
PORT=3000
FRONTEND_URL=http://localhost:5173  # For CORS in production
# Optional: Domain restriction (backend - currently unused)
# ALLOWED_EMAIL_DOMAIN=nriit.edu.in
Frontend (
.env
):

# API Base URL (production)
VITE_API_URL=http://localhost:3000
# Domain Lock (comma-separated, empty = all allowed)
VITE_ALLOWED_EMAIL_DOMAINS=  # Example: nriit.edu.in,admin.com
Production Deployment
Backend
# 1. Install dependencies
cd backend
npm install
# 2. Configure environment
cp .env.example .env
# Edit .env with production values
# 3. Start with PM2 (process manager)
pm2 start index.js --name patent-api
pm2 save
pm2 startup
Frontend
# 1. Install dependencies
cd frontend
npm install
# 2. Configure environment
cp .env.example .env
# Set VITE_API_URL to production backend URL
# 3. Build for production
npm run build
# 4. Output: frontend/dist/
# Serve with Nginx, Apache, or any static file server
Database Setup
-- Create database (auto-created by app if MySQL user has privileges)
-- Otherwise, create manually:
CREATE DATABASE patent_portal;
-- Tables are auto-created on first backend startup
-- via db.js initialization
🔧 Key Features & Workflows
1. Duplicate Prevention System
Logic (
formHandling.js
):

// Check if patentId + email combination exists
const [existing] = await db.query(
  "SELECT id FROM patents WHERE patentId = ? AND email = ?",
  [patentId, email]
);
if (existing.length > 0) {
  return res.status(400).json({ 
    message: "You have already submitted this patent" 
  });
}
Why: Allows multiple faculty members to submit the same patent (different emails), but prevents duplicate submissions by the same person.

2. Date Formatting System
Helper Function (
formHandling.js
):

function formatDateForMySQL(dateString) {
  // Accepts: DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD, ISO formats
  // Returns: YYYY-MM-DD (MySQL DATE format)
  // Throws: Error if invalid date
}
Frontend: CustomDatePicker component outputs DD/MM/YYYY
Backend: Converts to MySQL-compatible YYYY-MM-DD before insertion

3. Authorization Matrix
Action	User (Owner)	User (Non-Owner)	Admin
View Publications	✅	✅	✅
Create Entry	✅	✅	✅
Edit Own Entry	✅	❌	✅
Edit Others' Entry	❌	❌	✅
Delete Own Entry	✅	❌	✅
Delete Others' Entry	❌	❌	✅
Bulk Import	❌	❌	✅
View Audit Logs	❌	❌	✅
Manage Admins	❌	❌	✅
Delete All Data	❌	❌	✅
4. Excel Template System
Template Structure:

| Email | Faculty Name | Designation | Department | Co-Applicants | 
| Patent ID | Patent Title | Approval Type | Date of Approval | Document Link | Authors |
Features:

Auto-generated template with proper headers
Supports bulk data entry
Client-side parsing (frontend) + server validation (backend)
Graceful error handling for malformed rows
5. Audit Trail
Tracked Events:

LOGIN: User authentication
CREATE: New publication added
UPDATE: Publication modified
DELETE: Publication removed
DELETE_ALL: All data wiped (admin)
Log Entry Example:

{
  "id": 42,
  "user_email": "faculty@nriit.edu.in",
  "action": "UPDATE",
  "details": "Updated publication: Enhanced AI Model",
  "timestamp": "2026-01-23 19:30:00"
}
📈 Performance Optimizations
Database:

Connection pooling (50 connections)
Indexed columns: email, patentId (recommended for production)
Backend:

Response compression (gzip)
Helmet security headers (minimal overhead)
JWT stateless sessions (no database lookups)
Frontend:

Vite build optimization (tree-shaking, code splitting)
Lazy loading for modals
Intersection Observer for scroll animations (useInView hook)
Debounced search inputs (PublicationsTable)
Network:

Axios token interceptor (no duplicate token logic)
CORS pre-flight optimization
🐛 Known Issues & TODOs
Pre-Production Cleanup
// TODO PRODUCTION: Remove OTP logging
console.log("OTP sent to", email, "- OTP:", otp);
// TODO DEPLOYMENT: Remove debug logs
console.log(`[DEBUG] /isAdmin check for: '${email}'`);
Potential Enhancements
Pagination for publications table (currently loads all data)
Image Uploads for publication thumbnails
Email Notifications for admin actions
Advanced Filtering (date ranges, multi-select)
Dark Mode support
Mobile App (React Native with same backend)
Export to PDF (publication reports)
Real-time Updates (WebSockets for live data)
Security Considerations
Rate Limiting: Add rate limiting for OTP requests (10/hour per email)
Input Sanitization: Enhanced XSS protection for text fields
SQL Injection: Currently using parameterized queries (✅ safe)
CSRF Protection: Consider adding CSRF tokens for state-changing operations
JWT Refresh Tokens: Implement refresh token rotation for better security
🔍 Code Quality Notes
Strengths
✅ Separation of Concerns: Clear backend/frontend separation
✅ Consistent Error Handling: Try-catch blocks with meaningful messages
✅ Security-First: JWT, CORS, Helmet, parameterized queries
✅ Audit Logging: Comprehensive action tracking
✅ Code Reusability: Shared utilities (
isAdmin()
, 
formatDateForMySQL()
)
✅ Modern Stack: Latest React, Vite, TailwindCSS

Areas for Improvement
⚠️ Magic Numbers: Some hardcoded values (OTP expiry, connection limit)
⚠️ Error Messages: Some generic messages could be more specific
⚠️ Test Coverage: No automated tests present
⚠️ TypeScript: Consider migration for type safety
⚠️ API Documentation: Missing Swagger/OpenAPI spec

📝 Architecture Patterns Used
Backend Patterns
Repository Pattern: Database abstraction via 
db.js
Middleware Pattern: Token verification, CORS, compression
Controller Pattern: Route handlers in /routers directory
Factory Pattern: Axios instance creation, database connection pooling
Frontend Patterns
Context API: Global authentication state (AuthContext)
Higher-Order Component: 
ProtectedRoute
 wrapper
Custom Hooks: useInView for animations
Compound Components: Modal structures (LoginModal, EditPublicationModal)
Controlled Components: Form inputs with state management
🎓 Learning Resources for Codebase
To Understand Authentication
Review: 
backend/login.js
 - OTP generation
Review: 
frontend/src/context/AuthContext.jsx
 - JWT decoding
Review: 
backend/middleware/verifyToken.js
 - Token validation
To Understand Data Flow
Follow: User submits form → 
UploadForm.jsx
Track: API call → 
api/axios.js
Trace: Backend route → 
routers/formHandling.js
Examine: Database operation → 
db.js
To Understand UI Components
Start: 
App.jsx
 - Routing setup
Explore: 
pages/Home.jsx
 - Landing page structure
Deep-dive: 
components/
 directory organization
🚦 Quick Start Guide
For Development
# Terminal 1: Backend
cd backend
npm install
cp .env.example .env  # Edit with your MySQL credentials
npm run dev           # Starts on http://localhost:3000
# Terminal 2: Frontend
cd frontend
npm install
cp .env.example .env  # Edit VITE_API_URL if needed
npm run dev           # Starts on http://localhost:5173
For Testing
Login: Use any email → Check terminal for OTP
Submit: Fill UploadForm → Submit publication
Admin: Login with ammanfawaz272@gmail.com → Access Admin Dashboard
Bulk: Download template → Fill Excel → Upload via Admin page
📧 Support & Maintenance
Hardcoded Admin: ammanfawaz272@gmail.com
Institution: NRI Institute of Technology
Database: MySQL (local or cloud-hosted)
Hosting: Backend (Node.js), Frontend (Static files)

Common Maintenance Tasks
Adding Admins: Login as admin → Admin Dashboard → Add Admin section
Viewing Logs: Admin Dashboard → Audit Logs tab → Paginated view
Bulk Updates: Export to Excel → Modify → Bulk import (admin only)
Backup: Regular MySQL dumps of patent_portal database
📌 Summary Diagram
⚠️ Failed to render Mermaid diagram: Lexical error on line 11. Unrecognized text.
... G[/login routes] --> H[OTP Generati
-----------------------^
graph TB
    subgraph "Frontend (React + Vite)"
        A[Home Page] --> B[Login Modal]
        B --> C[Upload Page]
        C --> D[Publications Table]
        B --> E[Admin Dashboard]
        E --> F[Audit Logs]
    end
    
    subgraph "Backend (Express + Node.js)"
        G[/login routes] --> H[OTP Generation]
        I[/form routes] --> J[CRUD Operations]
        K[/admin routes] --> L[Admin Actions]
        M[verifyToken middleware] --> I
        M --> K
    end
    
    subgraph "Database (MySQL)"
        N[(patents)]
        O[(admins)]
        P[(audit_logs)]
    end
    
    B -->|POST /otpSend| G
    B -->|POST /otpVerify| G
    D -->|GET /formGet| I
    C -->|POST /formEntry| I
    E -->|GET /logs| K
    
    J --> N
    L --> O
    J --> P
    L --> P
    H --> P
🎉 Conclusion
This is a production-ready faculty research management system with:

✅ Robust authentication (OTP + JWT)
✅ Role-based access control
✅ Comprehensive audit logging
✅ Modern, responsive UI
✅ Secure backend with MySQL
✅ Excel import/export capabilities
✅ Scalable architecture
The codebase follows best practices for separation of concerns, security, and maintainability. It's ready for deployment with minor production cleanup (remove debug logs, add rate limiting).

For questions or modifications, refer to the specific file links throughout this document or consult the conversation history for implementation details.