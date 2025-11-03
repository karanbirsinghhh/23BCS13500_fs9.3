#!/bin/bash
# ---------- CONFIGURE THIS SECTION ----------
APP_ROLE="backend"    # change to "frontend" for frontend instance
BACKEND_PORT=3000
FRONTEND_PORT=80
FRONTEND_REPO="https://github.com/<your-username>/<your-frontend-repo>.git"
BACKEND_REPO="https://github.com/<your-username>/<your-backend-repo>.git"
BRANCH="main"
# -------------------------------------------

# Update and install Node.js + git
sudo yum update -y
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs git nginx

# ---------- BACKEND SETUP ----------
if [ "$APP_ROLE" == "backend" ]; then
  echo "🚀 Setting up backend server..."
  cd /home/ec2-user
  git clone -b $BRANCH $BACKEND_REPO backend-app
  cd backend-app

  # Install and start backend
  npm install
  npm run build || true
  nohup npm start -- --port $BACKEND_PORT > backend.log 2>&1 &
  echo "✅ Backend running on port $BACKEND_PORT"

# ---------- FRONTEND SETUP ----------
elif [ "$APP_ROLE" == "frontend" ]; then
  echo "🚀 Setting up frontend server..."
  cd /home/ec2-user
  git clone -b $BRANCH $FRONTEND_REPO frontend-app
  cd frontend-app

  # Install and build React app
  npm install
  npm run build

  # Serve React app via Nginx
  sudo rm -rf /usr/share/nginx/html/*
  sudo cp -r build/* /usr/share/nginx/html/
  sudo systemctl enable nginx
  sudo systemctl start nginx
  echo "✅ Frontend running on port $FRONTEND_PORT"

else
  echo "❌ Invalid APP_ROLE value. Use 'frontend' or 'backend'."
  exit 1
fi
