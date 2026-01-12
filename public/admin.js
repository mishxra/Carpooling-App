const user = checkAuth();

// Check if user is admin
if (!user || !user.isAdmin) {
    showToast('Access Denied! Admin privileges required.', 'error', 3000);
    setTimeout(() => {
        window.location.href = 'home.html';
    }, 2000);
}

async function loadStats() {
    try {
        const response = await fetch('http://localhost:3000/api/admin/stats');
        const stats = await response.json();
        
        document.getElementById('totalUsers').textContent = stats.totalUsers;
        document.getElementById('totalRides').textContent = stats.totalRides;
        document.getElementById('totalBookings').textContent = stats.totalBookings;
        document.getElementById('totalReviews').textContent = stats.totalReviews;
        document.getElementById('pendingReports').textContent = stats.pendingReports;
        document.getElementById('totalRevenue').textContent = `₹${stats.totalRevenue}`;
        
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadUsers() {
    try {
        const response = await fetch('http://localhost:3000/api/admin/users');
        const users = await response.json();
        
        const usersList = document.getElementById('usersList');
        
        if (users.length === 0) {
            usersList.innerHTML = '<p class="info-msg">No users found.</p>';
            return;
        }
        
        usersList.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Rating</th>
                        <th>Rides Offered</th>
                        <th>Rides Booked</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(u => `
                        <tr>
                            <td>
                                <div class="admin-user-cell">
                                    <span class="admin-user-pic">${u.profilePicture || '👤'}</span>
                                    <strong>${u.name}</strong>
                                </div>
                            </td>
                            <td>${u.email}</td>
                            <td>${u.phone}</td>
                            <td>${'★'.repeat(Math.round(u.rating))}${'☆'.repeat(5 - Math.round(u.rating))} (${u.reviewCount})</td>
                            <td>${u.ridesOffered}</td>
                            <td>${u.ridesBooked}</td>
                            <td>
                                <span class="status-badge ${u.isBlocked ? 'blocked' : 'active'}">
                                    ${u.isBlocked ? 'Blocked' : 'Active'}
                                </span>
                            </td>
                            <td>
                                <button onclick="toggleBlock('${u.id}')" class="btn btn-small ${u.isBlocked ? 'btn-primary' : 'btn-secondary'}">
                                    ${u.isBlocked ? 'Unblock' : 'Block'}
                                </button>
                                <button onclick="deleteUser('${u.id}')" class="btn btn-small btn-danger">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

async function loadRides() {
    try {
        const response = await fetch('http://localhost:3000/api/admin/rides');
        const rides = await response.json();
        
        const ridesList = document.getElementById('ridesList');
        
        if (rides.length === 0) {
            ridesList.innerHTML = '<p class="info-msg">No rides found.</p>';
            return;
        }
        
        ridesList.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Driver</th>
                        <th>Route</th>
                        <th>Date & Time</th>
                        <th>Seats</th>
                        <th>Price</th>
                        <th>Bookings</th>
                        <th>Status</th>
                        <th>Type</th>
                    </tr>
                </thead>
                <tbody>
                    ${rides.map(r => `
                        <tr>
                            <td><strong>${r.driverName}</strong></td>
                            <td>${r.from} → ${r.to}</td>
                            <td>${r.date} ${r.time}</td>
                            <td>${r.availableSeats}/${r.seats}</td>
                            <td>₹${r.price}</td>
                            <td>${r.bookingsCount}</td>
                            <td>
                                <span class="status-badge ${r.status === 'active' ? 'active' : 'cancelled'}">
                                    ${r.status}
                                </span>
                            </td>
                            <td>${r.recurring ? '🔄 Recurring' : 'One-time'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
    } catch (error) {
        console.error('Error loading rides:', error);
    }
}

async function loadReports() {
    try {
        const response = await fetch('http://localhost:3000/api/reports');
        const reports = await response.json();
        
        const reportsList = document.getElementById('reportsList');
        
        if (reports.length === 0) {
            reportsList.innerHTML = '<p class="info-msg">No reports found.</p>';
            return;
        }
        
        reportsList.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Reporter</th>
                        <th>Reported User</th>
                        <th>Reason</th>
                        <th>Description</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${reports.map(r => `
                        <tr>
                            <td><strong>${r.reporterName}</strong></td>
                            <td><strong>${r.reportedName}</strong></td>
                            <td>${r.reason}</td>
                            <td>${r.description}</td>
                            <td>${new Date(r.createdAt).toLocaleDateString()}</td>
                            <td>
                                <span class="status-badge ${r.status === 'pending' ? 'pending' : 'resolved'}">
                                    ${r.status}
                                </span>
                            </td>
                            <td>
                                ${r.status === 'pending' ? `
                                    <button onclick="resolveReport('${r.id}')" class="btn btn-small btn-primary">Resolve</button>
                                ` : ''}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
    } catch (error) {
        console.error('Error loading reports:', error);
    }
}

async function toggleBlock(userId) {
    showConfirm('Are you sure you want to block/unblock this user?', async () => {
        try {
            const response = await fetch(`http://localhost:3000/api/admin/users/${userId}/block`, {
                method: 'PUT'
            });
            
            if (response.ok) {
                showToast('User status updated', 'success');
                loadUsers();
                loadStats();
            } else {
                showToast('Failed to update user status', 'error');
            }
        } catch (error) {
            showToast('Server error', 'error');
            console.error('Error:', error);
        }
    });
}

async function deleteUser(userId) {
    showConfirm('Are you sure you want to delete this user? This action cannot be undone!', async () => {
        try {
            const response = await fetch(`http://localhost:3000/api/admin/users/${userId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                showToast('User deleted successfully', 'success');
                loadUsers();
                loadStats();
            } else {
                showToast('Failed to delete user', 'error');
            }
        } catch (error) {
            showToast('Server error', 'error');
            console.error('Error:', error);
        }
    });
}

async function resolveReport(reportId) {
    try {
        const response = await fetch(`http://localhost:3000/api/admin/reports/${reportId}/resolve`, {
            method: 'PUT'
        });
        
        if (response.ok) {
            showToast('Report resolved', 'success');
            loadReports();
            loadStats();
        } else {
            showToast('Failed to resolve report', 'error');
        }
    } catch (error) {
        showToast('Server error', 'error');
        console.error('Error:', error);
    }
}

function showTab(tab) {
    const tabs = document.querySelectorAll('.tab');
    tabs[0].classList.toggle('active', tab === 'users');
    tabs[1].classList.toggle('active', tab === 'rides');
    tabs[2].classList.toggle('active', tab === 'reports');
    
    document.getElementById('usersTab').style.display = tab === 'users' ? 'block' : 'none';
    document.getElementById('ridesTab').style.display = tab === 'rides' ? 'block' : 'none';
    document.getElementById('reportsTab').style.display = tab === 'reports' ? 'block' : 'none';
    
    if (tab === 'users') loadUsers();
    if (tab === 'rides') loadRides();
    if (tab === 'reports') loadReports();
}

// Load initial data
loadStats();
loadUsers();
