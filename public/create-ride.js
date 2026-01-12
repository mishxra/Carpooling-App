const user = checkAuth();

// Set minimum date to today
const today = new Date().toISOString().split('T')[0];
document.getElementById('date').setAttribute('min', today);

// OpenStreetMap Integration with Leaflet
let map;
let fromCoords = null;
let toCoords = null;
let routeLayer = null;

// Initialize map
function initMap() {
    map = L.map('map').setView([28.6139, 77.2090], 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);
}

// Geocode location using Nominatim (free)
async function geocodeLocation(address) {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&countrycodes=in&limit=1`);
        const data = await response.json();
        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lon: parseFloat(data[0].lon),
                display_name: data[0].display_name
            };
        }
        return null;
    } catch (error) {
        console.error('Geocoding error:', error);
        return null;
    }
}

// Calculate and display route
async function calculateRoute() {
    const fromAddr = document.getElementById('from').value;
    const toAddr = document.getElementById('to').value;
    
    if (!fromAddr || !toAddr) return;
    
    // Geocode both locations
    fromCoords = await geocodeLocation(fromAddr);
    toCoords = await geocodeLocation(toAddr);
    
    if (!fromCoords || !toCoords) {
        showToast('Could not find locations. Please enter valid addresses.', 'error');
        return;
    }
    
    // Initialize map if not done
    if (!map) {
        initMap();
    }
    
    document.getElementById('mapContainer').style.display = 'block';
    
    // Clear previous route
    if (routeLayer) {
        map.removeLayer(routeLayer);
    }
    
    // Get route from OSRM (free routing service)
    try {
        const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${fromCoords.lon},${fromCoords.lat};${toCoords.lon},${toCoords.lat}?overview=full&geometries=geojson`);
        const data = await response.json();
        
        if (data.routes && data.routes.length > 0) {
            const route = data.routes[0];
            
            // Draw route on map
            routeLayer = L.geoJSON(route.geometry, {
                style: { color: '#667eea', weight: 5, opacity: 0.7 }
            }).addTo(map);
            
            // Add markers
            L.marker([fromCoords.lat, fromCoords.lon]).addTo(map)
                .bindPopup('Start: ' + fromAddr);
            L.marker([toCoords.lat, toCoords.lon]).addTo(map)
                .bindPopup('Destination: ' + toAddr);
            
            // Fit map to route
            map.fitBounds(routeLayer.getBounds(), { padding: [50, 50] });
            
            // Display distance and duration
            const distanceKm = (route.distance / 1000).toFixed(1);
            const durationMin = Math.round(route.duration / 60);
            document.getElementById('distance').textContent = `${distanceKm} km`;
            document.getElementById('duration').textContent = `${durationMin} min`;
        }
    } catch (error) {
        console.error('Routing error:', error);
        showToast('Could not calculate route.', 'error');
    }
}

// Add event listeners for route calculation
document.getElementById('from').addEventListener('blur', calculateRoute);
document.getElementById('to').addEventListener('blur', calculateRoute);

// Update seats limit based on vehicle type
function updateSeatsLimit() {
    const vehicleType = document.querySelector('input[name="vehicleType"]:checked').value;
    const seatsInput = document.getElementById('seats');
    const seatsHint = document.getElementById('seatsHint');
    const vehicleNameLabel = document.getElementById('vehicleNameLabel');
    
    if (vehicleType === 'bike') {
        seatsInput.max = 1;
        seatsInput.value = 1;
        seatsHint.textContent = 'For bikes: 1 seat only';
        vehicleNameLabel.textContent = 'Bike Name/Model';
    } else {
        seatsInput.max = 7;
        seatsInput.value = 3;
        seatsHint.textContent = 'For cars: up to 7 seats';
        vehicleNameLabel.textContent = 'Car Name/Model';
    }
}

document.getElementById('createRideForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const vehicleType = document.querySelector('input[name="vehicleType"]:checked').value;
    const vehicleName = document.getElementById('vehicleName').value;
    const vehicleNumber = document.getElementById('vehicleNumber').value;
    const vehicleColor = document.getElementById('vehicleColor').value;
    const from = document.getElementById('from').value;
    const to = document.getElementById('to').value;
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    const seats = document.getElementById('seats').value;
    const price = document.getElementById('price').value;
    const description = document.getElementById('description').value;
    const recurring = document.getElementById('recurring').checked;
    
    const successEl = document.getElementById('successMsg');
    const errorEl = document.getElementById('errorMsg');
    
    successEl.textContent = '';
    errorEl.textContent = '';
    
    try {
        const response = await fetch('http://localhost:3000/api/rides', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: user.id,
                vehicleType,
                vehicleName,
                vehicleNumber,
                vehicleColor,
                from,
                to,
                date,
                time,
                seats: parseInt(seats),
                price: parseFloat(price),
                description,
                recurring
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            successEl.textContent = recurring ? 'Recurring ride created successfully!' : 'Ride created successfully!';
            document.getElementById('createRideForm').reset();
            document.getElementById('date').setAttribute('min', today);
            
            setTimeout(() => {
                window.location.href = 'my-rides.html';
            }, 1500);
        } else {
            errorEl.textContent = data.error || 'Failed to create ride';
        }
    } catch (error) {
        errorEl.textContent = 'Server error. Please try again.';
        console.error('Error:', error);
    }
});
