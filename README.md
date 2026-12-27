# Game Sphere

**A social media platform built for gamers.**

Game Sphere brings players together in one place: find teammates, build squads, join communities, share moments and chat in real time. A separate admin panel keeps the platform safe.

## Features

**Players**
- Sign up and log in with email or username; reset a forgotten password by email
- Posts with images or polls, likes, comments and saved posts
- Image and video stories
- Follow players, with private accounts and follow requests
- Player and squad suggestions, squad posts and join requests
- Communities, events and a games directory
- Explore search and notifications
- Real-time direct and group chat
- Profile settings with a picture editor (move and zoom)
- Light and dark themes
- Delete your account, confirmed with your password

**Admins**
- Dashboard with platform counts and recent activity
- Search users; ban or unban them with a reason
- Review and delete posts
- Handle reports on posts and profiles
- View communities, games and events

## Tech stack

| Part | Technologies |
|---|---|
| Frontend | React 19, React Router, Tailwind CSS 4, Axios, Socket.IO client, Vite |
| Admin panel | React 18, Tailwind CSS 4, Axios, Vite |
| Backend | Node.js, Express 5, MongoDB, Mongoose, Socket.IO |
| Authentication | JWT in HTTP cookies, bcrypt |
| Files and email | Multer, Cloudinary, Nodemailer |

## How it works

```
Player app (React)  ──┐
                      ├── REST API ──  Express server  ──  MongoDB
Admin panel (React) ──┘                     │
Player app  ◄──── live messages (Socket.IO) ┘
```

## Security

- JWT authentication in HTTP-only cookies, with bcrypt password hashing
- Chat messages encrypted at rest with AES-256-GCM
- Role-based access for admin routes
- Rate limiting, security headers, CORS restrictions and upload validation
- Single-use, time-limited password reset links

## Project structure

```
game-sphere/
├── backend/     REST API and Socket.IO server
├── frontend/    Player web app
└── admin/       Admin panel
```

## Run locally

Requires Node.js and MongoDB.

1. Create `backend/.env`:

```dotenv
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
MESSAGE_KEY=base64_encoded_32_byte_key
CLIENT_URL=http://localhost:5173,http://localhost:5174
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=choose_a_password
SEED_USER_EMAIL=player@example.com
SEED_USER_PASSWORD=choose_a_password
```

Email (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`) and image storage (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) are optional for local use.

2. Start each part in its own terminal:

```bash
# Backend
cd backend && npm install
node src/scripts/seedGames.js
node src/scripts/seedDemo.js
npm run dev

# Player app
cd frontend && npm install && npm run dev

# Admin panel
cd admin && npm install && npm run dev -- --port 5174
