const user = checkAuth();

function showTab(tab) {
    const tabs = document.querySelectorAll('.tab');
    tabs[0].classList.toggle('active', tab === 'offered');
    tabs[1].classList.toggle('active', tab === 'booked');
    
    document.getElementById('offeredRides').style.display = tab === 'offered' ? 'block' : 'none';
    document.getElementById('bookedRides').style.display = tab === 'booked' ? 'block' : 'none';
}

async function loadMyRides() {
    const offeredContainer = document.getElementById('offeredRides');
    
    try {
        const response = await fetch(`http://localhost:3000/api/rides/user/${user.id}`);
        const rides = await response.json();
        
        if (rides.length === 0) {
            offeredContainer.innerHTML = '<p class="info-msg">You haven\'t created any rides yet.</p>';
            return;
        }
        
        offeredContainer.innerHTML = rides.map(ride => `
            <div class="ride-card ${ride.status === 'cancelled' ? 'cancelled' : ''}">
                <div class="ride-header">
                    <div class="ride-route">
                        <h3><span class="route">${ride.from}</span> → <span class="route">${ride.to}</span></h3>
                        ${ride.recurring ? '<span class="recurring-badge">🔄 Recurring Weekly</span>' : ''}
                    </div>
                    <div class="ride-price">₹${ride.price}/seat</div>
                </div>
                
                <div class="vehicle-info" style="margin: 10px 0;">
                    <span class="vehicle-badge ${ride.vehicleType || 'car'}">${(ride.vehicleType === 'bike') ? '🏍️' : '🚗'} ${(ride.vehicleType || 'car').toUpperCase()}</span>
                    <strong>${ride.vehicleName || 'N/A'}</strong> • ${ride.vehicleColor || 'N/A'} • ${ride.vehicleNumber || 'N/A'}
                </div>
                
                <div class="ride-details">
                    <div class="ride-detail">📅 ${formatDate(ride.date)}</div>
                    <div class="ride-detail">🕐 ${ride.time}</div>
                    <div class="ride-detail">💺 ${ride.seats} total seat${ride.seats > 1 ? 's' : ''}</div>
                    <div class="ride-detail">✅ ${ride.availableSeats} available</div>
                    <div class="ride-detail">📋 ${ride.seats - ride.availableSeats} booked</div>
                    ${ride.status === 'cancelled' ? '<div class="ride-detail status-cancelled">❌ Cancelled</div>' : '<div class="ride-detail status-active">✓ Active</div>'}
                </div>
                
                ${ride.description ? `<div class="ride-description">${ride.description}</div>` : ''}
                ${ride.cancelReason ? `<div class="cancel-reason">Cancellation reason: ${ride.cancelReason}</div>` : ''}
                
                ${ride.status === 'active' ? `
                    <div class="ride-actions">
                        <button onclick="shareMyRideWhatsApp('${ride.from}', '${ride.to}', '${ride.date}', '${ride.time}', '${ride.vehicleType || 'car'}', '${ride.vehicleName || 'N/A'}', '${ride.vehicleNumber || 'N/A'}', ${ride.price}, ${ride.availableSeats})" class="btn btn-success btn-small">📱 Share on WhatsApp</button>
                        <button onclick="editRide('${ride.id}')" class="btn btn-primary btn-small">Edit Ride</button>
                        <button onclick="cancelRide('${ride.id}')" class="btn btn-secondary btn-small">Cancel Ride</button>
                    </div>
                ` : ''}
            </div>
        `).join('');
        
    } catch (error) {
        offeredContainer.innerHTML = '<p class="error-msg">Error loading rides.</p>';
        console.error('Error:', error);
    }
}

async function loadMyBookings() {
    const bookedContainer = document.getElementById('bookedRides');
    
    try {
        const response = await fetch(`http://localhost:3000/api/bookings/user/${user.id}`);
        const bookings = await response.json();
        
        if (bookings.length === 0) {
            bookedContainer.innerHTML = '<p class="info-msg">You haven\'t booked any rides yet.</p>';
            return;
        }
        
        bookedContainer.innerHTML = bookings.map(booking => `
            <div class="ride-card ${booking.status === 'cancelled' ? 'cancelled' : ''}">
                <div class="ride-header">
                    <div class="ride-route">
                        <h3><span class="route">${booking.ride.from}</span> → <span class="route">${booking.ride.to}</span></h3>
                        <div class="driver-info">
                            <strong>Driver:</strong> ${booking.driverName} | <strong>Phone:</strong> ${booking.driverPhone}
                        </div>
                    </div>
                    <div class="ride-price">₹${booking.ride.price}/seat</div>
                </div>
                
                <div class="vehicle-info" style="margin: 10px 0;">
                    <span class="vehicle-badge ${booking.ride.vehicleType || 'car'}">${(booking.ride.vehicleType === 'bike') ? '🏍️' : '🚗'} ${(booking.ride.vehicleType || 'car').toUpperCase()}</span>
                    <strong>${booking.ride.vehicleName || 'N/A'}</strong> • ${booking.ride.vehicleColor || 'N/A'} • ${booking.ride.vehicleNumber || 'N/A'}
                </div>
                
                <div class="ride-details">
                    <div class="ride-detail">📅 ${formatDate(booking.ride.date)}</div>
                    <div class="ride-detail">🕐 ${booking.ride.time}</div>
                    <div class="ride-detail">💺 ${booking.seats} seat(s) booked</div>
                    <div class="ride-detail">💰 Total: ₹${booking.ride.price * booking.seats}</div>
                    ${booking.status === 'cancelled' ? '<div class="ride-detail status-cancelled">❌ Cancelled</div>' : booking.status === 'completed' ? '<div class="ride-detail status-completed">✅ Completed</div>' : '<div class="ride-detail status-confirmed">✓ Confirmed</div>'}
                    ${booking.status === 'completed' && booking.co2Saved ? `<div class="ride-detail green-impact">🌱 CO2 Saved: ${booking.co2Saved.toFixed(2)} kg</div>` : ''}
                </div>
                
                ${booking.ride.description ? `<div class="ride-description">${booking.ride.description}</div>` : ''}
                ${booking.cancelReason ? `<div class="cancel-reason">Cancellation reason: ${booking.cancelReason}</div>` : ''}
                
                <div class="ride-actions">
                    ${booking.status === 'confirmed' ? `
                        ${isPastRide(booking.ride.date) ? `<button onclick="completeRide('${booking.id}', '${booking.rideId}')" class="btn btn-success btn-small">✓ Complete Ride</button>` : ''}
                        <button onclick="cancelBooking('${booking.id}')" class="btn btn-secondary btn-small">Cancel Booking</button>
                        <button onclick="showReviewModal('${booking.ride.userId}', '${booking.rideId}')" class="btn btn-primary btn-small">Review Driver</button>
                    ` : ''}
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        bookedContainer.innerHTML = '<p class="error-msg">Error loading bookings.</p>';
        console.error('Error:', error);
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

async function editRide(rideId) {
    // Fetch the ride details first
    try {
        const response = await fetch(`http://localhost:3000/api/rides/${rideId}`);
        if (!response.ok) {
            showToast('Failed to load ride details', 'error');
            return;
        }
        const ride = await response.json();
        
        const modal = document.createElement('div');
        modal.className = 'confirm-modal';
        modal.innerHTML = `
            <div class="confirm-overlay"></div>
            <div class="confirm-box" style="max-width: 600px; max-height: 90vh; overflow-y: auto;">
                <h3 style="margin-bottom: 20px;">Edit Ride Details</h3>
                <form id="editRideForm">
                    <div class="form-group">
                        <label>Vehicle Type</label>
                        <div class="vehicle-type-selector">
                            <label class="radio-label">
                                <input type="radio" name="vehicleType" value="car" ${ride.vehicleType === 'car' ? 'checked' : ''} onchange="updateEditSeatsLimit()">
                                <span class="radio-card">
                                    <span class="vehicle-icon">🚗</span>
                                    <span>Car</span>
                                </span>
                            </label>
                            <label class="radio-label">
                                <input type="radio" name="vehicleType" value="bike" ${ride.vehicleType === 'bike' ? 'checked' : ''} onchange="updateEditSeatsLimit()">
                                <span class="radio-card">
                                    <span class="vehicle-icon">🏍️</span>
                                    <span>Bike</span>
                                </span>
                            </label>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label id="editVehicleNameLabel">${ride.vehicleType === 'bike' ? 'Bike' : 'Car'} Name/Model</label>
                            <input type="text" id="editVehicleName" value="${ride.vehicleName || ''}" required>
                        </div>
                        <div class="form-group">
                            <label>Vehicle Number</label>
                            <input type="text" id="editVehicleNumber" value="${ride.vehicleNumber || ''}" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Vehicle Color</label>
                        <input type="text" id="editVehicleColor" value="${ride.vehicleColor || ''}" required>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Date</label>
                            <input type="date" id="editDate" value="${ride.date}" required>
                        </div>
                        <div class="form-group">
                            <label>Time</label>
                            <input type="time" id="editTime" value="${ride.time}" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Available Seats</label>
                            <input type="number" id="editSeats" value="${ride.seats}" min="${ride.seats - ride.availableSeats}" max="${ride.vehicleType === 'bike' ? 1 : 7}" required>
                            <small class="form-hint">Min ${ride.seats - ride.availableSeats} (already booked)</small>
                        </div>
                        <div class="form-group">
                            <label>Price per Seat (₹)</label>
                            <input type="number" id="editPrice" value="${ride.price}" min="0" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Additional Info (Optional)</label>
                        <textarea id="editDescription" rows="3">${ride.description || ''}</textarea>
                    </div>
                    
                    <div class="confirm-buttons">
                        <button type="button" class="btn btn-secondary" onclick="this.closest('.confirm-modal').remove()">Cancel</button>
                        <button type="submit" class="btn btn-primary">Save Changes</button>
                    </div>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('show'), 10);
        
        // Update seats limit based on vehicle type
        window.updateEditSeatsLimit = function() {
            const vehicleType = modal.querySelector('input[name="vehicleType"]:checked').value;
            const seatsInput = modal.querySelector('#editSeats');
            const vehicleNameLabel = modal.querySelector('#editVehicleNameLabel');
            const bookedSeats = ride.seats - ride.availableSeats;
            
            if (vehicleType === 'bike') {
                seatsInput.max = 1;
                if (parseInt(seatsInput.value) > 1) seatsInput.value = 1;
                vehicleNameLabel.textContent = 'Bike Name/Model';
            } else {
                seatsInput.max = 7;
                vehicleNameLabel.textContent = 'Car Name/Model';
            }
            seatsInput.min = bookedSeats;
        };
        
        modal.querySelector('#editRideForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const updatedRide = {
                vehicleType: modal.querySelector('input[name="vehicleType"]:checked').value,
                vehicleName: modal.querySelector('#editVehicleName').value,
                vehicleNumber: modal.querySelector('#editVehicleNumber').value,
                vehicleColor: modal.querySelector('#editVehicleColor').value,
                date: modal.querySelector('#editDate').value,
                time: modal.querySelector('#editTime').value,
                seats: parseInt(modal.querySelector('#editSeats').value),
                price: parseFloat(modal.querySelector('#editPrice').value),
                description: modal.querySelector('#editDescription').value
            };
            
            try {
                const response = await fetch(`http://localhost:3000/api/rides/${rideId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedRide)
                });
                
                if (response.ok) {
                    showToast('Ride updated successfully! ✓', 'success');
                    modal.remove();
                    loadMyRides();
                } else {
                    const data = await response.json();
                    showToast(data.error || 'Failed to update ride', 'error');
                }
            } catch (error) {
                showToast('Server error. Please try again.', 'error');
                console.error('Error:', error);
            }
        });
        
        modal.querySelector('.confirm-overlay').onclick = () => modal.remove();
    } catch (error) {
        showToast('Failed to load ride details', 'error');
        console.error('Error:', error);
    }
}

async function cancelRide(rideId) {
    showPrompt('Please enter the reason for cancellation:', '', async (reason) => {
        try {
            const response = await fetch(`http://localhost:3000/api/rides/${rideId}/cancel`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ reason })
            });
            
            if (response.ok) {
                showToast('Ride cancelled successfully', 'success');
                loadMyRides();
            } else {
                showToast('Failed to cancel ride', 'error');
            }
        } catch (error) {
            showToast('Server error. Please try again.', 'error');
            console.error('Error:', error);
        }
    });
}

async function cancelBooking(bookingId) {
    showPrompt('Please enter the reason for cancellation:', '', async (reason) => {
        try {
            const response = await fetch(`http://localhost:3000/api/bookings/${bookingId}/cancel`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ reason })
            });
            
            if (response.ok) {
                showToast('Booking cancelled successfully', 'success');
                loadMyBookings();
            } else {
                showToast('Failed to cancel booking', 'error');
            }
        } catch (error) {
            showToast('Server error. Please try again.', 'error');
            console.error('Error:', error);
        }
    });
}

function showReviewModal(driverId, rideId) {
    showStarRating('Rate the driver:', (rating) => {
        showPrompt('Leave a comment (optional):', '', (comment) => {
            submitReview(driverId, rideId, rating, comment);
        }, () => {
            // If user cancels comment, still submit with empty comment
            submitReview(driverId, rideId, rating, '');
        });
    });
}

async function submitReview(driverId, rideId, rating, comment) {
    try {
        const response = await fetch('http://localhost:3000/api/reviews', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                reviewerId: user.id,
                reviewedUserId: driverId,
                rideId,
                rating,
                comment
            })
        });
        
        if (response.ok) {
            showToast('Review submitted successfully! ⭐', 'success');
        } else {
            showToast('Failed to submit review', 'error');
        }
    } catch (error) {
        showToast('Server error. Please try again.', 'error');
        console.error('Error:', error);
    }
}

function isPastRide(rideDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ride = new Date(rideDate);
    ride.setHours(0, 0, 0, 0);
    return ride < today;
}

async function completeRide(bookingId, rideId) {
    try {
        // Fetch ride details to get distance
        const rideResponse = await fetch(`http://localhost:3000/api/rides/${rideId}`);
        if (!rideResponse.ok) {
            showToast('Failed to load ride details', 'error');
            return;
        }
        const ride = await rideResponse.json();
        
        // Use stored distance or default to 10km if not available
        const distance = ride.distance || 10;
        
        const response = await fetch(`http://localhost:3000/api/bookings/${bookingId}/complete`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ distance })
        });
        
        if (response.ok) {
            const result = await response.json();
            showToast(`🌱 Ride completed! You saved ${result.co2Saved.toFixed(2)} kg of CO2! ${result.badgeEarned ? `🎉 New badge: ${result.badgeEarned}` : ''}`, 'success');
            loadMyBookings(); // Reload to show updated status
        } else {
            showToast('Failed to complete ride', 'error');
        }
    } catch (error) {
        showToast('Server error. Please try again.', 'error');
        console.error('Error:', error);
    }
}

// WhatsApp share function for my rides
function shareMyRideWhatsApp(from, to, date, time, vehicleType, vehicleName, vehicleNumber, price, availableSeats) {
    const message = `🚗 *I'm offering a Carpooling Ride!*\n\n` +
        `📍 *Route:* ${from} → ${to}\n` +
        `📅 *Date:* ${formatDate(date)}\n` +
        `🕐 *Time:* ${time}\n` +
        `${vehicleType === 'bike' ? '🏍️' : '🚗'} *Vehicle:* ${vehicleName} (${vehicleNumber})\n` +
        `💺 *Seats Available:* ${availableSeats}\n` +
        `💰 *Price:* ₹${price}/seat\n\n` +
        `Interested? Contact me to book your seat! 🎉`;
    
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// Load data on page load
loadMyRides();
loadMyBookings();
