# CarPool - Ride Sharing App

A simple carpooling application for connecting drivers and passengers.

## Features

- **User Authentication**: Register and login functionality
- **Create Rides**: Drivers can offer rides with details like route, date, time, seats, and price
- **Search Rides**: Passengers can search for available rides by location and date
- **Book Rides**: Passengers can book seats on available rides
- **My Rides**: View rides you're offering and rides you've booked

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js with Express
- **Storage**: In-memory storage (localStorage for user sessions)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open your browser and navigate to:
```
http://localhost:3000
```

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Offer a Ride**: Click "Offer a Ride" and fill in the details
3. **Find a Ride**: Search for rides by entering your route and date
4. **Book a Ride**: Select a ride and book the number of seats you need
5. **View My Rides**: Check your offered rides and bookings

## Project Structure

```
carpooling-app/
├── public/
│   ├── index.html          # Login/Register page
│   ├── home.html           # Dashboard
│   ├── create-ride.html    # Create ride form
│   ├── search.html         # Search rides
│   ├── my-rides.html       # User's rides and bookings
│   ├── styles.css          # Styling
│   ├── app.js              # Common utilities
│   ├── auth.js             # Authentication logic
│   ├── create-ride.js      # Create ride functionality
│   ├── search.js           # Search and booking
│   └── my-rides.js         # My rides display
├── server.js               # Express server
└── package.json

```

## API Endpoints

### User Routes
- `POST /api/register` - Register a new user
- `POST /api/login` - Login user

### Ride Routes
- `POST /api/rides` - Create a new ride
- `GET /api/rides` - Get all rides (with optional filters)
- `GET /api/rides/user/:userId` - Get rides by user

### Booking Routes
- `POST /api/bookings` - Book a ride
- `GET /api/bookings/user/:userId` - Get user's bookings

## Future Enhancements

- Replace in-memory storage with a real database (MongoDB/PostgreSQL)
- Add user profiles with ratings and reviews
- Implement real-time notifications
- Add payment integration
- GPS-based route tracking
- Chat between drivers and passengers

## Note

This is a capstone project demonstrating basic carpooling functionality. The app uses in-memory storage, so data will be lost when the server restarts. For production use, integrate a proper database.
