document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const emailField = document.querySelector('.confirm-sub strong');
    const detailRows = document.querySelectorAll('.detail-row');
    const seatsElement = detailRows[4].querySelector('dd');
    const priceElement = document.querySelector('.price');
    const actionButtons = document.querySelectorAll('.actions .btn');
    
    function formatPrice(amount) {
        return `${Number(amount).toLocaleString()} RWF`;
    }

    function animateNumber(element, start, end, duration = 1000) {
        if (!element) return;
        
        const increment = (end - start) / (duration / 16);
        let current = start;
        
        const animate = () => {
            current += increment;
            if (increment > 0 ? current >= end : current <= end) {
                element.textContent = Math.round(end);
                return;
            }
            element.textContent = Math.round(current);
            requestAnimationFrame(animate);
        };
        
        animate();
    }

    function loadBookingDetails() {
        try {
            const booking = JSON.parse(localStorage.getItem('currentBooking')) || {
                email: 'user@example.com',
                bookingId: 'b' + Date.now(),
                seats: 1,
                total: 3000
            };

            // Update email
            emailField.textContent = booking.email;

            // Update booking ID if it exists in data
            if (booking.bookingId) {
                detailRows[0].querySelector('dd').textContent = booking.bookingId;
            }

            // Animate seats counter
            const targetSeats = parseInt(booking.seats) || 1;
            seatsElement.textContent = '0';
            animateNumber(seatsElement, 0, targetSeats);

            // Update total price
            const total = booking.total || targetSeats * 3000;
            priceElement.innerHTML = `${formatPrice(total)} <span class="currency">RWF</span>`;

            return true;
        } catch (err) {
            console.error('Error loading booking:', err);
            return false;
        }
    }

    // Add hover effects to action buttons
    actionButtons.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            btn.style.transform = 'translateY(-2px)';
            btn.style.transition = 'all 0.2s ease';
            btn.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
            btn.style.boxShadow = '';
        });

        // Handle navigation with booking data persistence
        btn.addEventListener('click', (e) => {
            if (e.ctrlKey || e.metaKey) return; // Allow new tab behavior
            
            e.preventDefault();
            const href = btn.getAttribute('href');
            
            // Store relevant booking data for destination page
            if (href === 'notification.html') {
                try {
                    const booking = JSON.parse(localStorage.getItem('currentBooking'));
                    if (booking) {
                        sessionStorage.setItem('notificationBooking', JSON.stringify(booking));
                    }
                } catch {}
            }

            // Small delay for visual feedback
            btn.style.transform = 'translateY(1px)';
            setTimeout(() => {
                window.location.href = href;
            }, 150);
        });
    });

    // Initialize page
    loadBookingDetails();

    // Cleanup booking data after 5 minutes
    setTimeout(() => {
        localStorage.removeItem('currentBooking');
    }, 5 * 60 * 1000);

    // Add copy functionality to booking ID
    const bookingIdElement = detailRows[0].querySelector('dd');
    if (bookingIdElement) {
        bookingIdElement.style.cursor = 'pointer';
        bookingIdElement.title = 'Click to copy booking ID';
        bookingIdElement.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(bookingIdElement.textContent);
                showToast('Booking ID copied!');
            } catch {
                showToast('Failed to copy', 'error');
            }
        });
    }

    // Toast notification helper
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        Object.assign(toast.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 24px',
            background: type === 'success' ? '#0b6623' : '#8b1e1e',
            color: 'white',
            borderRadius: '8px',
            zIndex: 1000,
            opacity: 0,
            transition: 'opacity 0.3s ease'
        });

        document.body.appendChild(toast);
        requestAnimationFrame(() => toast.style.opacity = '1');
        
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
});