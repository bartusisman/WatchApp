# Genesis Watch Website Project

A full-stack web application for selling and buying watches.

## 🚀 Tech Stack

### To Clone the repository
git clone https://github.com/CS308-GENESIS/WatchApp

### Frontend
- React 18
- Create React App
- CSS3
- Modern JavaScript (ES6+)

### Frontend Setup

Install dependencies:
npm install

Run the app:
npm start

### Backend
- FastAPI (Python web framework)
- SQLAlchemy (ORM)
- JWT Authentication
- Google OAuth2
- PostgreSQL

### Backend Setup

Install dependencies:
pip install -r requirements.txt

Set up environment variables:
cp .env.example .env

Run the server:
uvicorn app.main:app --reload

Run the server with Docker:
docker-compose up --build

down the server:
docker-compose down

## 📚 API Endpoints

- `POST /register` - Register new user
- `POST /login` - User login
- `GET /auth/google` - Initialize Google OAuth
- `GET /auth/google/callback` - Google OAuth callback

 
deneme
