# Hexoria Academy Deployment Guide

This guide explains how to push updates from your local Windows machine to the AWS EC2 Production Server (**98.93.135.113**).

## Prerequisites
- **AWS Key**: `D:\downloads\hexa.pem`
- **Server User**: `ec2-user`
- **Frontend Root**: `/usr/share/nginx/html`

---

## 1. Local Preparation (Windows)

### Step A: Update Environment Variables
Ensure `frontend/.env` points to the production API:
```env
VITE_API_BASE_URL=http://98.93.135.113/api
```

### Step B: Build the Project
Open your terminal in `Hexoria/frontend` and run:
```powershell
npm run build
```

### Step C: Upload to Server
Send the `dist` folder to the server's temporary upload directory:
```powershell
scp -i "D:\downloads\hexa.pem" -r dist/* ec2-user@98.93.135.113:/home/ec2-user/hexoria-frontend
```

---

## 2. Server Activation (Linux)

### Step A: SSH into Server
```powershell
ssh -i "D:\downloads\hexa.pem" ec2-user@98.93.135.113
```

### Step B: Deploy Files
Once inside the server, run these commands:
```bash
# 1. Clear old live files
sudo rm -rf /usr/share/nginx/html/*

# 2. Copy new files to live directory
sudo cp -r /home/ec2-user/hexoria-frontend/* /usr/share/nginx/html/

# 3. Fix permissions
sudo chmod -R 755 /usr/share/nginx/html

# 4. Restart Web Server
sudo systemctl restart nginx
```

---

## 3. Troubleshooting

### Blank Page
- **Cause**: Browser Cache or Permissions.
- **Fix**: Press **Ctrl + F5** in your browser. If that fails, re-run the `chmod` command in Step 2B.

### Login/Registration Fails
- **Cause 1: Wrong API URL**. Check if you missed Step 1A.
- **Cause 2: Backend is Down**. Log into the server and run:
  ```bash
  cd Cloude-project/backend
  pm2 status
  # If offline, run:
  pm2 restart all
  ```
- **Cause 3: CORS**. Check `/etc/nginx/conf.d/hexoria.conf` to ensure the `add_header` CORS rules are present in the `location /api` block.

---

*Guide generated on: 2026-05-08*
