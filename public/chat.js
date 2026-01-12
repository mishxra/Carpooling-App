const user = checkAuth();
let currentChatUser = null;
let messageRefreshInterval = null;

async function loadChats() {
    try {
        const response = await fetch(`http://localhost:3000/api/chats/${user.id}`);
        const chats = await response.json();
        
        const chatList = document.getElementById('chatList');
        
        if (chats.length === 0) {
            chatList.innerHTML = '<p class="info-msg">No messages yet. Book a ride to start chatting!</p>';
            return;
        }
        
        chatList.innerHTML = chats.map(chat => `
            <div class="chat-item ${chat.unreadCount > 0 ? 'unread' : ''}" onclick="openChat('${chat.userId}', '${chat.userName}', '${chat.userPic}', '${chat.rideInfo}')">
                <div class="chat-item-pic">${chat.userPic}</div>
                <div class="chat-item-content">
                    <div class="chat-item-header">
                        <h4>${chat.userName}</h4>
                        ${chat.unreadCount > 0 ? `<span class="chat-badge">${chat.unreadCount}</span>` : ''}
                    </div>
                    <p class="chat-item-ride">${chat.rideInfo}</p>
                    <p class="chat-item-last">${chat.lastMessage}</p>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading chats:', error);
    }
}

function openChat(userId, userName, userPic, rideInfo) {
    currentChatUser = userId;
    
    document.getElementById('chatPlaceholder').style.display = 'none';
    document.getElementById('chatWindow').style.display = 'flex';
    
    document.getElementById('chatUserPic').textContent = userPic;
    document.getElementById('chatUserName').textContent = userName;
    document.getElementById('chatRideInfo').textContent = rideInfo;
    
    loadMessages(userId);
    
    // Auto-refresh messages every 3 seconds
    if (messageRefreshInterval) {
        clearInterval(messageRefreshInterval);
    }
    messageRefreshInterval = setInterval(() => loadMessages(userId), 3000);
}

async function loadMessages(otherUserId) {
    try {
        const response = await fetch(`http://localhost:3000/api/messages/${user.id}/${otherUserId}`);
        const messages = await response.json();
        
        const chatMessages = document.getElementById('chatMessages');
        
        chatMessages.innerHTML = messages.map(msg => `
            <div class="message ${msg.senderId === user.id ? 'sent' : 'received'}">
                <div class="message-content">${msg.message}</div>
                <div class="message-time">${formatTime(msg.createdAt)}</div>
            </div>
        `).join('');
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Reload chat list to update unread counts
        loadChats();
        
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

document.getElementById('messageForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim();
    
    if (!message || !currentChatUser) return;
    
    try {
        const response = await fetch('http://localhost:3000/api/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                senderId: user.id,
                receiverId: currentChatUser,
                message
            })
        });
        
        if (response.ok) {
            messageInput.value = '';
            loadMessages(currentChatUser);
        } else {
            showToast('Failed to send message', 'error');
        }
    } catch (error) {
        showToast('Server error. Please try again.', 'error');
        console.error('Error:', error);
    }
});

function formatTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Load chats on page load
loadChats();

// Cleanup interval on page unload
window.addEventListener('beforeunload', () => {
    if (messageRefreshInterval) {
        clearInterval(messageRefreshInterval);
    }
});
