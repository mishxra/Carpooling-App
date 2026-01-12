const user = checkAuth();

async function loadNotifications() {
    try {
        const response = await fetch(`http://localhost:3000/api/notifications/${user.id}`);
        const notifications = await response.json();
        
        const notificationsList = document.getElementById('notificationsList');
        
        if (notifications.length === 0) {
            notificationsList.innerHTML = '<p class="info-msg">No notifications yet.</p>';
            return;
        }
        
        notificationsList.innerHTML = notifications.map(notif => `
            <div class="notification-card ${notif.read ? 'read' : 'unread'}" onclick="markAsRead('${notif.id}')">
                <div class="notification-icon">${notif.read ? '📭' : '📬'}</div>
                <div class="notification-content">
                    <h4>${notif.title}</h4>
                    <p>${notif.message}</p>
                    <span class="notification-time">${formatTime(notif.createdAt)}</span>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading notifications:', error);
    }
}

async function markAsRead(notificationId) {
    try {
        await fetch(`http://localhost:3000/api/notifications/${notificationId}/read`, {
            method: 'PUT'
        });
        loadNotifications();
        updateNotificationBadge();
    } catch (error) {
        console.error('Error marking notification as read:', error);
    }
}

async function markAllRead() {
    try {
        await fetch(`http://localhost:3000/api/notifications/${user.id}/read-all`, {
            method: 'PUT'
        });
        loadNotifications();
        updateNotificationBadge();
    } catch (error) {
        console.error('Error marking all as read:', error);
    }
}

function formatTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

async function updateNotificationBadge() {
    // This function can be called from other pages too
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

loadNotifications();
