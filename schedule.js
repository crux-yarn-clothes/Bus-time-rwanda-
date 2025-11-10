document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const searchForm = document.querySelector('.search-card');
    const fromInput = searchForm.querySelector('input[placeholder*="From"]');
    const toInput = searchForm.querySelector('input[placeholder*="To"]');
    const clearButton = searchForm.querySelector('.btn-clear');
    const scheduleList = document.querySelector('.schedule-list');
    const scheduleItems = document.querySelectorAll('.schedule-item');

    // Available cities (for demo)
    const cities = ['Kigali', 'Musanze', 'Huye', 'Rubavu', 'Nyagatare', 'Rusizi'];

    // Search functionality
    function filterSchedules() {
        const fromValue = fromInput.value.toLowerCase().trim();
        const toValue = toInput.value.toLowerCase().trim();

        scheduleItems.forEach(item => {
            const fromCity = item.querySelector('.from').textContent.toLowerCase();
            const toCity = item.querySelector('.to').textContent.toLowerCase();

            const matchesFrom = !fromValue || fromCity.includes(fromValue);
            const matchesTo = !toValue || toCity.includes(toValue);

            item.style.display = matchesFrom && matchesTo ? 'flex' : 'none';
        });

        // Show/hide "no results" message
        let visibleItems = [...scheduleItems].filter(item => item.style.display !== 'none');
        updateNoResults(visibleItems.length === 0);
    }

    // Add "no results" message functionality
    function updateNoResults(show) {
        let noResults = document.querySelector('.no-results');
        if (show) {
            if (!noResults) {
                noResults = document.createElement('div');
                noResults.className = 'no-results';
                noResults.innerHTML = `
                    <div class="empty-state">
                        <div class="icon">🔍</div>
                        <h3>No routes found</h3>
                        <p>Try adjusting your search criteria</p>
                    </div>
                `;
                scheduleList.appendChild(noResults);
            }
        } else if (noResults) {
            noResults.remove();
        }
    }

    // Event listeners for search inputs
    fromInput.addEventListener('input', filterSchedules);
    toInput.addEventListener('input', filterSchedules);

    // Clear button functionality
    clearButton.addEventListener('click', () => {
        fromInput.value = '';
        toInput.value = '';
        filterSchedules();
    });

    // Add hover effects to schedule items
    scheduleItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
            this.style.transition = 'transform 0.2s ease';
        });

        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Add click handlers for book buttons
    const bookButtons = document.querySelectorAll('.btn-book');
    bookButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            const scheduleItem = this.closest('.schedule-item');
            const route = scheduleItem.querySelector('.route-names .main').textContent;
            const time = scheduleItem.querySelector('.grid-item:first-child .value').textContent;
            const seats = scheduleItem.querySelector('.grid-item:last-child .value').textContent;
            
            // Store selected route info in sessionStorage
            sessionStorage.setItem('selectedRoute', JSON.stringify({
                route: route,
                time: time,
                seats: seats
            }));
        });
    });

    // Add input validation and autocomplete
    function setupAutocomplete(input) {
        input.addEventListener('input', function() {
            const value = this.value.toLowerCase();
            const matches = cities.filter(city => 
                city.toLowerCase().startsWith(value)
            );

            // Remove existing suggestions
            const existingSuggestions = document.querySelector('.suggestions');
            if (existingSuggestions) {
                existingSuggestions.remove();
            }

            // Show suggestions if we have matches and user has typed something
            if (matches.length > 0 && value) {
                const suggestions = document.createElement('div');
                suggestions.className = 'suggestions';
                
                matches.forEach(city => {
                    const div = document.createElement('div');
                    div.className = 'suggestion-item';
                    div.textContent = city;
                    div.addEventListener('click', () => {
                        input.value = city;
                        suggestions.remove();
                        filterSchedules();
                    });
                    suggestions.appendChild(div);
                });

                input.parentNode.appendChild(suggestions);
            }
        });

        // Close suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-field')) {
                const suggestions = document.querySelector('.suggestions');
                if (suggestions) {
                    suggestions.remove();
                }
            }
        });
    }

    setupAutocomplete(fromInput);
    setupAutocomplete(toInput);

    // Add CSS for new elements
    const style = document.createElement('style');
    style.textContent = `
        .suggestions {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            margin-top: 4px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            z-index: 100;
        }

        .suggestion-item {
            padding: 8px 12px;
            cursor: pointer;
        }

        .suggestion-item:hover {
            background: #f3f4f6;
        }

        .empty-state {
            text-align: center;
            padding: 40px 20px;
            color: #6b7280;
        }

        .empty-state .icon {
            font-size: 32px;
            margin-bottom: 16px;
        }

        .empty-state h3 {
            margin: 0 0 8px;
            color: #111827;
            font-size: 16px;
        }

        .empty-state p {
            margin: 0;
            font-size: 14px;
        }

        .schedule-item {
            transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .schedule-item:hover {
            box-shadow: 0 8px 16px rgba(0,0,0,0.1);
        }
    `;
    document.head.appendChild(style);
});