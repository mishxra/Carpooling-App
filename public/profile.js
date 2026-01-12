const user = checkAuth();

const profilePics = ['👤', '👨', '👩', '🧑', '👨‍💼', '👩‍💼', '👨‍🎓', '👩‍🎓', '🧔', '👱'];
let currentPicIndex = 0;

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

async function loadProfile() {
    try {
        const response = await fetch(`http://localhost:3000/api/users/${user.id}`);
        const userData = await response.json();
        
        document.getElementById('profileName').textContent = userData.name;
        document.getElementById('profileEmail').textContent = userData.email;
        document.getElementById('name').value = userData.name;
        document.getElementById('phone').value = userData.phone;
        document.getElementById('bio').value = userData.bio || '';
        document.getElementById('music').checked = userData.preferences?.music || false;
        document.getElementById('smoking').checked = userData.preferences?.smoking || false;
        document.getElementById('pets').checked = userData.preferences?.pets || false;
        
        // Profile picture
        if (userData.profilePicture) {
            const picDisplay = document.getElementById('profilePicDisplay');
            // Check if it's a URL (uploaded photo) or emoji
            if (userData.profilePicture.startsWith('http') || userData.profilePicture.startsWith('/uploads/')) {
                picDisplay.innerHTML = `<img src="${userData.profilePicture}" alt="Profile" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">`;
            } else {
                picDisplay.textContent = userData.profilePicture;
                currentPicIndex = profilePics.indexOf(userData.profilePicture);
            }
        }
        
        // Rating
        updateRatingDisplay(userData.rating, userData.reviewCount);
        
        // Green Score
        document.getElementById('greenScore').textContent = `${userData.greenScore || 0} kg`;
        document.getElementById('ridesOffered').textContent = userData.ridesOffered || 0;
        
        // Badges
        displayBadges(userData.badges || []);
        
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

function displayBadges(userBadges) {
    const container = document.getElementById('badgesContainer');
    
    if (userBadges.length === 0) {
        container.innerHTML = '<p class="info-msg">No badges earned yet. Keep riding!</p>';
        return;
    }
    
    const badgeHTML = userBadges.map(badgeId => {
        const badge = BADGES.find(b => b.id === badgeId);
        if (!badge) return '';
        return `
            <div class="badge-card">
                <div class="badge-icon">${badge.icon}</div>
                <div class="badge-name">${badge.name}</div>
                <div class="badge-description">${badge.description}</div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = badgeHTML;
}

function updateRatingDisplay(rating, count) {
    const stars = '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
    document.getElementById('ratingStars').textContent = stars;
    document.getElementById('ratingText').textContent = `(${count} reviews)`;
}

function changeProfilePic() {
    currentPicIndex = (currentPicIndex + 1) % profilePics.length;
    document.getElementById('profilePicDisplay').textContent = profilePics[currentPicIndex];
}

async function handlePhotoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showToast('Please select an image file', 'error');
        return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showToast('Image size should be less than 5MB', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('userId', user.id);
    
    try {
        showToast('Uploading photo...', 'info');
        
        const response = await fetch('http://localhost:3000/api/upload-photo', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Update profile picture display
            const picDisplay = document.getElementById('profilePicDisplay');
            picDisplay.innerHTML = `<img src="${data.photoUrl}" alt="Profile" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">`;
            
            // Update user in localStorage
            const updatedUser = { ...user, profilePicture: data.photoUrl };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            
            showToast('Photo uploaded successfully! ✓', 'success');
        } else {
            showToast(data.error || 'Failed to upload photo', 'error');
        }
    } catch (error) {
        showToast('Server error. Please try again.', 'error');
        console.error('Error uploading photo:', error);
    }
    
    // Reset input
    event.target.value = '';
}

document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const bio = document.getElementById('bio').value;
    
    // Get current profile picture (could be URL or emoji)
    const picDisplay = document.getElementById('profilePicDisplay');
    let profilePicture;
    const imgTag = picDisplay.querySelector('img');
    if (imgTag) {
        profilePicture = imgTag.src.replace(window.location.origin, '');
    } else {
        profilePicture = picDisplay.textContent;
    }
    
    const preferences = {
        music: document.getElementById('music').checked,
        smoking: document.getElementById('smoking').checked,
        pets: document.getElementById('pets').checked
    };
    
    try {
        const response = await fetch(`http://localhost:3000/api/users/${user.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, phone, bio, profilePicture, preferences })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Update localStorage
            const updatedUser = { ...user, ...data.user };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            
            showToast('Profile updated successfully! ✓', 'success');
            document.getElementById('successMsg').textContent = 'Profile updated successfully!';
            setTimeout(() => {
                document.getElementById('successMsg').textContent = '';
            }, 3000);
        } else {
            showToast('Failed to update profile', 'error');
        }
    } catch (error) {
        showToast('Server error. Please try again.', 'error');
        console.error('Error updating profile:', error);
    }
});

function showTab(tab) {
    const tabs = document.querySelectorAll('.tab');
    tabs[0].classList.toggle('active', tab === 'info');
    tabs[1].classList.toggle('active', tab === 'reviews');
    
    document.getElementById('infoTab').style.display = tab === 'info' ? 'block' : 'none';
    document.getElementById('reviewsTab').style.display = tab === 'reviews' ? 'block' : 'none';
    
    if (tab === 'reviews') {
        loadReviews();
    }
}

async function loadReviews() {
    try {
        const response = await fetch(`http://localhost:3000/api/reviews/${user.id}`);
        const reviews = await response.json();
        
        const reviewsList = document.getElementById('reviewsList');
        
        if (reviews.length === 0) {
            reviewsList.innerHTML = '<p class="info-msg">No reviews yet.</p>';
            return;
        }
        
        reviewsList.innerHTML = reviews.map(review => `
            <div class="review-card">
                <div class="review-header">
                    <strong>${review.reviewerName}</strong>
                    <span class="review-rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                </div>
                <p class="review-comment">${review.comment || 'No comment'}</p>
                <p class="review-date">${new Date(review.createdAt).toLocaleDateString()}</p>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
}

loadProfile();
