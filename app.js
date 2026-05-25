/* ==========================================================================
   Sportwereld bv - Grafieken maken - JavaScript (Progress & Navigation)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const navButtons = document.querySelectorAll('.nav-btn');
    const stepContents = document.querySelectorAll('.step-content');
    const checkboxes = document.querySelectorAll('.checklist-body input[type="checkbox"]');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const resetBtn = document.getElementById('resetBtn');
    const celebrationOverlay = document.getElementById('celebrationOverlay');
    const closeCelebBtn = document.getElementById('closeCelebBtn');
    const inlineLinks = document.querySelectorAll('a.inline-link[data-goto]');

    // Storage keys to isolate from PedalPro and ByteBite
    const STORAGE_PREFIX = 'sportwereld_charts_';
    const CELEBRATION_KEY = 'sportwereld_charts_celebrated';

    // Group tasks by their step number
    const taskGroups = {};
    checkboxes.forEach(cb => {
        const groupEl = cb.closest('.checklist-group');
        if (groupEl) {
            const groupId = groupEl.dataset.step;
            if (!taskGroups[groupId]) taskGroups[groupId] = [];
            taskGroups[groupId].push(cb);
        }
    });

    // Navigate to a specific step
    function goToStep(stepNum) {
        navButtons.forEach(b => b.classList.remove('active'));
        stepContents.forEach(c => c.classList.remove('active'));

        const btn = document.querySelector(`.nav-btn[data-step="${stepNum}"]`);
        const content = document.getElementById(`content-${stepNum}`);
        if (btn) btn.classList.add('active');
        if (content) {
            content.classList.add('active');
            // On smaller screens, scroll to content
            if (window.innerWidth <= 1024) {
                content.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
        
        // Optionally scroll content area to top on desktop
        const contentArea = document.querySelector('.content-area');
        if (contentArea) {
            contentArea.scrollTop = 0;
        }
    }

    // 1. Navigation Event Listeners
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            goToStep(btn.dataset.step);
        });
    });

    // Inline links inside instructions (e.g. "go back to theory card")
    inlineLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            goToStep(link.dataset.goto);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    // 2. Progress Calculation & LocalStorage Sync
    function updateProgress() {
        const total = checkboxes.length;
        let checkedCount = 0;

        checkboxes.forEach(cb => {
            if (cb.checked) checkedCount++;
            localStorage.setItem(STORAGE_PREFIX + cb.id, cb.checked ? 'true' : 'false');
        });

        const percentage = total > 0 ? Math.round((checkedCount / total) * 100) : 0;
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${percentage}% voltooid`;

        // Update step status in sidebar navigation
        Object.keys(taskGroups).forEach(stepId => {
            const groupCbs = taskGroups[stepId];
            const allChecked = groupCbs.every(cb => cb.checked);
            const navBtn = document.querySelector(`.nav-btn[data-step="${stepId}"]`);
            const stepNumEl = navBtn ? navBtn.querySelector('.step-num') : null;
            const group = document.querySelector(`.checklist-group[data-step="${stepId}"]`);

            if (navBtn && stepNumEl) {
                if (allChecked) {
                    navBtn.classList.add('completed');
                    stepNumEl.innerHTML = '<i class="fa-solid fa-check"></i>';
                    if (group) group.classList.add('completed');
                } else {
                    navBtn.classList.remove('completed');
                    // Restore original indicator
                    if (stepId === '1') {
                        stepNumEl.innerHTML = '<i class="fa-solid fa-book-open"></i>';
                    } else if (stepId === '2') {
                        stepNumEl.innerHTML = '<i class="fa-solid fa-wrench"></i>';
                    } else {
                        // Display step index (e.g., Step 3 -> 1A, Step 4 -> 1B, Step 5 -> 1C, Step 6 -> 2)
                        let displayNum = stepId;
                        if (stepId === '3') displayNum = '1A';
                        if (stepId === '4') displayNum = '1B';
                        if (stepId === '5') displayNum = '1C';
                        if (stepId === '6') displayNum = '2';
                        stepNumEl.textContent = displayNum;
                    }
                    if (group) group.classList.remove('completed');
                }
            }
        });

        // Trigger celebration overlay at 100%
        if (percentage === 100) {
            const hasCelebrated = localStorage.getItem(CELEBRATION_KEY) === 'true';
            if (!hasCelebrated) showCelebration();
        } else {
            localStorage.setItem(CELEBRATION_KEY, 'false');
        }
    }

    // 3. Celebration & Custom Confetti (Sportwereld teal/gold/blue/red)
    function showCelebration() {
        celebrationOverlay.classList.add('active');
        localStorage.setItem(CELEBRATION_KEY, 'true');

        if (typeof confetti === 'function') {
            const sportwereldColors = ['#1F4E5F', '#E0EDF0', '#C9C0AB', '#2563EB', '#7C3AED', '#DC2626', '#ffffff'];
            
            // Side bursts
            confetti({
                particleCount: 120,
                spread: 80,
                origin: { x: 0.1, y: 0.6 },
                colors: sportwereldColors
            });
            confetti({
                particleCount: 120,
                spread: 80,
                origin: { x: 0.9, y: 0.6 },
                colors: sportwereldColors
            });

            // Continuous small bursts for 3 seconds
            let duration = 3 * 1000;
            let end = Date.now() + duration;
            (function frame() {
                confetti({
                    particleCount: 4,
                    angle: 60,
                    spread: 60,
                    origin: { x: 0 },
                    colors: sportwereldColors
                });
                confetti({
                    particleCount: 4,
                    angle: 120,
                    spread: 60,
                    origin: { x: 1 },
                    colors: sportwereldColors
                });
                if (Date.now() < end) requestAnimationFrame(frame);
            }());
        }
    }

    // 4. Close celebration overlay
    closeCelebBtn.addEventListener('click', () => {
        celebrationOverlay.classList.remove('active');
    });

    celebrationOverlay.addEventListener('click', (e) => {
        if (e.target === celebrationOverlay) {
            celebrationOverlay.classList.remove('active');
        }
    });

    // 5. Checkbox click listeners
    checkboxes.forEach(cb => cb.addEventListener('change', updateProgress));

    // 6. Reset all progress
    resetBtn.addEventListener('click', () => {
        if (confirm('Weet je zeker dat je alle voortgang wilt wissen?')) {
            checkboxes.forEach(cb => {
                cb.checked = false;
                localStorage.removeItem(STORAGE_PREFIX + cb.id);
            });
            localStorage.setItem(CELEBRATION_KEY, 'false');
            updateProgress();
            goToStep('1');
        }
    });

    // 7. Load saved progress from localStorage
    function loadInitialState() {
        checkboxes.forEach(cb => {
            const savedState = localStorage.getItem(STORAGE_PREFIX + cb.id);
            cb.checked = savedState === 'true';
        });
        updateProgress();
    }

    loadInitialState();
});
