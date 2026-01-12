const API_URL = 'http://localhost:3000/api';

// Check authentication
function checkAuth() {
    const user = localStorage.getItem('user');
    if (!user && !window.location.pathname.endsWith('index.html') && !window.location.pathname.endsWith('/')) {
        window.location.href = 'index.html';
        return null;
    }
    return user ? JSON.parse(user) : null;
}

// Logout
function logout() {
    showConfirm('Are you sure you want to logout?', () => {
        localStorage.removeItem('user');
        showToast('Logged out successfully. See you soon! 👋', 'info', 2000);
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    });
}

// Display user name
function displayUserName() {
    const user = checkAuth();
    if (user) {
        const userNameEl = document.getElementById('userName');
        if (userNameEl) {
            userNameEl.textContent = `Hi, ${user.name}`;
        }
        updateNotificationBadge();
    }
}

async function updateNotificationBadge() {
    const user = checkAuth();
    if (!user) return;
    
    try {
        const response = await fetch(`http://localhost:3000/api/notifications/${user.id}`);
        const notifications = await response.json();
        const unreadCount = notifications.filter(n => !n.read).length;
        
        const badge = document.getElementById('notifBadge');
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'inline' : 'none';
        }
    } catch (error) {
        console.error('Error updating notification badge:', error);
    }
}

// Initialize
if (document.getElementById('userName')) {
    displayUserName();
}
