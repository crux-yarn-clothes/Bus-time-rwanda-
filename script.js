// Wait for DOM to fully load
document.addEventListener('DOMContentLoaded', function() {
    
    // Search functionality
    const searchBox = document.querySelector('.search-box');
    const fromInput = searchBox.querySelector('input[placeholder*="From"]');
    const toInput = searchBox.querySelector('input[placeholder*="To"]');
    const searchButton = searchBox.querySelector('.search-button');

    // Available cities (for demo)
    const cities = ['Kigali', 'Musanze', 'Huye', 'Rubavu', 'Nyagatare', 'Rusizi'];

    // Simple search validation
    searchButton.addEventListener('click', function(e) {
        e.preventDefault();
        
        if (!fromInput.value || !toInput.value) {
            alert('Please enter both departure and destination cities');
            return;
        }

        // Validate if cities exist (simple demo)
        const fromCity = cities.find(city => city.toLowerCase() === fromInput.value.toLowerCase());
        const toCity = cities.find(city => city.toLowerCase() === toInput.value.toLowerCase());

        if (!fromCity || !toCity) {
            alert('Please enter valid city names');
            return;
        }

        if (fromCity === toCity) {
            alert('Departure and destination cities cannot be the same');
            return;
        }

        // If valid, redirect to schedule page (you can modify this)
        window.location.href = 'schedule.html';
    });

    // Navigation active state
    const navLinks = document.querySelectorAll('.nav-links a');
    const currentPage = window.location.pathname;

    navLinks.forEach(link => {
        if (currentPage.includes(link.getAttribute('href'))) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Popular routes interaction
    const routeCards = document.querySelectorAll('.route-card');
    
    routeCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.transition = 'transform 0.3s ease';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Statistics counter animation
    const valueElements = document.querySelectorAll('.value');
    
    function animateValue(element, start, end, duration) {
        const range = end - start;
        const increment = range / (duration / 16);
        let current = start;
        
        const timer = setInterval(function() {
            current += increment;
            if (current >= end) {
                current = end;
                clearInterval(timer);
            }
            
            // Handle different formats (150+, 24/7, regular numbers)
            if (element.textContent.includes('+')) {
                element.textContent = Math.floor(current) + '+';
            } else if (element.textContent.includes('/')) {
                element.textContent = '24/7';
            } else {
                element.textContent = Math.floor(current);
            }
        }, 16);
    }

    // Intersection Observer for statistics animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const finalValue = parseInt(element.textContent.replace(/[^0-9]/g, ''));
                animateValue(element, 0, finalValue, 2000);
                observer.unobserve(element);
            }
        });
    }, { threshold: 0.5 });

    valueElements.forEach(element => observer.observe(element));

    // Book Now button pulse animation
    const bookNowBtn = document.querySelector('.book-now');
    if (bookNowBtn) {
        setInterval(() => {
            bookNowBtn.classList.add('pulse');
            setTimeout(() => {
                bookNowBtn.classList.remove('pulse');
            }, 1000);
        }, 3000);
    }

    // Add smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    .pulse {
        animation: pulse 1s;
    }

    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }

    .route-card {
        transition: transform 0.3s ease;
    }

    .nav-links a.active {
        color: #2563eb;
        font-weight: 600;
    }

    .feature-card {
        transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .feature-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 20px rgba(0,0,0,0.1);
    }
`;
document.head.appendChild(style);