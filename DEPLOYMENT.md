# Deployment Guide

This project is **deployment-ready** for a self-managed server (VPS like DigitalOcean, Linode, AWS EC2, or a local server).

## 📊 Capacity Analysis

How many users can this manage?

*   **Concurrent Users (Active Load)**: **500 - 1,000+ simultaneous users**.
    *   *The Math*:
        *   The database pool (`db.js`) allows **100 parallel connections**.
        *   An average request (e.g., viewing a page) takes ~100ms (0.1 seconds).
        *   This means 1 database connection can handle ~10 requests per second.
        *   **Total Capacity** = 100 connections × 10 requests = **1,000 requests per second**.
        *   Since real users click, then read (think time ~5-10s), the system can easily support 1,000+ users browsing at once.
*   **Write-Heavy Operations (Submission)**: **50 - 100 simultaneous users**.
    *   Submitting a form is slower (validations, emails, writes).
    *   If 100 users click "Submit" at the *exact same microsecond*, the 101st user will queue.
*   **Bottlenecks**:
    *   **Excel Download**: The `downloadExcel` feature loads *all* data into memory. If you have 50,000+ patents, this might crash the server if you don't have enough RAM (4GB+ recommended).
    *   **Heavy Traffic**: If 500 people try to login *at the exact same second*, some requests might timeout.

## 🚀 Deployment Checklist

### 1. Server Prerequisites
-   **OS**: Ubuntu 20.04/22.04 LTS (Recommended) or Windows Server.
-   **Software**:
    -   Node.js (v18+)
    -   MySQL Server (v8.0+)
    -   Nginx (Web Server / Reverse Proxy)
    -   PM2 (Process Manager to keep backend running)

### 2. Database Setup
```sql
CREATE DATABASE patent_portal;
CREATE USER 'portal_user'@'localhost' IDENTIFIED BY 'StrongPassword123!';
GRANT ALL PRIVILEGES ON patent_portal.* TO 'portal_user'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Backend Setup
1.  Navigate to `backend/`.
2.  Install dependencies: `npm install --omit=dev`.
3.  **Environment Variables**:
    *   Copy `.env.example` to `.env`.
    *   Update `DB_USER`, `DB_PASSWORD`, and most importantly `JWT_SECRET` (Use a long random string).
    *   Set `FRONTEND_URL` to your domain (e.g., `https://patents.college.edu`).
4.  Start with PM2 (Auto-restart on crash/reboot):
    ```bash
    npm install -g pm2
    pm2 start index.js --name "patent-backend"
    pm2 save
    pm2 startup
    ```

### 4. Frontend Setup
1.  Navigate to `frontend/`.
2.  Update `frontend/.env`:
    ```
    VITE_API_URL=https://patents.college.edu/api
    ```
3.  Build for production:
    ```bash
    npm install
    npm run build
    ```
4.  This creates a `dist` folder. These are static files to be served by Nginx.

### 5. Nginx Configuration (Reverse Proxy)
Using Nginx acts as a security shield and handles SSL.

```nginx
server {
    listen 80;
    server_name patents.college.edu;

    # Serve Frontend (Static Files)
    location / {
        root /path/to/project/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Proxy Backend API
    location /login {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }
    location /form {
        proxy_pass http://localhost:3000;
    }
    location /admin {
        proxy_pass http://localhost:3000;
    }
}
```

## 🛡️ Security Recommendations for Self-Hosting
1.  **SSL/HTTPS**: Mandatory. Use **Certbot (Let's Encrypt)** just run: `sudo certbot --nginx`.
2.  **Firewall**: Close all ports except 80 (HTTP), 443 (HTTPS), and 22 (SSH).
    *   `sudo ufw allow 'Nginx Full'`
    *   `sudo ufw allow OpenSSH`
    *   `sudo ufw enable`
3.  **Backups**: Set up a cron job to dump the MySQL database daily.
    *   `mysqldump -u root -p patent_portal > backup_$(date +%F).sql`
