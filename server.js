const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = 3000;

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Data file paths
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILES = {
    users: path.join(DATA_DIR, 'users.json'),
    rides: path.join(DATA_DIR, 'rides.json'),
    bookings: path.join(DATA_DIR, 'bookings.json'),
    reviews: path.join(DATA_DIR, 'reviews.json'),
    notifications: path.join(DATA_DIR, 'notifications.json'),
    messages: path.join(DATA_DIR, 'messages.json'),
    reports: path.join(DATA_DIR, 'reports.json')
};

// Create data directory if it doesn't exist
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}

// Load data from files
function loadData() {
    try {
        users = fs.existsSync(DATA_FILES.users) ? JSON.parse(fs.readFileSync(DATA_FILES.users, 'utf8')) : [];
        rides = fs.existsSync(DATA_FILES.rides) ? JSON.parse(fs.readFileSync(DATA_FILES.rides, 'utf8')) : [];
        bookings = fs.existsSync(DATA_FILES.bookings) ? JSON.parse(fs.readFileSync(DATA_FILES.bookings, 'utf8')) : [];
        reviews = fs.existsSync(DATA_FILES.reviews) ? JSON.parse(fs.readFileSync(DATA_FILES.reviews, 'utf8')) : [];
        notifications = fs.existsSync(DATA_FILES.notifications) ? JSON.parse(fs.readFileSync(DATA_FILES.notifications, 'utf8')) : [];
        messages = fs.existsSync(DATA_FILES.messages) ? JSON.parse(fs.readFileSync(DATA_FILES.messages, 'utf8')) : [];
        reports = fs.existsSync(DATA_FILES.reports) ? JSON.parse(fs.readFileSync(DATA_FILES.reports, 'utf8')) : [];
        console.log('Data loaded successfully');
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Save data to files
function saveData(dataType) {
    try {
        const dataMap = { users, rides, bookings, reviews, notifications, messages, reports };
        fs.writeFileSync(DATA_FILES[dataType], JSON.stringify(dataMap[dataType], null, 2));
    } catch (error) {
        console.error(`Error saving ${dataType}:`, error);
    }
}

// In-memory storage (persisted to files)
let users = [];
let rides = [];
let bookings = [];
let reviews = [];
let notifications = [];
let messages = [];
let reports = [];

// Load existing data on startup
loadData();

// Badge definitions
const BADGES = [
    { id: 'first_ride', name: 'First Ride', icon: '🚗', description: 'Complete your first ride', requirement: 1 },
    { id: 'starter', name: 'Starter', icon: '🌟', description: 'Offer 5 rides', requirement: 5 },
    { id: 'regular', name: 'Regular', icon: '🎯', description: 'Offer 10 rides', requirement: 10 },
    { id: 'committed', name: 'Committed', icon: '🔥', description: 'Offer 25 rides', requirement: 25 },
    { id: 'expert', name: 'Expert', icon: '🏆', description: 'Offer 50 rides', requirement: 50 },
    { id: 'legend', name: 'Legend', icon: '👑', description: 'Offer 100 rides', requirement: 100 },
    { id: 'master', name: 'Master', icon: '💎', description: 'Offer 200 rides', requirement: 200 },
    { id: 'five_star', name: '5-Star Driver', icon: '⭐', description: 'Maintain 5.0 rating with 10+ reviews', requirement: 'special' },
    { id: 'eco_warrior', name: 'Eco Warrior', icon: '🌱', description: 'Save 100kg CO2', requirement: 'special' },
    { id: 'green_champion', name: 'Green Champion', icon: '🌍', description: 'Save 500kg CO2', requirement: 'special' }
];

// Check and award badges
function checkAndAwardBadges(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    const newBadges = [];
    
    // Check ride count badges
    BADGES.forEach(badge => {
        if (typeof badge.requirement === 'number') {
            if (user.ridesOffered >= badge.requirement && !user.badges.includes(badge.id)) {
                user.badges.push(badge.id);
                newBadges.push(badge);
            }
        }
    });
    
    // Check 5-star badge
    if (user.rating >= 5.0 && user.reviewCount >= 10 && !user.badges.includes('five_star')) {
        user.badges.push('five_star');
        newBadges.push(BADGES.find(b => b.id === 'five_star'));
    }
    
    // Check eco badges
    if (user.greenScore >= 100 && !user.badges.includes('eco_warrior')) {
        user.badges.push('eco_warrior');
        newBadges.push(BADGES.find(b => b.id === 'eco_warrior'));
    }
    if (user.greenScore >= 500 && !user.badges.includes('green_champion')) {
        user.badges.push('green_champion');
        newBadges.push(BADGES.find(b => b.id === 'green_champion'));
    }
    
    // Notify user of new badges
    newBadges.forEach(badge => {
        createNotification(userId, 'New Badge Earned! 🎉', `Congratulations! You earned the "${badge.icon} ${badge.name}" badge!`);
    });
    
    if (newBadges.length > 0) {
        saveData('users');
    }
}

// Calculate CO2 saved (kg) based on distance and passengers
function calculateCO2Saved(distanceKm, passengers) {
    // Average car emits 0.12 kg CO2 per km
    // Carpooling saves emissions by reducing number of cars on road
    const co2PerKm = 0.12;
    const savedCars = passengers; // Each passenger = 1 less car
    return Math.round(distanceKm * co2PerKm * savedCars * 10) / 10;
}

// User routes
app.post('/api/register', (req, res) => {
    const { name, email, password, phone } = req.body;
    
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'User already exists' });
    }
    
    const user = {
        id: Date.now().toString(),
        name,
        email,
        password,
        phone,
        bio: '',
        profilePicture: '',
        preferences: {
            music: false,
            smoking: false,
            pets: false
        },
        rating: 0,
        reviewCount: 0,
        greenScore: 0,
        badges: [],
        ridesOffered: 0,
        ridesCompleted: 0,
        isAdmin: email === 'admin123@gmail.com' && password === 'admin1234',
        isBlocked: false,
        createdAt: new Date()
    };
    
    users.push(user);
    res.json({ message: 'User registered successfully', user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        phone: user.phone,
        isAdmin: user.isAdmin 
    } });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    if (user.isBlocked) {
        return res.status(403).json({ error: 'Your account has been blocked. Please contact support.' });
    }
    
    res.json({ 
        message: 'Login successful', 
        user: { 
            id: user.id, 
            name: user.name, 
            email: user.email, 
            phone: user.phone,
            bio: user.bio,
            profilePicture: user.profilePicture,
            preferences: user.preferences,
            rating: user.rating,
            reviewCount: user.reviewCount,
            isAdmin: user.isAdmin
        } 
    });
});

// Photo upload endpoint
app.post('/api/upload-photo', upload.single('photo'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        const userId = req.body.userId;
        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }
        
        const user = users.find(u => u.id === userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Delete old photo if it exists and is not an emoji
        if (user.profilePicture && (user.profilePicture.startsWith('/uploads/') || user.profilePicture.startsWith('http'))) {
            const oldPhotoPath = path.join(__dirname, 'public', user.profilePicture);
            if (fs.existsSync(oldPhotoPath)) {
                fs.unlinkSync(oldPhotoPath);
            }
        }
        
        // Update user's profile picture
        const photoUrl = `/uploads/${req.file.filename}`;
        user.profilePicture = photoUrl;
        saveData('users');
        
        res.json({ 
            message: 'Photo uploaded successfully',
            photoUrl: photoUrl
        });
    } catch (error) {
        console.error('Error uploading photo:', error);
        res.status(500).json({ error: 'Failed to upload photo' });
    }
});

// User profile routes
app.get('/api/users/:userId', (req, res) => {
    const user = users.find(u => u.id === req.params.userId);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
});

app.put('/api/users/:userId', (req, res) => {
    const { userId } = req.params;
    const { name, phone, bio, profilePicture, preferences } = req.body;
    
    const user = users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };
    saveData('users');
    
    const { password, ...userWithoutPassword } = user;
    res.json({ message: 'Profile updated successfully', user: userWithoutPassword });
});

// Ride routes
app.post('/api/rides', (req, res) => {
    const { userId, vehicleType, vehicleName, vehicleNumber, vehicleColor, from, to, date, time, seats, price, description, recurring } = req.body;
    
    const ride = {
        id: Date.now().toString(),
        userId,
        vehicleType: vehicleType || 'car',
        vehicleName,
        vehicleNumber,
        vehicleColor,
        from,
        to,
        date,
        time,
        seats,
        availableSeats: seats,
        price,
        description,
        recurring: recurring || false,
        status: 'active',
        createdAt: new Date()
    };
    
    rides.push(ride);
    saveData('rides');
    
    // Increment rides offered count and check badges
    const driver = users.find(u => u.id === userId);
    if (driver) {
        driver.ridesOffered++;
        saveData('users');
        checkAndAwardBadges(userId);
    }
    
    // Create notification for driver
    createNotification(userId, 'Ride created successfully', `Your ride from ${from} to ${to} on ${date} has been created.`);
    
    res.json({ message: 'Ride created successfully', ride });
});

app.get('/api/rides', (req, res) => {
    const { from, to, date, sortBy, minPrice, maxPrice, minSeats } = req.query;
    
    let filteredRides = rides.filter(r => r.availableSeats > 0 && r.status === 'active');
    
    if (from) {
        filteredRides = filteredRides.filter(r => 
            r.from.toLowerCase().includes(from.toLowerCase())
        );
    }
    
    if (to) {
        filteredRides = filteredRides.filter(r => 
            r.to.toLowerCase().includes(to.toLowerCase())
        );
    }
    
    if (date) {
        filteredRides = filteredRides.filter(r => r.date === date);
    }
    
    // Price filter
    if (minPrice) {
        filteredRides = filteredRides.filter(r => r.price >= parseFloat(minPrice));
    }
    
    if (maxPrice) {
        filteredRides = filteredRides.filter(r => r.price <= parseFloat(maxPrice));
    }
    
    // Seats filter
    if (minSeats) {
        filteredRides = filteredRides.filter(r => r.availableSeats >= parseInt(minSeats));
    }
    
    // Add driver info
    const ridesWithDrivers = filteredRides.map(ride => {
        const driver = users.find(u => u.id === ride.userId);
        return {
            ...ride,
            driverName: driver ? driver.name : 'Unknown',
            driverPhone: driver ? driver.phone : '',
            driverRating: driver ? driver.rating : 0
        };
    });
    
    // Sorting
    if (sortBy === 'price-low') {
        ridesWithDrivers.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
        ridesWithDrivers.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'time') {
        ridesWithDrivers.sort((a, b) => a.time.localeCompare(b.time));
    } else if (sortBy === 'rating') {
        ridesWithDrivers.sort((a, b) => b.driverRating - a.driverRating);
    }
    
    res.json(ridesWithDrivers);
});

app.get('/api/rides/user/:userId', (req, res) => {
    const { userId } = req.params;
    const userRides = rides.filter(r => r.userId === userId);
    res.json(userRides);
});

// Get single ride by ID
app.get('/api/rides/:rideId', (req, res) => {
    const { rideId } = req.params;
    const ride = rides.find(r => r.id === rideId);
    
    if (!ride) {
        return res.status(404).json({ error: 'Ride not found' });
    }
    
    res.json(ride);
});

// Booking routes
app.post('/api/bookings', (req, res) => {
    const { rideId, userId, seats } = req.body;
    
    const ride = rides.find(r => r.id === rideId);
    
    if (!ride) {
        return res.status(404).json({ error: 'Ride not found' });
    }
    
    if (ride.status === 'cancelled') {
        return res.status(400).json({ error: 'This ride has been cancelled' });
    }
    
    if (ride.availableSeats < seats) {
        return res.status(400).json({ error: 'Not enough seats available' });
    }
    
    const booking = {
        id: Date.now().toString(),
        rideId,
        userId,
        seats,
        status: 'confirmed',
        canReview: false,
        distance: 0, // Will be updated if distance is available
        co2Saved: 0,
        createdAt: new Date()
    };
    
    bookings.push(booking);
    ride.availableSeats -= seats;
    saveData('bookings');
    saveData('rides');
    
    // Create notifications
    const passenger = users.find(u => u.id === userId);
    const driver = users.find(u => u.id === ride.userId);
    
    createNotification(userId, 'Booking Confirmed', `Your booking for ${ride.from} to ${ride.to} on ${ride.date} is confirmed.`);
    createNotification(ride.userId, 'New Booking', `${passenger ? passenger.name : 'Someone'} booked ${seats} seat(s) for your ride from ${ride.from} to ${ride.to}.`);
    
    res.json({ message: 'Booking confirmed', booking });
});

app.get('/api/bookings/user/:userId', (req, res) => {
    const { userId } = req.params;
    const userBookings = bookings.filter(b => b.userId === userId);
    
    // Add ride details
    const bookingsWithRides = userBookings.map(booking => {
        const ride = rides.find(r => r.id === booking.rideId);
        const driver = ride ? users.find(u => u.id === ride.userId) : null;
        return {
            ...booking,
            ride: ride,
            driverName: driver ? driver.name : 'Unknown',
            driverPhone: driver ? driver.phone : ''
        };
    });
    
    res.json(bookingsWithRides);
});

// Update booking with distance and calculate green score
app.put('/api/bookings/:bookingId/complete', (req, res) => {
    const { bookingId } = req.params;
    const { distance } = req.body; // distance in km
    
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
    }
    
    const ride = rides.find(r => r.id === booking.rideId);
    if (!ride) {
        return res.status(404).json({ error: 'Ride not found' });
    }
    
    // Calculate CO2 saved
    const co2Saved = calculateCO2Saved(distance, booking.seats);
    booking.distance = distance;
    booking.co2Saved = co2Saved;
    
    // Update passenger's green score
    const passenger = users.find(u => u.id === booking.userId);
    if (passenger) {
        passenger.greenScore = (passenger.greenScore || 0) + co2Saved;
        passenger.ridesCompleted = (passenger.ridesCompleted || 0) + 1;
        checkAndAwardBadges(passenger.id);
    }
    
    // Update driver's green score
    const driver = users.find(u => u.id === ride.userId);
    if (driver) {
        driver.greenScore = (driver.greenScore || 0) + (co2Saved * booking.seats);
        checkAndAwardBadges(driver.id);
    }
    
    saveData('bookings');
    saveData('users');
    
    // Notify about green score
    if (passenger) {
        createNotification(booking.userId, '🌱 Green Impact!', `Great job! You saved ${co2Saved}kg of CO2 on this trip. Total: ${passenger.greenScore}kg saved!`);
    }
    
    res.json({ message: 'Booking completed', co2Saved, totalGreenScore: passenger?.greenScore });
});

// Update ride
app.put('/api/rides/:rideId', (req, res) => {
    const { rideId } = req.params;
    const { vehicleType, vehicleName, vehicleNumber, vehicleColor, date, time, seats, price, description } = req.body;
    
    const ride = rides.find(r => r.id === rideId);
    if (!ride) {
        return res.status(404).json({ error: 'Ride not found' });
    }
    
    const bookedSeats = ride.seats - ride.availableSeats;
    if (seats < bookedSeats) {
        return res.status(400).json({ error: `Cannot reduce seats below ${bookedSeats} (already booked)` });
    }
    
    // Update ride details
    ride.vehicleType = vehicleType;
    ride.vehicleName = vehicleName;
    ride.vehicleNumber = vehicleNumber;
    ride.vehicleColor = vehicleColor;
    ride.date = date;
    ride.time = time;
    ride.availableSeats = ride.availableSeats + (seats - ride.seats);
    ride.seats = seats;
    ride.price = price;
    ride.description = description;
    saveData('rides');
    
    createNotification(ride.userId, 'Ride Updated', `Your ride from ${ride.from} to ${ride.to} has been updated.`);
    
    res.json({ message: 'Ride updated successfully', ride });
});

// Cancel booking
app.put('/api/bookings/:bookingId/cancel', (req, res) => {
    const { bookingId } = req.params;
    const { reason } = req.body;
    
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
    }
    
    const ride = rides.find(r => r.id === booking.rideId);
    if (ride) {
        ride.availableSeats += booking.seats;
    }
    
    booking.status = 'cancelled';
    booking.cancelReason = reason;
    saveData('bookings');
    saveData('rides');
    
    createNotification(booking.userId, 'Booking Cancelled', `Your booking has been cancelled. Reason: ${reason}`);
    if (ride) {
        createNotification(ride.userId, 'Booking Cancelled', `A passenger cancelled their booking for your ride from ${ride.from} to ${ride.to}.`);
    }
    
    res.json({ message: 'Booking cancelled successfully' });
});

// Cancel ride
app.put('/api/rides/:rideId/cancel', (req, res) => {
    const { rideId } = req.params;
    const { reason } = req.body;
    
    const ride = rides.find(r => r.id === rideId);
    if (!ride) {
        return res.status(404).json({ error: 'Ride not found' });
    }
    
    ride.status = 'cancelled';
    ride.cancelReason = reason;
    saveData('rides');
    
    // Notify all passengers
    const rideBookings = bookings.filter(b => b.rideId === rideId && b.status === 'confirmed');
    rideBookings.forEach(booking => {
        booking.status = 'cancelled';
        createNotification(booking.userId, 'Ride Cancelled', `The ride from ${ride.from} to ${ride.to} on ${ride.date} has been cancelled. Reason: ${reason}`);
    });
    saveData('bookings');
    
    createNotification(ride.userId, 'Ride Cancelled', `Your ride from ${ride.from} to ${ride.to} has been cancelled.`);
    
    res.json({ message: 'Ride cancelled successfully' });
});

// Review system
app.post('/api/reviews', (req, res) => {
    const { reviewerId, reviewedUserId, rideId, rating, comment } = req.body;
    
    if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    
    const review = {
        id: Date.now().toString(),
        reviewerId,
        reviewedUserId,
        rideId,
        rating,
        comment,
        createdAt: new Date()
    };
    
    reviews.push(review);
    saveData('reviews');
    
    // Update user's average rating
    const userReviews = reviews.filter(r => r.reviewedUserId === reviewedUserId);
    const avgRating = userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length;
    
    const user = users.find(u => u.id === reviewedUserId);
    if (user) {
        user.rating = Math.round(avgRating * 10) / 10;
        user.reviewCount = userReviews.length;
        saveData('users');
    }
    
    const reviewer = users.find(u => u.id === reviewerId);
    createNotification(reviewedUserId, 'New Review', `${reviewer ? reviewer.name : 'Someone'} left you a ${rating}-star review!`);
    
    res.json({ message: 'Review submitted successfully', review });
});

app.get('/api/reviews/:userId', (req, res) => {
    const { userId } = req.params;
    const userReviews = reviews.filter(r => r.reviewedUserId === userId);
    
    // Add reviewer info
    const reviewsWithInfo = userReviews.map(review => {
        const reviewer = users.find(u => u.id === review.reviewerId);
        return {
            ...review,
            reviewerName: reviewer ? reviewer.name : 'Anonymous'
        };
    });
    
    res.json(reviewsWithInfo);
});

// Notifications
app.get('/api/notifications/:userId', (req, res) => {
    const { userId } = req.params;
    const userNotifications = notifications
        .filter(n => n.userId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(userNotifications);
});

app.put('/api/notifications/:notificationId/read', (req, res) => {
    const notification = notifications.find(n => n.id === req.params.notificationId);
    if (notification) {
        notification.read = true;
        saveData('notifications');
    }
    res.json({ message: 'Notification marked as read' });
});

app.put('/api/notifications/:userId/read-all', (req, res) => {
    notifications
        .filter(n => n.userId === req.params.userId)
        .forEach(n => n.read = true);
    saveData('notifications');
    
    res.json({ message: 'All notifications marked as read' });
});

// Helper function
function createNotification(userId, title, message) {
    notifications.push({
        id: Date.now().toString() + Math.random(),
        userId,
        title,
        message,
        read: false,
        createdAt: new Date()
    });
    saveData('notifications');
}

// Chat/Messaging routes
app.get('/api/chats/:userId', (req, res) => {
    const { userId } = req.params;
    
    // Get all rides where user is driver or passenger
    const userRides = rides.filter(r => r.userId === userId);
    const userBookings = bookings.filter(b => b.userId === userId);
    
    const chatList = [];
    const addedUsers = new Set();
    
    // Chats from rides user is driving
    userRides.forEach(ride => {
        const rideBookings = bookings.filter(b => b.rideId === ride.id);
        rideBookings.forEach(booking => {
            const passenger = users.find(u => u.id === booking.userId);
            if (passenger && !addedUsers.has(passenger.id)) {
                const chatMessages = messages.filter(m => 
                    (m.senderId === userId && m.receiverId === passenger.id) ||
                    (m.senderId === passenger.id && m.receiverId === userId)
                );
                
                const unreadCount = chatMessages.filter(m => 
                    m.receiverId === userId && !m.read
                ).length;
                
                chatList.push({
                    userId: passenger.id,
                    userName: passenger.name,
                    userPic: passenger.profilePicture || '👤',
                    rideInfo: `${ride.from} → ${ride.to}`,
                    lastMessage: chatMessages.length > 0 ? chatMessages[chatMessages.length - 1].message : 'Start chatting',
                    unreadCount,
                    lastMessageTime: chatMessages.length > 0 ? chatMessages[chatMessages.length - 1].createdAt : new Date()
                });
                addedUsers.add(passenger.id);
            }
        });
    });
    
    // Chats from rides user has booked
    userBookings.forEach(booking => {
        const ride = rides.find(r => r.id === booking.rideId);
        if (ride) {
            const driver = users.find(u => u.id === ride.userId);
            if (driver && !addedUsers.has(driver.id)) {
                const chatMessages = messages.filter(m => 
                    (m.senderId === userId && m.receiverId === driver.id) ||
                    (m.senderId === driver.id && m.receiverId === userId)
                );
                
                const unreadCount = chatMessages.filter(m => 
                    m.receiverId === userId && !m.read
                ).length;
                
                chatList.push({
                    userId: driver.id,
                    userName: driver.name,
                    userPic: driver.profilePicture || '👤',
                    rideInfo: `${ride.from} → ${ride.to}`,
                    lastMessage: chatMessages.length > 0 ? chatMessages[chatMessages.length - 1].message : 'Start chatting',
                    unreadCount,
                    lastMessageTime: chatMessages.length > 0 ? chatMessages[chatMessages.length - 1].createdAt : new Date()
                });
                addedUsers.add(driver.id);
            }
        }
    });
    
    // Sort by last message time
    chatList.sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime));
    
    res.json(chatList);
});

app.get('/api/messages/:userId/:otherUserId', (req, res) => {
    const { userId, otherUserId } = req.params;
    
    const chatMessages = messages.filter(m => 
        (m.senderId === userId && m.receiverId === otherUserId) ||
        (m.senderId === otherUserId && m.receiverId === userId)
    ).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    
    // Mark messages as read
    chatMessages.forEach(m => {
        if (m.receiverId === userId) {
            m.read = true;
        }
    });
    
    res.json(chatMessages);
});

app.post('/api/messages', (req, res) => {
    const { senderId, receiverId, message } = req.body;
    
    const newMessage = {
        id: Date.now().toString(),
        senderId,
        receiverId,
        message,
        read: false,
        createdAt: new Date()
    };
    
    messages.push(newMessage);
    saveData('messages');
    
    // Create notification for receiver
    const sender = users.find(u => u.id === senderId);
    createNotification(receiverId, 'New Message', `${sender ? sender.name : 'Someone'} sent you a message`);
    
    res.json({ message: 'Message sent', data: newMessage });
});

// Report system
app.post('/api/reports', (req, res) => {
    const { reporterId, reportedUserId, reason, description } = req.body;
    
    const report = {
        id: Date.now().toString(),
        reporterId,
        reportedUserId,
        reason,
        description,
        status: 'pending',
        createdAt: new Date()
    };
    
    reports.push(report);
    saveData('reports');
    res.json({ message: 'Report submitted successfully', report });
});

app.get('/api/reports', (req, res) => {
    const reportsWithInfo = reports.map(report => {
        const reporter = users.find(u => u.id === report.reporterId);
        const reported = users.find(u => u.id === report.reportedUserId);
        return {
            ...report,
            reporterName: reporter ? reporter.name : 'Unknown',
            reportedName: reported ? reported.name : 'Unknown'
        };
    });
    
    res.json(reportsWithInfo);
});

app.put('/api/reports/:reportId/resolve', (req, res) => {
    const report = reports.find(r => r.id === req.params.reportId);
    if (report) {
        report.status = 'resolved';
        saveData('reports');
    }
    res.json({ message: 'Report resolved' });
});

// Admin routes
app.get('/api/admin/stats', (req, res) => {
    // Note: In production, verify admin token from request headers
    const stats = {
        totalUsers: users.length,
        totalRides: rides.length,
        totalBookings: bookings.length,
        activeRides: rides.filter(r => r.status === 'active').length,
        cancelledRides: rides.filter(r => r.status === 'cancelled').length,
        totalReviews: reviews.length,
        pendingReports: reports.filter(r => r.status === 'pending').length,
        totalRevenue: bookings.reduce((sum, b) => {
            const ride = rides.find(r => r.id === b.rideId);
            return sum + (ride ? ride.price * b.seats : 0);
        }, 0)
    };
    
    res.json(stats);
});

app.get('/api/admin/users', (req, res) => {
    // Note: In production, verify admin token from request headers
    const usersInfo = users.map(u => {
        const { password, ...userWithoutPassword } = u;
        return {
            ...userWithoutPassword,
            ridesOffered: rides.filter(r => r.userId === u.id).length,
            ridesBooked: bookings.filter(b => b.userId === u.id).length
        };
    });
    
    res.json(usersInfo);
});

app.put('/api/admin/users/:userId/block', (req, res) => {
    // Note: In production, verify admin token from request headers
    const user = users.find(u => u.id === req.params.userId);
    if (user) {
        user.isBlocked = !user.isBlocked;
        saveData('users');
        createNotification(user.id, 'Account Status', user.isBlocked ? 'Your account has been blocked' : 'Your account has been unblocked');
    }
    res.json({ message: user.isBlocked ? 'User blocked' : 'User unblocked' });
});

app.delete('/api/admin/users/:userId', (req, res) => {
    // Note: In production, verify admin token from request headers
    const index = users.findIndex(u => u.id === req.params.userId);
    if (index > -1) {
        users.splice(index, 1);
        saveData('users');
        res.json({ message: 'User deleted' });
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

app.get('/api/admin/rides', (req, res) => {
    // Note: In production, verify admin token from request headers
    const ridesWithInfo = rides.map(ride => {
        const driver = users.find(u => u.id === ride.userId);
        const rideBookings = bookings.filter(b => b.rideId === ride.id);
        return {
            ...ride,
            driverName: driver ? driver.name : 'Unknown',
            bookingsCount: rideBookings.length
        };
    });
    
    res.json(ridesWithInfo);
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
