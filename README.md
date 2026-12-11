# Airbnb Clone – Full Stack MERN Project

A full-stack Airbnb-inspired property listing and booking platform built using the MERN stack. The application allows guests to explore properties, make bookings, and submit reviews, while hosts can manage their properties and booking requests.

## Project Overview

This project was developed as part of the SapphireIQ Student Internship Project.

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
- Host can add, edit, and delete properties

### Booking Management
- Book available properties
- Select check-in and check-out dates
- Manage guest bookings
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

Create a `.env` file inside the backend folder and configure the environment variables required by the backend application.

Example (use the exact variable names expected by your backend code):

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite development server will display its local URL in the terminal. Usually:

`http://localhost:5173`

Make sure the frontend API configuration points to your running backend server.

## Environment Variables

Do not commit your `.env` file or expose database credentials, JWT secrets, or API keys publicly.

Configure the required environment variables locally and on your deployment platform.

## Future Improvements

- Production deployment
- Payment gateway integration
- Email notifications
- Advanced property filtering
- Improved user experience and responsive design

## Author

**Vaishnavi Chavhan**

B.Tech – Electronics and Communication Engineering

GitHub: [vaishnavi081111-pixel](https://github.com/vaishnavi081111-pixel)

Project Repository: [Airbnb Clone](https://github.com/vaishnavi081111-pixel/airbnb-clone)

---

Developed as part of the SapphireIQ Student Internship Project.
