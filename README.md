# Genesis Watch Website Project

A full-stack web application for selling and buying watches.

## 🚀 Tech Stack

### Backend
- FastAPI (Python web framework)
- SQLAlchemy (ORM)
- JWT Authentication
- Google OAuth2
- PostgreSQL

### Frontend
- React 18
- Create React App
- CSS3
- Modern JavaScript (ES6+)

### Backend Setup

1. Clone the repository:
bash
git clone https://github.com/orkunkinay/WatchApp
cd WatchApp/backend

2. Install dependencies:
pip install -r requirements.txt

3. Set up environment variables:
cp .env.example .env

4. Run the server:
uvicorn app.main:app --reload

## 📚 API Endpoints

- `POST /register` - Register new user
- `POST /login` - User login
- `GET /auth/google` - Initialize Google OAuth
- `GET /auth/google/callback` - Google OAuth callback

### Frontend Setup

1. Clone the repository:
git clone https://github.com/orkunkinay/WatchApp
cd WatchApp/frontend

2. Install dependencies:
npm install

3. Run the app:
npm start
 

