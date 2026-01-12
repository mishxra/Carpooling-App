const user = checkAuth();

// Get reported user from URL params
const urlParams = new URLSearchParams(window.location.search);
const reportedUserId = urlParams.get('userId');
const reportedUserName = urlParams.get('userName');

if (!reportedUserId) {
    showToast('Invalid user to report', 'error');
    setTimeout(() => window.history.back(), 2000);
}

document.getElementById('reportedUserName').value = reportedUserName || 'Unknown User';

document.getElementById('reportForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const reason = document.getElementById('reason').value;
    const description = document.getElementById('description').value;
    
    try {
        const response = await fetch('http://localhost:3000/api/reports', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                reporterId: user.id,
                reportedUserId,
                reason,
                description
            })
        });
        
        if (response.ok) {
            showToast('Report submitted successfully. Our team will review it.', 'success');
            setTimeout(() => window.history.back(), 2000);
        } else {
            showToast('Failed to submit report', 'error');
        }
    } catch (error) {
        showToast('Server error. Please try again.', 'error');
        console.error('Error:', error);
    }
});
