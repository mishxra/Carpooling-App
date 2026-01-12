const user = checkAuth();

document.getElementById('searchForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    searchRides();
});

async function searchRides() {
    const from = document.getElementById('searchFrom').value;
    const to = document.getElementById('searchTo').value;
    const date = document.getElementById('searchDate').value;
    const sortBy = document.getElementById('sortBy').value;
    const minPrice = document.getElementById('minPrice').value;
    const maxPrice = document.getElementById('maxPrice').value;
    const minSeats = document.getElementById('minSeats').value;
    
    const ridesContainer = document.getElementById('ridesContainer');
    ridesContainer.innerHTML = '<p class="info-msg">Searching...</p>';
    
    try {
        let url = 'http://localhost:3000/api/rides?';
        if (from) url += `from=${encodeURIComponent(from)}&`;
        if (to) url += `to=${encodeURIComponent(to)}&`;
        if (date) url += `date=${date}&`;
        if (sortBy) url += `sortBy=${sortBy}&`;
        if (minPrice) url += `minPrice=${minPrice}&`;
        if (maxPrice) url += `maxPrice=${maxPrice}&`;
        if (minSeats) url += `minSeats=${minSeats}&`;
        
        const response = await fetch(url);
        const rides = await response.json();
        
        if (rides.length === 0) {
            ridesContainer.innerHTML = '<p class="info-msg">No rides found. Try different search criteria.</p>';
            return;
        }
        
        ridesContainer.innerHTML = rides.map(ride => `
            <div class="ride-card">
                <div class="ride-header">
                    <div class="ride-route">
                        <h3><span class="route">${ride.from}</span> → <span class="route">${ride.to}</span></h3>
                        <div class="driver-info">
                            <strong>Driver:</strong> ${ride.driverName} 
                            <span class="rating-small">${'★'.repeat(Math.round(ride.driverRating))}${'☆'.repeat(5 - Math.round(ride.driverRating))}</span>
                            | <strong>Phone:</strong> ${ride.driverPhone}
                        </div>
                        <div class="vehicle-info">
                            <span class="vehicle-badge ${ride.vehicleType}">${ride.vehicleType === 'bike' ? '🏍️' : '🚗'} ${ride.vehicleType.toUpperCase()}</span>
                            <span><strong>${ride.vehicleName}</strong></span>
                            <span>• ${ride.vehicleColor}</span>
                            <span>• ${ride.vehicleNumber}</span>
                        </div>
                    </div>
                    <div class="ride-price">₹${ride.price}/seat</div>
                </div>
                
                <div class="ride-details">
                    <div class="ride-detail">📅 ${formatDate(ride.date)}</div>
                    <div class="ride-detail">🕐 ${ride.time}</div>
                    <div class="ride-detail">💺 ${ride.availableSeats} seat${ride.availableSeats > 1 ? 's' : ''} available</div>
                    ${ride.recurring ? '<div class="ride-detail recurring-badge">🔄 Recurring Weekly</div>' : ''}
                </div>
                
                ${ride.description ? `<div class="ride-description">${ride.description}</div>` : ''}
                
                <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                    <button onclick="toggleMap('${ride.id}', '${ride.from}', '${ride.to}')" class="btn btn-secondary btn-small">
                        📍 Show Route on Map
                    </button>
                    <button onclick="shareRideWhatsApp('${ride.id}', '${ride.from}', '${ride.to}', '${ride.date}', '${ride.time}', '${ride.driverName}', '${ride.driverPhone}', '${ride.vehicleType}', '${ride.vehicleName}', '${ride.vehicleNumber}', '${ride.price}', ${ride.availableSeats})" class="btn btn-success btn-small">
                        📱 Share on WhatsApp
                    </button>
                </div>
                <div id="map-${ride.id}" class="ride-map" style="display: none;">
                    <div style="width: 100%; height: 250px;" id="mapCanvas-${ride.id}"></div>
                    <p class="info-msg" style="margin-top: 5px; font-size: 13px;">
                        📏 <span id="dist-${ride.id}">--</span> | ⏱️ <span id="dur-${ride.id}">--</span>
                    </p>
                </div>
                
                <div class="ride-actions">
                    ${ride.userId !== user.id ? `
                        <form class="booking-form" onsubmit="bookRide(event, '${ride.id}', ${ride.availableSeats})">
                            <input type="number" min="1" max="${ride.availableSeats}" value="1" id="seats-${ride.id}" required>
                            <button type="submit" class="btn btn-primary btn-small">Book Ride</button>
                        </form>
                        <button onclick="window.location.href='report.html?userId=${ride.userId}&userName=${encodeURIComponent(ride.driverName)}'" class="btn btn-secondary btn-small">Report</button>
                    ` : '<span style="color: #667eea; font-weight: 500;">This is your ride</span>'}
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        ridesContainer.innerHTML = '<p class="error-msg">Error loading rides. Please try again.</p>';
        console.error('Error:', error);
    }
}

async function bookRide(event, rideId, maxSeats) {
    event.preventDefault();
    
    const seats = parseInt(document.getElementById(`seats-${rideId}`).value);
    
    if (seats > maxSeats) {
        showToast('Not enough seats available', 'error');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:3000/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                rideId,
                userId: user.id,
                seats
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showToast('Ride booked successfully! 🎉', 'success');
            searchRides(); // Refresh the list
        } else {
            showToast(data.error || 'Booking failed', 'error');
        }
    } catch (error) {
        showToast('Server error. Please try again.', 'error');
        console.error('Error:', error);
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Map toggle and route display using OpenStreetMap
const activeMaps = {};

async function toggleMap(rideId, from, to) {
    const mapDiv = document.getElementById(`map-${rideId}`);
    
    if (mapDiv.style.display === 'none') {
        mapDiv.style.display = 'block';
        
        // Initialize map if not already done
        if (!activeMaps[rideId]) {
            const mapCanvas = document.getElementById(`mapCanvas-${rideId}`);
            const map = L.map(mapCanvas).setView([28.6139, 77.2090], 12);
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 19
            }).addTo(map);
            
            // Geocode locations
            const fromCoords = await geocodeLocation(from);
            const toCoords = await geocodeLocation(to);
            
            if (fromCoords && toCoords) {
                // Get route
                try {
                    const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${fromCoords.lon},${fromCoords.lat};${toCoords.lon},${toCoords.lat}?overview=full&geometries=geojson`);
                    const data = await response.json();
                    
                    if (data.routes && data.routes.length > 0) {
                        const route = data.routes[0];
                        
                        // Draw route
                        const routeLayer = L.geoJSON(route.geometry, {
                            style: { color: '#667eea', weight: 5, opacity: 0.7 }
                        }).addTo(map);
                        
                        // Add markers
                        L.marker([fromCoords.lat, fromCoords.lon]).addTo(map)
                            .bindPopup('Start: ' + from);
                        L.marker([toCoords.lat, toCoords.lon]).addTo(map)
                            .bindPopup('Destination: ' + to);
                        
                        // Fit map to route
                        map.fitBounds(routeLayer.getBounds(), { padding: [50, 50] });
                        
                        // Display distance and duration
                        const distanceKm = (route.distance / 1000).toFixed(1);
                        const durationMin = Math.round(route.duration / 60);
                        document.getElementById(`dist-${rideId}`).textContent = `${distanceKm} km`;
                        document.getElementById(`dur-${rideId}`).textContent = `${durationMin} min`;
                    }
                } catch (error) {
                    console.error('Routing error:', error);
                }
            }
            
            activeMaps[rideId] = true;
        }
    } else {
        mapDiv.style.display = 'none';
    }
}

// Geocode helper function
async function geocodeLocation(address) {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&countrycodes=in&limit=1`);
        const data = await response.json();
        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lon: parseFloat(data[0].lon)
            };
        }
        return null;
    } catch (error) {
        console.error('Geocoding error:', error);
        return null;
    }
}

// WhatsApp share function
function shareRideWhatsApp(rideId, from, to, date, time, driverName, driverPhone, vehicleType, vehicleName, vehicleNumber, price, availableSeats) {
    const message = `🚗 *Carpooling Ride Available!*\n\n` +
        `📍 *Route:* ${from} → ${to}\n` +
        `📅 *Date:* ${formatDate(date)}\n` +
        `🕐 *Time:* ${time}\n` +
        `${vehicleType === 'bike' ? '🏍️' : '🚗'} *Vehicle:* ${vehicleName} (${vehicleNumber})\n` +
        `💺 *Seats Available:* ${availableSeats}\n` +
        `💰 *Price:* ₹${price}/seat\n\n` +
        `👤 *Driver:* ${driverName}\n` +
        `📞 *Contact:* ${driverPhone}\n\n` +
        `Book now on CarPool App! 🎉`;
    
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// Load all rides on page load
searchRides();
