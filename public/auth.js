// Switch between login and register forms
function showLogin() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    document.querySelectorAll('.tab')[0].classList.add('active');
    document.querySelectorAll('.tab')[1].classList.remove('active');
}

function showRegister() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    document.querySelectorAll('.tab')[0].classList.remove('active');
    document.querySelectorAll('.tab')[1].classList.add('active');
}

// Login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorEl = document.getElementById('loginError');
    
    try {
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('user', JSON.stringify(data.user));
            showToast('Login successful! Welcome back 👋', 'success', 1500);
            setTimeout(() => {
                window.location.href = 'home.html';
            }, 1000);
        } else {
            errorEl.textContent = data.error || 'Login failed';
            showToast(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        errorEl.textContent = 'Server error. Please make sure the server is running.';
        showToast('Server error. Please make sure the server is running.', 'error');
        console.error('Error:', error);
    }
});

// Register
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;
    const errorEl = document.getElementById('registerError');
    
    try {
        const response = await fetch('http://localhost:3000/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, phone, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('user', JSON.stringify(data.user));
            showToast('Account created successfully! 🎉', 'success', 1500);
            setTimeout(() => {
                window.location.href = 'home.html';
            }, 1000);
        } else {
            errorEl.textContent = data.error || 'Registration failed';
            showToast(data.error || 'Registration failed', 'error');
        }
    } catch (error) {
        errorEl.textContent = 'Server error. Please make sure the server is running.';
        showToast('Server error. Please make sure the server is running.', 'error');
        console.error('Error:', error);
    }
});
