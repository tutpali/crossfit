// ============================================
// WOD Archive - Application Logic
// ============================================

// Global state
let workouts = [];
let favorites = new Set();
let currentTab = 'browse';
let currentFilters = {
    program: 'all',
    year: 'all',
    sort: 'newest'
};
let currentPage = 1;
const workoutsPerPage = 12;
let searchTerm = '';
let currentCalendarMonth = new Date();
let currentWorkoutId = null;

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing WOD Archive...');

    // Load favorites from localStorage
    loadFavorites();

    // Load dark mode preference
    loadDarkMode();

    // Initialize event listeners
    initEventListeners();

    // Load workout data
    loadWorkouts();
});

// ============================================
// Data Loading
// ============================================

async function loadWorkouts() {
    const heroContainer = document.getElementById('todaysWorkout');

    try {
        console.log('Loading workouts...');
        const response = await fetch('workouts.json');

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        workouts = await response.json();
        console.log(`Loaded ${workouts.length} workouts successfully!`);

        // Validate we got workouts
        if (!workouts || workouts.length === 0) {
            throw new Error('No workouts found in JSON file');
        }

        // Update total count
        document.getElementById('totalWorkouts').textContent = workouts.length.toLocaleString();

        // Display today's workout
        displayTodaysWorkout();

        // Display browse list
        displayWorkouts();

        // Update favorites count
        updateFavoritesCount();

    } catch (error) {
        console.error('Error loading workouts:', error);

        // Show error in hero section instead of alert
        heroContainer.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--color-danger);">
                <h3>Failed to load workouts</h3>
                <p>Error: ${error.message}</p>
                <p style="font-size: 0.9rem; margin-top: 1rem;">
                    Make sure you're running a local server (not opening the file directly).
                </p>
                <button class="btn-primary" onclick="location.reload()" style="margin-top: 1rem;">
                    Retry
                </button>
            </div>
        `;

        // Also show in browse section
        const workoutList = document.getElementById('workoutList');
        if (workoutList) {
            workoutList.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">⚠️</span>
                    <h3>Failed to load workouts</h3>
                    <p>Please refresh the page or check the browser console for details.</p>
                </div>
            `;
        }
    }
}

// ============================================
// LocalStorage Functions
// ============================================

function loadFavorites() {
    const saved = localStorage.getItem('wodFavorites');
    if (saved) {
        favorites = new Set(JSON.parse(saved));
    }
}

function saveFavorites() {
    localStorage.setItem('wodFavorites', JSON.stringify([...favorites]));
}

function loadDarkMode() {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    if (darkMode) {
        document.body.classList.add('dark-mode');
        updateDarkModeIcon();
    }
}

function saveDarkMode(enabled) {
    localStorage.setItem('darkMode', enabled);
}

// ============================================
// Event Listeners
// ============================================

function initEventListeners() {
    // Dark mode toggle
    document.getElementById('darkModeToggle').addEventListener('click', toggleDarkMode);

    // Random workout button
    document.getElementById('randomWorkoutBtn').addEventListener('click', showRandomWorkout);

    // Program filter pills in hero
    document.querySelectorAll('.program-pill').forEach(pill => {
        pill.addEventListener('click', (e) => {
            const program = e.target.dataset.program;
            filterHeroWorkout(program);
        });
    });

    // Tab navigation
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = e.target.closest('.tab').dataset.tab;
            switchTab(tabName);
        });
    });

    // Browse filters
    document.getElementById('programFilter').addEventListener('change', (e) => {
        currentFilters.program = e.target.value;
        currentPage = 1;
        displayWorkouts();
    });

    document.getElementById('yearFilter').addEventListener('change', (e) => {
        currentFilters.year = e.target.value;
        currentPage = 1;
        displayWorkouts();
    });

    document.getElementById('sortOrder').addEventListener('change', (e) => {
        currentFilters.sort = e.target.value;
        currentPage = 1;
        displayWorkouts();
    });

    // Load more button
    document.getElementById('loadMoreBtn').addEventListener('click', () => {
        currentPage++;
        displayWorkouts(true);
    });

    // Search
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', debounce((e) => {
        searchTerm = e.target.value.trim();
        performSearch();

        // Show/hide clear button
        const clearBtn = document.getElementById('clearSearch');
        clearBtn.style.display = searchTerm ? 'block' : 'none';
    }, 300));

    document.getElementById('clearSearch').addEventListener('click', () => {
        searchInput.value = '';
        searchTerm = '';
        performSearch();
        document.getElementById('clearSearch').style.display = 'none';
    });

    // Quick filter buttons
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const term = e.target.dataset.search;
            searchInput.value = term;
            searchTerm = term;
            performSearch();
            document.getElementById('clearSearch').style.display = 'block';
        });
    });

    // Export favorites
    document.getElementById('exportFavorites').addEventListener('click', exportFavorites);

    // Calendar navigation
    document.getElementById('prevMonth').addEventListener('click', () => {
        currentCalendarMonth.setMonth(currentCalendarMonth.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        currentCalendarMonth.setMonth(currentCalendarMonth.getMonth() + 1);
        renderCalendar();
    });

    // Modal
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', closeModal);
    document.getElementById('modalPrint').addEventListener('click', printWorkout);
    document.getElementById('modalShare').addEventListener('click', shareWorkout);
    document.getElementById('modalFavorite').addEventListener('click', toggleModalFavorite);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });

    // Initialize timers
    initTimerListeners();
}

// ============================================
// Dark Mode
// ============================================

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    saveDarkMode(isDark);
    updateDarkModeIcon();
}

function updateDarkModeIcon() {
    const icon = document.querySelector('#darkModeToggle .icon');
    const isDark = document.body.classList.contains('dark-mode');
    icon.textContent = isDark ? '🌙' : '☀';
}

// ============================================
// Today's Workout / Hero Section
// ============================================

function displayTodaysWorkout(program = 'all') {
    const container = document.getElementById('todaysWorkout');

    if (workouts.length === 0) {
        return;
    }

    const today = new Date();
    const todayStr = formatDate(today);

    // Find today's workout or most recent
    let workout = workouts.find(w => w.date === todayStr);

    if (!workout) {
        // Get most recent workout
        const sorted = [...workouts].sort((a, b) => b.date.localeCompare(a.date));
        workout = sorted[0];
    }

    // Filter by program if specified
    if (program !== 'all') {
        const filtered = workouts.filter(w => w.program === program);
        const sorted = filtered.sort((a, b) => b.date.localeCompare(a.date));
        workout = sorted[0] || workout;
    }

    container.innerHTML = renderWorkoutCardLarge(workout);

    // Add click handler to the container (which now has the workout card)
    const workoutCard = container.firstElementChild;
    if (workoutCard) {
        workoutCard.addEventListener('click', (e) => {
            // Don't open modal if clicking on favorite button
            if (!e.target.classList.contains('favorite-btn')) {
                openWorkoutModal(workout);
            }
        });
    }

    // Add favorite button handler
    const favBtn = container.querySelector('.favorite-btn');
    if (favBtn) {
        favBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(workout.id);
        });
    }
}

function filterHeroWorkout(program) {
    // Update active pill
    document.querySelectorAll('.program-pill').forEach(pill => {
        pill.classList.toggle('active', pill.dataset.program === program);
    });

    displayTodaysWorkout(program);
}

// ============================================
// Browse Workouts
// ============================================

function displayWorkouts(append = false) {
    const container = document.getElementById('workoutList');
    const filtered = getFilteredWorkouts();

    // Calculate pagination
    const startIdx = append ? (currentPage - 1) * workoutsPerPage : 0;
    const endIdx = currentPage * workoutsPerPage;
    const paginated = filtered.slice(startIdx, endIdx);

    // Update results count
    document.getElementById('resultsCount').textContent =
        `Showing ${Math.min(endIdx, filtered.length)} of ${filtered.length} workouts`;

    // Render workouts
    const html = paginated.map(w => renderWorkoutCard(w)).join('');

    if (append) {
        container.innerHTML += html;
    } else {
        container.innerHTML = html;
    }

    // Add click handlers
    addWorkoutCardHandlers(container);

    // Show/hide load more button
    const loadMoreContainer = document.getElementById('loadMoreContainer');
    loadMoreContainer.style.display = endIdx < filtered.length ? 'block' : 'none';
}

function getFilteredWorkouts() {
    let filtered = [...workouts];

    // Program filter
    if (currentFilters.program !== 'all') {
        filtered = filtered.filter(w => w.program === currentFilters.program);
    }

    // Year filter
    if (currentFilters.year !== 'all') {
        filtered = filtered.filter(w => w.date.startsWith(currentFilters.year));
    }

    // Sort
    filtered.sort((a, b) => {
        if (currentFilters.sort === 'newest') {
            return b.date.localeCompare(a.date);
        } else {
            return a.date.localeCompare(b.date);
        }
    });

    return filtered;
}

// ============================================
// Search
// ============================================

function performSearch() {
    const container = document.getElementById('searchResults');
    const countEl = document.getElementById('searchResultsCount');

    if (!searchTerm) {
        container.innerHTML = '';
        countEl.textContent = 'Enter a search term to find workouts';
        return;
    }

    const results = searchWorkouts(searchTerm);

    countEl.textContent = `Found ${results.length} workout${results.length !== 1 ? 's' : ''}`;

    if (results.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🔍</span>
                <h3>No Results Found</h3>
                <p>Try different keywords or check your spelling</p>
            </div>
        `;
        return;
    }

    container.innerHTML = results.map(w => renderWorkoutCard(w)).join('');
    addWorkoutCardHandlers(container);
}

function searchWorkouts(term) {
    const lowerTerm = term.toLowerCase();
    return workouts.filter(w => {
        return w.content.toLowerCase().includes(lowerTerm) ||
               w.program.toLowerCase().includes(lowerTerm) ||
               w.date.includes(lowerTerm);
    });
}

// ============================================
// Favorites
// ============================================

function toggleFavorite(id) {
    if (favorites.has(id)) {
        favorites.delete(id);
    } else {
        favorites.add(id);
    }

    saveFavorites();
    updateFavoritesCount();
    updateFavoriteButtons(id);

    // Refresh favorites tab if active
    if (currentTab === 'favorites') {
        displayFavorites();
    }
}

function updateFavoriteButtons(id) {
    document.querySelectorAll(`[data-workout-id="${id}"] .favorite-btn`).forEach(btn => {
        btn.classList.toggle('active', favorites.has(id));
    });
}

function updateFavoritesCount() {
    document.getElementById('favoriteCount').textContent = favorites.size;
}

function displayFavorites() {
    const container = document.getElementById('favoritesList');
    const countEl = document.getElementById('favoritesCount');
    const exportBtn = document.getElementById('exportFavorites');

    const favoriteWorkouts = workouts.filter(w => favorites.has(w.id));

    countEl.textContent = `${favoriteWorkouts.length} favorite workout${favoriteWorkouts.length !== 1 ? 's' : ''}`;
    exportBtn.style.display = favoriteWorkouts.length > 0 ? 'inline-flex' : 'none';

    if (favoriteWorkouts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">⭐</span>
                <h3>No Favorites Yet</h3>
                <p>Click the star icon on any workout to save it to your favorites</p>
            </div>
        `;
        return;
    }

    // Sort by date (newest first)
    favoriteWorkouts.sort((a, b) => b.date.localeCompare(a.date));

    container.innerHTML = favoriteWorkouts.map(w => renderWorkoutCard(w)).join('');
    addWorkoutCardHandlers(container);
}

function exportFavorites() {
    const favoriteWorkouts = workouts.filter(w => favorites.has(w.id));

    if (favoriteWorkouts.length === 0) {
        alert('No favorites to export');
        return;
    }

    // Create text export
    let text = 'WOD ARCHIVE - FAVORITE WORKOUTS\n';
    text += '='.repeat(50) + '\n\n';

    favoriteWorkouts.forEach(workout => {
        text += `Date: ${formatDateDisplay(workout.date)}\n`;
        text += `Program: ${formatProgram(workout.program)}\n`;
        text += `URL: ${workout.url}\n`;
        text += '-'.repeat(50) + '\n';
        text += workout.content + '\n';
        text += '='.repeat(50) + '\n\n';
    });

    // Download as text file
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wod-favorites-${formatDate(new Date())}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// ============================================
// Calendar
// ============================================

function renderCalendar() {
    const year = currentCalendarMonth.getFullYear();
    const month = currentCalendarMonth.getMonth();

    // Update title
    const monthName = currentCalendarMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
    document.getElementById('calendarTitle').textContent = monthName;

    const container = document.getElementById('calendarGrid');

    // Get workouts for this month
    const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
    const monthWorkouts = workouts.filter(w => w.date.startsWith(monthStr));

    // Build calendar grid
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let html = '';

    // Add day headers
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayNames.forEach(name => {
        html += `<div style="text-align: center; font-weight: 700; padding: 0.5rem; color: var(--color-text);">${name}</div>`;
    });

    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
        html += '<div class="calendar-day empty"></div>';
    }

    // Add days
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayWorkouts = monthWorkouts.filter(w => w.date === dateStr);

        const hasWorkout = dayWorkouts.length > 0;
        const programs = new Set(dayWorkouts.map(w => w.program));

        html += `
            <div class="calendar-day ${hasWorkout ? 'has-workout' : 'empty'}" data-date="${dateStr}">
                <div class="calendar-day-number">${day}</div>
                ${hasWorkout ? `
                    <div class="calendar-day-dots">
                        ${programs.has('athlete_program') ? '<div class="calendar-dot athlete"></div>' : ''}
                        ${programs.has('masters') ? '<div class="calendar-dot masters"></div>' : ''}
                        ${programs.has('athlete_weightlifting') ? '<div class="calendar-dot weightlifting"></div>' : ''}
                    </div>
                ` : ''}
            </div>
        `;
    }

    container.innerHTML = html;

    // Add click handlers
    container.querySelectorAll('.calendar-day.has-workout').forEach(day => {
        day.addEventListener('click', () => {
            const date = day.dataset.date;
            const workout = workouts.find(w => w.date === date);
            if (workout) {
                openWorkoutModal(workout);
            }
        });
    });
}

// ============================================
// Modal
// ============================================

function openWorkoutModal(workout) {
    currentWorkoutId = workout.id;

    const modal = document.getElementById('workoutModal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');
    const favoriteBtn = document.getElementById('modalFavorite');

    title.textContent = formatDateDisplay(workout.date);

    body.innerHTML = `
        <div class="workout-detail-header">
            <div class="workout-detail-meta">
                <span class="workout-program ${workout.program}">${formatProgram(workout.program)}</span>
                <span>${formatDateDisplay(workout.date)}</span>
            </div>
            <a href="${workout.url}" target="_blank" rel="noopener">View Original →</a>
        </div>
        <div class="workout-detail-content">${workout.content}</div>
    `;

    // Update favorite button
    favoriteBtn.querySelector('.icon').textContent = favorites.has(workout.id) ? '★' : '⭐';

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('workoutModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
    currentWorkoutId = null;
}

function toggleModalFavorite() {
    if (currentWorkoutId !== null) {
        toggleFavorite(currentWorkoutId);
        const btn = document.getElementById('modalFavorite');
        btn.querySelector('.icon').textContent = favorites.has(currentWorkoutId) ? '★' : '⭐';
    }
}

function printWorkout() {
    // Small delay to ensure print styles are applied
    setTimeout(() => {
        window.print();
    }, 100);
}

function shareWorkout() {
    if (currentWorkoutId === null) return;

    const workout = workouts.find(w => w.id === currentWorkoutId);
    if (!workout) return;

    const url = workout.url;

    // Copy to clipboard
    navigator.clipboard.writeText(url).then(() => {
        const btn = document.getElementById('modalShare');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="icon">✓</span> Copied!';
        setTimeout(() => {
            btn.innerHTML = originalText;
        }, 2000);
    }).catch(() => {
        alert(`Share this workout: ${url}`);
    });
}

// ============================================
// Tab Switching
// ============================================

function switchTab(tabName) {
    currentTab = tabName;

    // Update tab buttons
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabName);
    });

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}Tab`).classList.add('active');

    // Load content for specific tabs
    if (tabName === 'favorites') {
        displayFavorites();
    } else if (tabName === 'calendar') {
        renderCalendar();
    } else if (tabName === 'timers') {
        // Reset all timers when entering timer tab
        resetStopwatch();
        resetTabata();
        resetEMOM();
    }
}

// ============================================
// Random Workout
// ============================================

function showRandomWorkout() {
    if (workouts.length === 0) return;

    const randomWorkout = workouts[Math.floor(Math.random() * workouts.length)];
    openWorkoutModal(randomWorkout);
}

// ============================================
// Rendering Functions
// ============================================

function renderWorkoutCardLarge(workout) {
    const preview = workout.content.split('\n').slice(0, 10).join('\n');
    const isFavorite = favorites.has(workout.id);

    return `
        <div data-workout-id="${workout.id}" style="cursor: pointer;">
            <div class="workout-header">
                <div class="workout-date">${formatDateDisplay(workout.date)}</div>
                <span class="workout-program ${workout.program}">${formatProgram(workout.program)}</span>
            </div>
            <div class="workout-content">${preview}</div>
            <div class="workout-actions">
                <button class="favorite-btn ${isFavorite ? 'active' : ''}" aria-label="Favorite">
                    ${isFavorite ? '★' : '⭐'}
                </button>
                <span style="color: var(--color-text-muted); font-size: 0.9rem;">Click to view full workout</span>
            </div>
        </div>
    `;
}

function renderWorkoutCard(workout) {
    const preview = workout.content.split('\n').slice(0, 5).join('\n');
    const isFavorite = favorites.has(workout.id);

    return `
        <div class="workout-card" data-workout-id="${workout.id}">
            <div class="workout-header">
                <div class="workout-date">${formatDateDisplay(workout.date)}</div>
                <span class="workout-program ${workout.program}">${formatProgram(workout.program)}</span>
            </div>
            <div class="workout-content">${preview}</div>
            <div class="workout-actions">
                <button class="favorite-btn ${isFavorite ? 'active' : ''}" aria-label="Favorite">
                    ${isFavorite ? '★' : '⭐'}
                </button>
            </div>
        </div>
    `;
}

function addWorkoutCardHandlers(container) {
    container.querySelectorAll('.workout-card').forEach(card => {
        const id = parseInt(card.dataset.workoutId);
        const workout = workouts.find(w => w.id === id);

        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('favorite-btn')) {
                openWorkoutModal(workout);
            }
        });

        const favBtn = card.querySelector('.favorite-btn');
        favBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(id);
        });
    });
}

// ============================================
// Utility Functions
// ============================================

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDateDisplay(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatProgram(program) {
    const names = {
        'athlete_program': 'Athlete',
        'masters': 'Masters',
        'athlete_weightlifting': 'Weightlifting'
    };
    return names[program] || program;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showError(message) {
    console.error('Error:', message);
    // Errors are now shown inline in the UI, not as alerts
}

// ============================================
// TIMER FUNCTIONALITY
// ============================================

// Timer state
let timerState = {
    stopwatch: {
        running: false,
        startTime: 0,
        elapsedTime: 0,
        interval: null,
        laps: []
    },
    tabata: {
        running: false,
        interval: null,
        currentRound: 1,
        isWork: true,
        isPreparing: false,
        timeLeft: 20,
        totalTime: 20,
        beepSound: null
    },
    emom: {
        running: false,
        interval: null,
        currentMinute: 1,
        timeLeft: 60,
        totalTime: 60
    },
    amrap: {
        running: false,
        interval: null,
        timeLeft: 720,
        totalTime: 720
    },
    fortime: {
        running: false,
        startTime: 0,
        elapsedTime: 0,
        interval: null
    },
    soundEnabled: true,
    wakeLock: null
};

// Motivational quotes
const motivationalQuotes = {
    stopwatch: [
        "THE ONLY BAD WORKOUT IS THE ONE THAT DIDN'T HAPPEN",
        "PAIN IS WEAKNESS LEAVING THE BODY",
        "TRAIN INSANE OR REMAIN THE SAME",
        "YOUR ONLY LIMIT IS YOU"
    ],
    tabata: [
        "PAIN IS TEMPORARY, GLORY IS FOREVER",
        "20 SECONDS OF MAXIMUM EFFORT!",
        "EMBRACE THE PAIN, BECOME STRONGER",
        "TABATA: WHERE CHAMPIONS ARE MADE"
    ],
    emom: [
        "EVERY MINUTE COUNTS. MAKE IT COUNT!",
        "CONSISTENCY IS KEY TO SUCCESS",
        "ONE MINUTE AT A TIME, ONE REP AT A TIME",
        "EMBRACE THE GRIND"
    ],
    amrap: [
        "AS MANY REPS AS POSSIBLE. NO EXCUSES!",
        "LEAVE NOTHING IN THE TANK!",
        "EVERY REP COUNTS. PUSH HARDER!",
        "YOUR MUSCLES DON'T KNOW TIME, THEY KNOW EFFORT"
    ],
    fortime: [
        "FASTER! PUSH YOUR LIMITS!",
        "SPEED AND INTENSITY WIN THE DAY",
        "EVERY SECOND MATTERS!",
        "FINISH STRONG, FINISH FAST"
    ]
};

// Initialize timer event listeners
function initTimerListeners() {
    // Timer mode buttons
    document.querySelectorAll('.timer-mode-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const timerType = e.target.closest('.timer-mode-btn').dataset.timer;
            switchTimer(timerType);
        });
    });

    // Stopwatch
    document.getElementById('stopwatchStart').addEventListener('click', startStopwatch);
    document.getElementById('stopwatchStop').addEventListener('click', stopStopwatch);
    document.getElementById('stopwatchReset').addEventListener('click', resetStopwatch);
    document.getElementById('stopwatchLap').addEventListener('click', lapStopwatch);

    // Tabata
    document.getElementById('tabataStart').addEventListener('click', startTabata);
    document.getElementById('tabataStop').addEventListener('click', stopTabata);
    document.getElementById('tabataReset').addEventListener('click', resetTabata);

    // EMOM
    document.getElementById('emomStart').addEventListener('click', startEMOM);
    document.getElementById('emomStop').addEventListener('click', stopEMOM);
    document.getElementById('emomReset').addEventListener('click', resetEMOM);

    // AMRAP
    document.getElementById('amrapStart').addEventListener('click', startAMRAP);
    document.getElementById('amrapStop').addEventListener('click', stopAMRAP);
    document.getElementById('amrapReset').addEventListener('click', resetAMRAP);

    // For Time
    document.getElementById('fortimeStart').addEventListener('click', startForTime);
    document.getElementById('fortimeStop').addEventListener('click', stopForTime);
    document.getElementById('fortimeFinish').addEventListener('click', finishForTime);
    document.getElementById('fortimeReset').addEventListener('click', resetForTime);

    // Fullscreen toggle
    document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);

    // Sound toggle
    document.getElementById('soundToggle').addEventListener('click', toggleSound);

    // Preset buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const preset = e.target.dataset.preset;
            const timerType = e.target.closest('.timer-container').id.replace('Timer', '');
            applyPreset(timerType, preset);
        });
    });

    // Initialize motivational quotes
    rotateQuotes();
    setInterval(rotateQuotes, 30000); // Rotate every 30 seconds

    // Request wake lock on timer start
    requestWakeLock();
}

function switchTimer(timerType) {
    // Update active button
    document.querySelectorAll('.timer-mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.timer === timerType);
    });

    // Update active timer container
    document.querySelectorAll('.timer-container').forEach(container => {
        container.classList.remove('active');
    });
    document.getElementById(`${timerType}Timer`).classList.add('active');
}

// ============================================
// STOPWATCH
// ============================================

function startStopwatch() {
    if (!timerState.stopwatch.running) {
        timerState.stopwatch.running = true;
        timerState.stopwatch.startTime = Date.now() - timerState.stopwatch.elapsedTime;
        timerState.stopwatch.interval = setInterval(updateStopwatch, 10);
    }
}

function stopStopwatch() {
    if (timerState.stopwatch.running) {
        timerState.stopwatch.running = false;
        clearInterval(timerState.stopwatch.interval);
    }
}

function resetStopwatch() {
    stopStopwatch();
    timerState.stopwatch.elapsedTime = 0;
    timerState.stopwatch.laps = [];
    updateStopwatchDisplay(0);
    document.getElementById('stopwatchLaps').innerHTML = '';
}

function lapStopwatch() {
    if (timerState.stopwatch.running) {
        const lapTime = timerState.stopwatch.elapsedTime;
        timerState.stopwatch.laps.push(lapTime);

        const lapsContainer = document.getElementById('stopwatchLaps');
        const lapNumber = timerState.stopwatch.laps.length;
        const lapElement = document.createElement('div');
        lapElement.className = 'lap-time';
        lapElement.innerHTML = `
            <span>LAP ${lapNumber}</span>
            <span>${formatStopwatchTime(lapTime)}</span>
        `;
        lapsContainer.insertBefore(lapElement, lapsContainer.firstChild);
    }
}

function updateStopwatch() {
    timerState.stopwatch.elapsedTime = Date.now() - timerState.stopwatch.startTime;
    updateStopwatchDisplay(timerState.stopwatch.elapsedTime);
}

function updateStopwatchDisplay(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);

    document.getElementById('stopwatchDisplay').textContent =
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    document.getElementById('stopwatchMillis').textContent =
        `.${String(centiseconds).padStart(2, '0')}`;
}

function formatStopwatchTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centiseconds).padStart(2, '0')}`;
}

// ============================================
// TABATA TIMER
// ============================================

function startTabata() {
    if (!timerState.tabata.running) {
        timerState.tabata.running = true;
        timerState.tabata.isPreparing = true;
        timerState.tabata.timeLeft = 10; // 10-second preparation
        timerState.tabata.totalTime = 10;
        timerState.tabata.currentRound = 1;
        timerState.tabata.isWork = false; // Will become true after prep

        const rounds = parseInt(document.getElementById('tabataRounds').value);
        document.getElementById('tabataRoundTotal').textContent = rounds;
        document.getElementById('tabataRound').textContent = 1;
        document.getElementById('tabataStatus').textContent = 'GET READY';
        document.getElementById('tabataStatus').className = 'tabata-status';

        speak('Get ready');
        screenFlash('rest');

        const workTime = parseInt(document.getElementById('tabataWork').value);
        const restTime = parseInt(document.getElementById('tabataRest').value);

        timerState.tabata.interval = setInterval(() => updateTabata(workTime, restTime, rounds), 1000);
    }
}

function stopTabata() {
    if (timerState.tabata.running) {
        timerState.tabata.running = false;
        clearInterval(timerState.tabata.interval);
    }
}

function resetTabata() {
    stopTabata();
    timerState.tabata.currentRound = 1;
    timerState.tabata.isWork = true;
    timerState.tabata.isPreparing = false;

    const workTime = parseInt(document.getElementById('tabataWork').value);
    timerState.tabata.timeLeft = workTime;
    timerState.tabata.totalTime = workTime;

    document.getElementById('tabataRound').textContent = 1;
    document.getElementById('tabataStatus').textContent = 'GET READY';
    document.getElementById('tabataStatus').className = 'tabata-status';
    document.getElementById('tabataProgressBar').classList.remove('work', 'rest', 'warning');
    updateTabataDisplay();
    updateProgressCircle('tabata', 0);
}

function updateTabata(workTime, restTime, totalRounds) {
    timerState.tabata.timeLeft--;

    // Update progress circle
    const progress = ((timerState.tabata.totalTime - timerState.tabata.timeLeft) / timerState.tabata.totalTime) * 100;
    updateProgressCircle('tabata', progress);

    // Update progress bar color
    const progressBar = document.getElementById('tabataProgressBar');
    if (timerState.tabata.isWork) {
        progressBar.classList.add('work');
        progressBar.classList.remove('rest');
    } else {
        progressBar.classList.add('rest');
        progressBar.classList.remove('work');
    }

    // Voice countdown during preparation (10 to 1)
    if (timerState.tabata.isPreparing && timerState.tabata.timeLeft <= 10 && timerState.tabata.timeLeft > 0) {
        speak(timerState.tabata.timeLeft.toString());
        playBeep();
    }

    // Voice countdown during rest (5 to 1)
    if (!timerState.tabata.isPreparing && !timerState.tabata.isWork &&
        timerState.tabata.timeLeft <= 5 && timerState.tabata.timeLeft > 0) {
        speak(timerState.tabata.timeLeft.toString());
        playBeep();
    }

    if (timerState.tabata.timeLeft < 0) {
        // Handle preparation phase ending
        if (timerState.tabata.isPreparing) {
            timerState.tabata.isPreparing = false;
            timerState.tabata.isWork = true;
            timerState.tabata.timeLeft = workTime;
            timerState.tabata.totalTime = workTime;
            document.getElementById('tabataStatus').textContent = 'WORK!';
            document.getElementById('tabataStatus').className = 'tabata-status work';
            speak('Begin!');
            playBeep();
            playBeep();
            screenFlash('work');
            updateTabataDisplay();
            updateProgressCircle('tabata', 0);
            return;
        }

        // Switch between work and rest
        if (timerState.tabata.isWork) {
            // Just finished work, start rest
            timerState.tabata.isWork = false;
            timerState.tabata.timeLeft = restTime;
            timerState.tabata.totalTime = restTime;
            document.getElementById('tabataStatus').textContent = 'REST';
            document.getElementById('tabataStatus').className = 'tabata-status rest';
            speak('Rest');
            playBeep();
            screenFlash('rest');
            updateProgressCircle('tabata', 0);
        } else {
            // Just finished rest, start next round
            timerState.tabata.currentRound++;

            if (timerState.tabata.currentRound > totalRounds) {
                // Workout complete
                stopTabata();
                document.getElementById('tabataStatus').textContent = 'COMPLETE!';
                document.getElementById('tabataStatus').className = 'tabata-status';
                speak('Workout complete! Great job!');
                playBeep();
                playBeep();
                screenFlash('complete');
                updateProgressCircle('tabata', 100);
                return;
            }

            timerState.tabata.isWork = true;
            timerState.tabata.timeLeft = workTime;
            timerState.tabata.totalTime = workTime;
            document.getElementById('tabataRound').textContent = timerState.tabata.currentRound;
            document.getElementById('tabataStatus').textContent = 'WORK!';
            document.getElementById('tabataStatus').className = 'tabata-status work';
            speak('Work!');
            playBeep();
            screenFlash('work');
            updateProgressCircle('tabata', 0);
        }
    }

    updateTabataDisplay();
}

function updateTabataDisplay() {
    const minutes = Math.floor(timerState.tabata.timeLeft / 60);
    const seconds = timerState.tabata.timeLeft % 60;
    const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    document.getElementById('tabataDisplay').textContent = display;
    document.getElementById('tabataProgressTime').textContent = display;
}

function updateTabataDisplay() {
    const minutes = Math.floor(timerState.tabata.timeLeft / 60);
    const seconds = timerState.tabata.timeLeft % 60;
    document.getElementById('tabataDisplay').textContent =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// ============================================
// EMOM TIMER
// ============================================

function startEMOM() {
    if (!timerState.emom.running) {
        timerState.emom.running = true;
        timerState.emom.timeLeft = 60;
        timerState.emom.totalTime = 60;

        const totalMinutes = parseInt(document.getElementById('emomMinutes').value);
        document.getElementById('emomMinuteTotal').textContent = totalMinutes;
        document.getElementById('emomStatus').textContent = 'GO!';
        document.getElementById('emomStatus').className = 'emom-status active';

        speak('Go!');
        playBeep();
        screenFlash('work');
        timerState.emom.interval = setInterval(() => updateEMOM(totalMinutes), 1000);
    }
}

function stopEMOM() {
    if (timerState.emom.running) {
        timerState.emom.running = false;
        clearInterval(timerState.emom.interval);
        document.getElementById('emomStatus').textContent = 'PAUSED';
        document.getElementById('emomStatus').className = 'emom-status';
    }
}

function resetEMOM() {
    stopEMOM();
    timerState.emom.currentMinute = 1;
    timerState.emom.timeLeft = 60;
    timerState.emom.totalTime = 60;

    document.getElementById('emomMinute').textContent = 1;
    document.getElementById('emomStatus').textContent = 'READY';
    document.getElementById('emomStatus').className = 'emom-status';
    document.getElementById('emomProgressBar').classList.remove('warning');
    updateEMOMDisplay();
    updateProgressCircle('emom', 0);
}

function updateEMOM(totalMinutes) {
    timerState.emom.timeLeft--;

    // Update progress circle
    const progress = ((timerState.emom.totalTime - timerState.emom.timeLeft) / timerState.emom.totalTime) * 100;
    updateProgressCircle('emom', progress);

    if (timerState.emom.timeLeft < 0) {
        timerState.emom.currentMinute++;

        if (timerState.emom.currentMinute > totalMinutes) {
            // Workout complete
            stopEMOM();
            document.getElementById('emomStatus').textContent = 'COMPLETE!';
            document.getElementById('emomStatus').className = 'emom-status';
            speak('Workout complete! Great job!');
            playBeep();
            playBeep();
            screenFlash('complete');
            updateProgressCircle('emom', 100);
            return;
        }

        timerState.emom.timeLeft = 60;
        timerState.emom.totalTime = 60;
        document.getElementById('emomMinute').textContent = timerState.emom.currentMinute;
        speak('Go!');
        playBeep();
        screenFlash('work');
        updateProgressCircle('emom', 0);
    }

    updateEMOMDisplay();
}

function updateEMOMDisplay() {
    const minutes = Math.floor(timerState.emom.timeLeft / 60);
    const seconds = timerState.emom.timeLeft % 60;
    const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    document.getElementById('emomDisplay').textContent = display;
    document.getElementById('emomProgressTime').textContent = display;
}

function updateEMOMDisplay() {
    const minutes = Math.floor(timerState.emom.timeLeft / 60);
    const seconds = timerState.emom.timeLeft % 60;
    document.getElementById('emomDisplay').textContent =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// ============================================
// AUDIO BEEP (using Web Audio API)
// ============================================

function playBeep() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'square';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        console.log('Audio not supported');
    }
}

// ============================================
// TEXT-TO-SPEECH (using Web Speech API)
// ============================================

function speak(text) {
    if (!timerState.soundEnabled) return;

    try {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0; // Normal speed
        utterance.pitch = 1.0; // Normal pitch
        utterance.volume = 1.0; // Full volume

        window.speechSynthesis.speak(utterance);
    } catch (e) {
        console.log('Speech synthesis not supported:', e);
    }
}

// ============================================
// AMRAP TIMER
// ============================================

function startAMRAP() {
    if (!timerState.amrap.running) {
        timerState.amrap.running = true;

        const minutes = parseInt(document.getElementById('amrapMinutes').value);
        timerState.amrap.timeLeft = minutes * 60;
        timerState.amrap.totalTime = minutes * 60;

        document.getElementById('amrapStatus').textContent = 'GO!';
        document.getElementById('amrapStatus').className = 'amrap-status active';

        speak('Go!');
        playBeep();
        screenFlash('work');

        timerState.amrap.interval = setInterval(updateAMRAP, 1000);
    }
}

function stopAMRAP() {
    if (timerState.amrap.running) {
        timerState.amrap.running = false;
        clearInterval(timerState.amrap.interval);
        document.getElementById('amrapStatus').textContent = 'PAUSED';
        document.getElementById('amrapStatus').className = 'amrap-status';
    }
}

function resetAMRAP() {
    stopAMRAP();
    const minutes = parseInt(document.getElementById('amrapMinutes').value);
    timerState.amrap.timeLeft = minutes * 60;
    timerState.amrap.totalTime = minutes * 60;

    document.getElementById('amrapStatus').textContent = 'READY';
    document.getElementById('amrapStatus').className = 'amrap-status';
    updateAMRAPDisplay();
    updateProgressCircle('amrap', 0);
}

function updateAMRAP() {
    timerState.amrap.timeLeft--;

    // Update progress circle
    const progress = ((timerState.amrap.totalTime - timerState.amrap.timeLeft) / timerState.amrap.totalTime) * 100;
    updateProgressCircle('amrap', progress);

    // Warning at 10 seconds
    if (timerState.amrap.timeLeft === 10) {
        speak('10 seconds');
        document.getElementById('amrapProgressBar').classList.add('warning');
    }

    // Countdown last 5 seconds
    if (timerState.amrap.timeLeft <= 5 && timerState.amrap.timeLeft > 0) {
        speak(timerState.amrap.timeLeft.toString());
        playBeep();
    }

    if (timerState.amrap.timeLeft <= 0) {
        stopAMRAP();
        document.getElementById('amrapStatus').textContent = 'TIME UP!';
        document.getElementById('amrapStatus').className = 'amrap-status';
        speak('Time! Workout complete!');
        playBeep();
        playBeep();
        screenFlash('complete');
        return;
    }

    updateAMRAPDisplay();
}

function updateAMRAPDisplay() {
    const minutes = Math.floor(timerState.amrap.timeLeft / 60);
    const seconds = timerState.amrap.timeLeft % 60;
    const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    document.getElementById('amrapDisplay').textContent = display;
    document.getElementById('amrapProgressTime').textContent = display;
}

// ============================================
// FOR TIME TIMER
// ============================================

function startForTime() {
    if (!timerState.fortime.running) {
        timerState.fortime.running = true;
        timerState.fortime.startTime = Date.now() - timerState.fortime.elapsedTime;

        document.getElementById('fortimeStatus').textContent = 'GO!';
        document.getElementById('fortimeStatus').className = 'fortime-status active';
        document.getElementById('fortimeResult').classList.remove('show');

        speak('Go!');
        playBeep();
        screenFlash('work');

        timerState.fortime.interval = setInterval(updateForTime, 10);
    }
}

function stopForTime() {
    if (timerState.fortime.running) {
        timerState.fortime.running = false;
        clearInterval(timerState.fortime.interval);
        document.getElementById('fortimeStatus').textContent = 'PAUSED';
        document.getElementById('fortimeStatus').className = 'fortime-status';
    }
}

function finishForTime() {
    if (timerState.fortime.running || timerState.fortime.elapsedTime > 0) {
        stopForTime();

        const finalTime = formatStopwatchTime(timerState.fortime.elapsedTime);

        document.getElementById('fortimeStatus').textContent = 'FINISHED!';
        document.getElementById('fortimeStatus').className = 'fortime-status';

        const resultDiv = document.getElementById('fortimeResult');
        resultDiv.innerHTML = `
            <div class="fortime-result-time">${finalTime}</div>
            <div class="fortime-result-message">EXCELLENT WORK! 💪</div>
        `;
        resultDiv.classList.add('show');

        speak(`Finished! Your time is ${finalTime.replace(/:/g, ' ')}`);
        playBeep();
        playBeep();
        screenFlash('complete');
    }
}

function resetForTime() {
    stopForTime();
    timerState.fortime.elapsedTime = 0;

    document.getElementById('fortimeStatus').textContent = 'READY';
    document.getElementById('fortimeStatus').className = 'fortime-status';
    document.getElementById('fortimeResult').classList.remove('show');

    updateForTimeDisplay(0);
}

function updateForTime() {
    timerState.fortime.elapsedTime = Date.now() - timerState.fortime.startTime;
    updateForTimeDisplay(timerState.fortime.elapsedTime);
}

function updateForTimeDisplay(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);

    document.getElementById('fortimeDisplay').textContent =
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    document.getElementById('fortimeMillis').textContent =
        `.${String(centiseconds).padStart(2, '0')}`;
}

// ============================================
// PROGRESS CIRCLE UPDATES
// ============================================

function updateProgressCircle(timerType, percentage) {
    const progressBar = document.getElementById(`${timerType}ProgressBar`);
    if (!progressBar) return;

    const circumference = 565.48;
    const offset = circumference - (percentage / 100) * circumference;

    progressBar.style.strokeDashoffset = offset;

    // Add warning class at 80%+
    if (percentage >= 80) {
        progressBar.classList.add('warning');
    } else {
        progressBar.classList.remove('warning');
    }
}

// ============================================
// MOTIVATIONAL QUOTES
// ============================================

function rotateQuotes() {
    Object.keys(motivationalQuotes).forEach(timerType => {
        const quotes = motivationalQuotes[timerType];
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        const quoteElement = document.getElementById(`${timerType}Quote`);
        if (quoteElement) {
            quoteElement.textContent = randomQuote;
        }
    });
}

// ============================================
// WORKOUT PRESETS
// ============================================

function applyPreset(timerType, preset) {
    if (timerType === 'tabata') {
        switch (preset) {
            case 'classic':
                document.getElementById('tabataWork').value = 20;
                document.getElementById('tabataRest').value = 10;
                document.getElementById('tabataRounds').value = 8;
                break;
            case 'hard':
                document.getElementById('tabataWork').value = 40;
                document.getElementById('tabataRest').value = 20;
                document.getElementById('tabataRounds').value = 8;
                break;
            case 'short':
                document.getElementById('tabataWork').value = 30;
                document.getElementById('tabataRest').value = 15;
                document.getElementById('tabataRounds').value = 4;
                break;
        }
        resetTabata();
    } else if (timerType === 'emom') {
        switch (preset) {
            case 'quick':
                document.getElementById('emomMinutes').value = 5;
                break;
            case 'standard':
                document.getElementById('emomMinutes').value = 10;
                break;
            case 'long':
                document.getElementById('emomMinutes').value = 20;
                break;
        }
        resetEMOM();
    } else if (timerType === 'amrap') {
        switch (preset) {
            case 'short':
                document.getElementById('amrapMinutes').value = 7;
                break;
            case 'medium':
                document.getElementById('amrapMinutes').value = 12;
                break;
            case 'long':
                document.getElementById('amrapMinutes').value = 20;
                break;
        }
        resetAMRAP();
    }

    playBeep();
}

// ============================================
// FULLSCREEN MODE
// ============================================

function toggleFullscreen() {
    const body = document.body;
    const btn = document.getElementById('fullscreenBtn');

    if (!document.fullscreenElement) {
        // Enter fullscreen
        if (body.requestFullscreen) {
            body.requestFullscreen();
        } else if (body.webkitRequestFullscreen) {
            body.webkitRequestFullscreen();
        } else if (body.msRequestFullscreen) {
            body.msRequestFullscreen();
        }

        body.classList.add('fullscreen-mode');
        btn.querySelector('.icon').textContent = '⛶';
        btn.innerHTML = '<span class="icon">✕</span> EXIT FULLSCREEN';
    } else {
        // Exit fullscreen
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }

        body.classList.remove('fullscreen-mode');
        btn.querySelector('.icon').textContent = '⛶';
        btn.innerHTML = '<span class="icon">⛶</span> FULLSCREEN';
    }
}

// Listen for fullscreen changes
document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
        document.body.classList.remove('fullscreen-mode');
        const btn = document.getElementById('fullscreenBtn');
        if (btn) {
            btn.innerHTML = '<span class="icon">⛶</span> FULLSCREEN';
        }
    }
});

// ============================================
// SOUND TOGGLE
// ============================================

function toggleSound() {
    timerState.soundEnabled = !timerState.soundEnabled;
    const btn = document.getElementById('soundToggle');

    if (timerState.soundEnabled) {
        btn.innerHTML = '<span class="icon">🔊</span> SOUND ON';
        btn.classList.remove('active');
    } else {
        btn.innerHTML = '<span class="icon">🔇</span> SOUND OFF';
        btn.classList.add('active');
    }

    playBeep();
}

// ============================================
// SCREEN FLASH EFFECT
// ============================================

function screenFlash(type) {
    const flash = document.createElement('div');
    flash.className = `screen-flash ${type}`;
    document.body.appendChild(flash);

    setTimeout(() => {
        flash.remove();
    }, 300);
}

// ============================================
// SCREEN WAKE LOCK
// ============================================

async function requestWakeLock() {
    try {
        if ('wakeLock' in navigator) {
            timerState.wakeLock = await navigator.wakeLock.request('screen');
            console.log('Screen wake lock activated');

            timerState.wakeLock.addEventListener('release', () => {
                console.log('Screen wake lock released');
            });
        }
    } catch (err) {
        console.log('Wake lock not supported:', err);
    }
}

// Release wake lock when page is hidden
document.addEventListener('visibilitychange', async () => {
    if (timerState.wakeLock !== null && document.visibilityState === 'visible') {
        await requestWakeLock();
    }
});

// ============================================
// SERVICE WORKER REGISTRATION (PWA)
// ============================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register('/service-worker.js')
            .then((registration) => {
                console.log('PWA Service Worker registered:', registration.scope);

                // Check for updates every 60 seconds
                setInterval(() => {
                    registration.update();
                }, 60000);
            })
            .catch((error) => {
                console.log('Service Worker registration failed:', error);
            });
    });

    // Listen for updates
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('New version available - reloading...');
        window.location.reload();
    });
}

// ============================================
// PWA INSTALL PROMPT
// ============================================

let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Show install button in header
    const installBtn = document.createElement('button');
    installBtn.className = 'btn-primary';
    installBtn.innerHTML = '<span class="icon">💾</span> INSTALL APP';
    installBtn.style.marginLeft = 'auto';

    installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            console.log(`User ${outcome} the install prompt`);
            deferredPrompt = null;
            installBtn.remove();
        }
    });

    document.querySelector('.header-actions').appendChild(installBtn);
});

// Hide install button after installation
window.addEventListener('appinstalled', () => {
    console.log('PWA installed successfully');
    deferredPrompt = null;
});

// ============================================
// OFFLINE STATUS INDICATOR
// ============================================

function updateOnlineStatus() {
    const isOnline = navigator.onLine;
    const header = document.querySelector('.header');

    if (!isOnline) {
        const offlineBanner = document.createElement('div');
        offlineBanner.id = 'offline-banner';
        offlineBanner.style.cssText = `
            background: var(--color-warning);
            color: var(--color-bg);
            text-align: center;
            padding: 0.5rem;
            font-weight: 700;
            position: sticky;
            top: 0;
            z-index: 101;
        `;
        offlineBanner.textContent = '⚠️ OFFLINE MODE - Using cached data';
        header.insertAdjacentElement('afterend', offlineBanner);
    } else {
        const banner = document.getElementById('offline-banner');
        if (banner) banner.remove();
    }
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);
updateOnlineStatus(); // Check on load

console.log('WOD Archive initialized!');
