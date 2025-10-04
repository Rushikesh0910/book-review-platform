# 📚 Book Review Platform - MERN Stack Assignment

A full-stack book review application where users can sign up, log in, add books, write reviews, and rate books with 1–5 stars.

## ✅ Features Implemented

- **User Authentication**: Secure JWT-based login/signup
- **Book Management**: Add, edit, delete books (only owners can edit/delete)
- **Review System**: Write text reviews with 1–5 star ratings
- **Average Rating**: Automatically calculated per book
- **Search & Sort**: Find books by title/author, sort by year or rating
- **Pagination**: 5 books per page
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Dark/Light Mode**: Toggle between themes with persistent preference
- **My Books Page**: View only books you added
- **Rating Distribution Chart**: Visual bar chart showing review distribution

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16+)
- npm

### Backend Setup
```bash
cd backend
npm install
npx nodemon server.js
Server runs on http://localhost:5000 

### Frontend Setup 
```bash
cd frontend
npm install
npm start
App runs on http://localhost:3000 

### API Documentation

Authentication

ENDPOINT                           METHOD                      DESCRIPTION

/api/auth/signup                    POST                       Create new account

/api/auth/login                     POST                       Login with email/password


Request Body (both):

json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "mypassword123"
}

### Books

ENDPOINT                           METHOD                      DESCRIPTION

/api/books                          GET                        Get all books (with pagination)

/api/books                          POST                       Add new book

/api/books/:id                      GET                        Get single book with reviews

/api/books/:id                      PUT                        Update book (owner only)

/api/books/:id                      DELETE                     Delete book (owner only)


### Reviews

ENDPOINT                           METHOD                      DESCRIPTION

/api/reviews                       POST                        Add review to book


Add Review Request Body:

json
{
  "bookId": "65f3a1b2c3d4e5f6a7b8c9d0",
  "rating": 5,
  "reviewText": "Amazing book!"
}


###  Project Structure

book-review-platform/
├── backend/          # Node.js + Express + MongoDB
└── frontend/         # React application
