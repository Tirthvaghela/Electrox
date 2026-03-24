# Electrox - Secure Digital Voting Platform

A comprehensive, role-based online voting system for institutions and organizations.

## Tech Stack

- **Backend:** Python + Flask + MongoDB
- **Frontend:** React + Vite + Tailwind CSS

## Roles

- **Admin** - System oversight, manage organizations and users
- **Organizer** - Create and manage elections
- **Candidate** - View elections and results
- **Voter** - Cast votes securely

## Setup

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # fill in your values
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your values.
