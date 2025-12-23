# MERN Application Deployment Guide

This guide explains how to deploy this application to a cloud environment (e.g., AWS EC2).

## High-Level Architecture
- **Frontend**: Static files served by Nginx or S3 + CloudFront.
- **Backend**: Node.js app running with PM2 on EC2 or inside a Docker container on ECS/EKS.
- **Database**: Amazon DocumentDB or a managed MongoDB instance.

## Step-by-Step Deployment (EC2 Example)

1.  **Provision EC2 Instance**:
    -   Launch an Ubuntu instance (t3.medium recommended for development).
    -   Configure Security Groups: Allow 80 (HTTP), 443 (HTTPS), and 22 (SSH).

2.  **Environment Setup**:
    -   Install Node.js, Nginx, and MongoDB (or connect to DocumentDB).
    -   Clone the repository to `/var/www/healthsync`.

3.  **Backend Deployment**:
    -   `cd backend && npm install`
    -   Setup `.env` file with production values.
    -   Start the app using PM2: `pm2 start server.js --name healthsync-api`.

4.  **Frontend Deployment**:
    -   `cd frontend && npm install && npm run build`.
    -   The build output will be in `frontend/dist`.
    -   Configure Nginx to serve the `dist` folder and proxy API requests.

5.  **SSL Configuration**:
    -   Use **Certbot** (Let's Encrypt) to obtain and configure SSL certificates for your domain.

6.  **CI/CD (Optional but Recommended)**:
    -   Setup GitHub Actions to automate the build and deploy process on every push to the `main` branch.
