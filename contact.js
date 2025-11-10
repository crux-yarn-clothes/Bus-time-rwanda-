document.addEventListener('DOMContentLoaded', function() {
    // Form elements
    const contactForm = document.querySelector('.contact-form');
    const nameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');

    // Form validation
    function validateForm() {
        let isValid = true;
        const errors = {};

        // Name validation
        if (!nameInput.value.trim()) {
            errors.name = 'Name is required';
            isValid = false;
        }

        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailInput.value.trim() || !emailPattern.test(emailInput.value)) {
            errors.email = 'Please enter a valid email address';
            isValid = false;
        }

        // Subject validation
        if (!subjectInput.value.trim()) {
            errors.subject = 'Subject is required';
            isValid = false;
        }

        // Message validation
        if (!messageInput.value.trim()) {
            errors.message = 'Message is required';
            isValid = false;
        }

        return { isValid, errors };
    }

    // Show error message
    function showError(input, message) {
        const formGroup = input.closest('.form-group');
        let errorDiv = formGroup.querySelector('.error-message');
        
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            formGroup.appendChild(errorDiv);
        }
        
        errorDiv.textContent = message;
        input.classList.add('error');
    }

    // Clear error message
    function clearError(input) {
        const formGroup = input.closest('.form-group');
        const errorDiv = formGroup.querySelector('.error-message');
        if (errorDiv) {
            errorDiv.remove();
        }
        input.classList.remove('error');
    }

    // Form submission handler
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Clear all previous errors
        document.querySelectorAll('.error-message').forEach(err => err.remove());
        document.querySelectorAll('.error').forEach(input => input.classList.remove('error'));

        const { isValid, errors } = validateForm();

        if (!isValid) {
            // Show validation errors
            Object.keys(errors).forEach(key => {
                const input = document.getElementById(key);
                showError(input, errors[key]);
            });
            return;
        }

        // Show loading state
        const submitBtn = contactForm.querySelector('.btn-send');
        const originalBtnText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Show success message
            showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
            contactForm.reset();

        } catch (error) {
            showNotification('Failed to send message. Please try again.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    });

    // Input event listeners for real-time validation
    [nameInput, emailInput, subjectInput, messageInput].forEach(input => {
        input.addEventListener('input', () => clearError(input));
        input.addEventListener('blur', function() {
            if (!this.value.trim()) {
                showError(this, `${this.previousElementSibling.textContent.replace(':', '')} is required`);
            }
        });
    });

    // Notification system
    function showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${type === 'success' ? '✓' : '⚠'}</span>
                <span class="notification-message">${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Slide in animation
        setTimeout(() => notification.classList.add('show'), 10);

        // Auto dismiss after 5 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }

    // Location cards hover effect
    const locationCards = document.querySelectorAll('.location-card');
    locationCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Add CSS for notifications and animations
    const style = document.createElement('style');
    style.textContent = `
        .error-message {
            color: #dc2626;
            font-size: 0.875rem;
            margin-top: 0.25rem;
        }

        .form-group input.error,
        .form-group textarea.error {
            border-color: #dc2626;
        }

        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 16px 24px;
            border-radius: 8px;
            background: white;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transform: translateX(120%);
            transition: transform 0.3s ease;
            z-index: 1000;
        }

        .notification.show {
            transform: translateX(0);
        }

        .notification.success {
            border-left: 4px solid #12a94a;
        }

        .notification.error {
            border-left: 4px solid #dc2626;
        }

        .notification-content {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .notification-icon {
            font-size: 1.25rem;
        }

        .success .notification-icon {
            color: #12a94a;
        }

        .error .notification-icon {
            color: #dc2626;
        }

        .location-card {
            transition: transform 0.3s ease;
        }

        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px); }
            75% { transform: translateX(4px); }
        }

        .form-group input.error:focus,
        .form-group textarea.error:focus {
            animation: shake 0.3s ease-in-out;
        }
    `;
    document.head.appendChild(style);
});