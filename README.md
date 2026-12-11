# Airbnb Clone – Full Stack MERN Project

A full-stack Airbnb-inspired property listing and booking platform built using the MERN stack. Guests can explore properties, search for stays, make bookings, and submit reviews, while hosts can manage their properties and bookings.

## Live Demo

- **Frontend:** https://airbnb-clone-frontend-ocqe.onrender.com
- **Backend API:** https://airbnb-clone-o84s.onrender.com
- **GitHub Repository:** https://github.com/vaishnavi081111-pixel/airbnb-clone

## Project Overview

Developed as part of the SapphireIQ Student Internship Project.

The application provides a property rental experience with separate functionality for guests and hosts, including property management, booking workflows, location maps, and guest reviews.

## Tech Stack

### Frontend
- React.js
- JavaScript
- React Router DOM
- Axios
- CSS
- Leaflet and React Leaflet

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)

### APIs and Services
- OpenStreetMap
- Nominatim Geocoding API
- Render (Deployment)

## Features

### Authentication and User Management
- User registration and login
- JWT-based authentication
- Guest and Host roles
- Protected routes
- User profile dropdown
- Logout functionality

### Property Listings
- Browse available properties
- View property details
- Search properties by location
- Filter properties by category
- Hosts can add, edit, and delete properties

### Booking Management
- Book available properties
- Select check-in and check-out dates
- View guest bookings
- View booking details
- Cancel bookings
- Host booking management

### Maps Integration
- Interactive property maps
- Property location markers
- OpenStreetMap integration
- Location geocoding using Nominatim

### Reviews and Ratings
- Submit ratings and written reviews after eligible completed stays
- Display guest reviews on property detail pages
- One review per eligible booking
- Average property rating

### Host Dashboard
- Manage listed properties
- View property bookings
- Manage hosting activities

## Project Structure

```text
airbnb-clone/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── config/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/vaishnavi081111-pixel/airbnb-clone.git

cd airbnb-clone
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

Backend local URL:

`http://localhost:5000`

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The Vite development server will display its local URL in the terminal, usually:

`http://localhost:5173`

## Deployment

The application is deployed using Render.

- Frontend is deployed as a Render Static Site.
- Backend is deployed as a Render Web Service.
- MongoDB Atlas is used for database hosting.

Production frontend API configuration:

```env
VITE_API_URL=https://airbnb-clone-o84s.onrender.com/api
```

Configure the required environment variables in the deployment platform.

## Environment Variables and Security

- Never commit `.env` files to GitHub.
- Do not expose MongoDB credentials or JWT secrets.
- Configure environment variables separately for local development and production.
- Keep database credentials secure.

## Future Improvements

- Payment gateway integration
- Email notifications
- Advanced property filtering
- Enhanced user experience and responsive design

## Author

**Vaishnavi Chavhan**

B.Tech – Electronics and Communication Engineering

GitHub: https://github.com/vaishnavi081111-pixel

Project Repository: https://github.com/vaishnavi081111-pixel/airbnb-clone

---

Developed as part of the SapphireIQ Student Internship Project.