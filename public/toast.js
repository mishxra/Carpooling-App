// Toast Notification System
let toastContainer = null;

function initToast() {
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        document.body.appendChild(toastContainer);
    }
}

function showToast(message, type = 'info', duration = 3000) {
    initToast();
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = {
        'success': '✓',
        'error': '✕',
        'warning': '⚠',
        'info': 'ℹ'
    }[type] || 'ℹ';
    
    toast.innerHTML = `
        <div class="toast-icon">${icon}</div>
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// Confirmation dialog replacement
function showConfirm(message, onConfirm, onCancel) {
    initToast();
    
    const modal = document.createElement('div');
    modal.className = 'confirm-modal';
    modal.innerHTML = `
        <div class="confirm-overlay"></div>
        <div class="confirm-box">
            <div class="confirm-icon">?</div>
            <div class="confirm-message">${message}</div>
            <div class="confirm-buttons">
                <button class="btn btn-secondary confirm-btn-cancel">Cancel</button>
                <button class="btn btn-primary confirm-btn-ok">OK</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);
    
    const cleanup = () => {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    };
    
    modal.querySelector('.confirm-btn-ok').onclick = () => {
        cleanup();
        if (onConfirm) onConfirm();
    };
    
    modal.querySelector('.confirm-btn-cancel').onclick = () => {
        cleanup();
        if (onCancel) onCancel();
    };
    
    modal.querySelector('.confirm-overlay').onclick = cleanup;
}

// Star Rating Modal
function showStarRating(message, onSubmit, onCancel) {
    initToast();
    
    const modal = document.createElement('div');
    modal.className = 'confirm-modal';
    modal.innerHTML = `
        <div class="confirm-overlay"></div>
        <div class="confirm-box">
            <div class="confirm-message">${message}</div>
            <div class="star-rating-input">
                <span class="star" data-rating="1">☆</span>
                <span class="star" data-rating="2">☆</span>
                <span class="star" data-rating="3">☆</span>
                <span class="star" data-rating="4">☆</span>
                <span class="star" data-rating="5">☆</span>
            </div>
            <div class="confirm-buttons">
                <button class="btn btn-secondary confirm-btn-cancel">Cancel</button>
                <button class="btn btn-primary confirm-btn-ok" disabled>Submit</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);
    
    let selectedRating = 0;
    const stars = modal.querySelectorAll('.star');
    const submitBtn = modal.querySelector('.confirm-btn-ok');
    
    // Star hover effect
    stars.forEach((star, index) => {
        star.addEventListener('mouseenter', () => {
            stars.forEach((s, i) => {
                s.textContent = i <= index ? '★' : '☆';
            });
        });
        
        star.addEventListener('click', () => {
            selectedRating = index + 1;
            stars.forEach((s, i) => {
                s.classList.toggle('selected', i <= index);
            });
            submitBtn.disabled = false;
        });
    });
    
    // Reset on mouse leave
    modal.querySelector('.star-rating-input').addEventListener('mouseleave', () => {
        stars.forEach((s, i) => {
            s.textContent = i < selectedRating ? '★' : '☆';
        });
    });
    
    const cleanup = () => {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    };
    
    submitBtn.onclick = () => {
        if (selectedRating > 0) {
            cleanup();
            if (onSubmit) onSubmit(selectedRating);
        }
    };
    
    modal.querySelector('.confirm-btn-cancel').onclick = () => {
        cleanup();
        if (onCancel) onCancel();
    };
    
    modal.querySelector('.confirm-overlay').onclick = cleanup;
}
// Prompt dialog replacement
function showPrompt(message, defaultValue = '', onSubmit, onCancel) {
    initToast();
    
    const modal = document.createElement('div');
    modal.className = 'confirm-modal';
    modal.innerHTML = `
        <div class="confirm-overlay"></div>
        <div class="confirm-box">
            <div class="confirm-message">${message}</div>
            <input type="text" class="prompt-input" value="${defaultValue}" placeholder="Enter text...">
            <div class="confirm-buttons">
                <button class="btn btn-secondary confirm-btn-cancel">Cancel</button>
                <button class="btn btn-primary confirm-btn-ok">Submit</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);
    
    const input = modal.querySelector('.prompt-input');
    input.focus();
    
    const cleanup = () => {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    };
    
    const submit = () => {
        const value = input.value.trim();
        if (value) {
            cleanup();
            if (onSubmit) onSubmit(value);
        } else {
            input.style.borderColor = '#e74c3c';
            input.placeholder = 'This field is required';
        }
    };
    
    modal.querySelector('.confirm-btn-ok').onclick = submit;
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') submit();
    });
    
    modal.querySelector('.confirm-btn-cancel').onclick = () => {
        cleanup();
        if (onCancel) onCancel();
    };
    
    modal.querySelector('.confirm-overlay').onclick = cleanup;
}
