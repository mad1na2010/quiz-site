// Global o'zgaruvchilar
let currentUser = null;
let currentSection = null;
let currentQuestions = [];
let currentQuestionIndex = 0;
let userAnswers = {};
let sectionResults = {};
let timerInterval = null;
let timeLeft = 15;
let sectionStartTime = null;

// LocalStorage kalitlari
const STORAGE_KEYS = {
    USER: 'current_user',
    USERS: 'all_users',
    RESULTS: 'all_results',
    THEME: 'theme_preference'
};

// Boshlang'ich ma'lumotlar
if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([]));
}
if (!localStorage.getItem(STORAGE_KEYS.RESULTS)) {
    localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify([]));
}

// DOM elementlar
const themeToggleNav = document.getElementById('themeToggleNav');
const loginModal = document.getElementById('loginModal');
const profileModal = document.getElementById('profileModal');
const closeModal = document.getElementById('closeModal');
const closeProfileModal = document.getElementById('closeProfileModal');
const saveProfile = document.getElementById('saveProfile');
const logoutBtn = document.getElementById('logoutBtn');
const firstName = document.getElementById('firstName');
const lastName = document.getElementById('lastName');
const groupSelect = document.getElementById('groupSelect');
const heroStartBtn = document.getElementById('heroStartBtn');
const navLoginBtn = document.getElementById('navLoginBtn');
const loginText = document.getElementById('loginText');
const sectionsGrid = document.getElementById('sectionsGrid');
const quizSection = document.getElementById('quiz');
const resultsGrid = document.getElementById('resultsGrid');
const detailModal = document.getElementById('detailModal');
const closeDetailModal = document.getElementById('closeDetailModal');
const detailUserName = document.getElementById('detailUserName');
const detailStats = document.getElementById('detailStats');
const detailSections = document.getElementById('detailSections');
const exitQuizBtn = document.getElementById('exitQuizBtn');
const sectionResultModal = document.getElementById('sectionResultModal');
const closeSectionResult = document.getElementById('closeSectionResult');
const continueToSections = document.getElementById('continueToSections');
const sectionResultBody = document.getElementById('sectionResultBody');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const profileBody = document.getElementById('profileBody');
const navLinks = document.querySelectorAll('.nav-link');
const leaderboardTable = document.getElementById('leaderboardTable');
const filterBtns = document.querySelectorAll('.filter-btn');

// Theme management
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
    themeToggleNav.innerHTML = newTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

themeToggleNav.addEventListener('click', toggleTheme);

// Navigatsiya
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth' });
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        }
    });
});

// Scroll active link
window.addEventListener('scroll', () => {
    const sections_list = ['home', 'sections', 'results', 'leaderboard-section'];
    const scrollPosition = window.scrollY + 100;
    
    for (const sectionId of sections_list) {
        const section = document.getElementById(sectionId);
        if (section) {
            const sectionTop = section.offsetTop;
            const sectionBottom = sectionTop + section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
                break;
            }
        }
    }
});

// Login tugmasi
navLoginBtn.addEventListener('click', () => {
    if (!currentUser) {
        loginModal.classList.add('active');
    } else {
        showProfileModal();
    }
});

closeModal.addEventListener('click', () => loginModal.classList.remove('active'));
closeProfileModal.addEventListener('click', () => profileModal.classList.remove('active'));
closeDetailModal.addEventListener('click', () => detailModal.classList.remove('active'));
closeSectionResult.addEventListener('click', () => sectionResultModal.classList.remove('active'));

saveProfile.addEventListener('click', saveUserProfile);

logoutBtn.addEventListener('click', () => {
    currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.USER);
    loginText.textContent = 'Kirish';
    navLoginBtn.style.background = 'var(--accent-gradient)';
    profileModal.classList.remove('active');
    sectionResults = {};
    updateUI();
});

heroStartBtn.addEventListener('click', () => {
    if (!currentUser) {
        loginModal.classList.add('active');
    } else {
        document.getElementById('sections').scrollIntoView({ behavior: 'smooth' });
    }
});

continueToSections.addEventListener('click', () => {
    sectionResultModal.classList.remove('active');
    document.getElementById('sections').scrollIntoView({ behavior: 'smooth' });
});

exitQuizBtn.addEventListener('click', () => {
    if (confirm('Testni tark etmoqchimisiz?')) {
        quizSection.style.display = 'none';
        document.getElementById('home').style.display = 'flex';
        document.getElementById('sections').style.display = 'block';
        document.getElementById('results').style.display = 'block';
        document.getElementById('leaderboard-section').style.display = 'block';
        clearInterval(timerInterval);
    }
});

// Filter tugmalari
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        filterResults(e.target.dataset.filter);
    });
});

window.addEventListener('click', (e) => {
    if (e.target === loginModal) loginModal.classList.remove('active');
    if (e.target === profileModal) profileModal.classList.remove('active');
    if (e.target === detailModal) detailModal.classList.remove('active');
    if (e.target === sectionResultModal) sectionResultModal.classList.remove('active');
});

// Profil modalini ko'rsatish
function showProfileModal() {
    if (!currentUser) return;
    
    profileBody.innerHTML = `
        <div style="text-align: center; margin-bottom: 2rem;">
            <i class="fas fa-user-circle" style="font-size: 5rem; color: var(--accent-primary);"></i>
            <h3 style="margin: 1rem 0; color: var(--text-primary);">${currentUser.firstName} ${currentUser.lastName}</h3>
            <p style="color: var(--text-secondary);">${currentUser.group}</p>
        </div>
        <div style="text-align: center; padding: 1rem; background: var(--bg-secondary); border-radius: 0.5rem;">
            <p style="color: var(--text-secondary);">Profilingiz muvaffaqiyatli yaratilgan</p>
        </div>
    `;
    
    profileModal.classList.add('active');
}

// Foydalanuvchi profilini saqlash
function saveUserProfile() {
    const first = firstName.value.trim();
    const last = lastName.value.trim();
    const group = groupSelect.value;

    if (!first || !last || !group) {
        alert('Iltimos, barcha maydonlarni to\'ldiring!');
        return;
    }

    currentUser = {
        id: Date.now().toString(),
        firstName: first,
        lastName: last,
        group: group,
        registeredAt: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
    
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));
    users.push(currentUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    loadUserResults();

    loginModal.classList.remove('active');
    updateUI();
    
    loginText.textContent = first;
    navLoginBtn.style.background = 'var(--success)';
    
    document.getElementById('sections').scrollIntoView({ behavior: 'smooth' });
}

// Foydalanuvchi natijalarini yuklash
function loadUserResults() {
    if (!currentUser) return;

    const allResults = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESULTS));
    const userResults = allResults.filter(r => r.userId === currentUser.id);
    
    sectionResults = {};
    userResults.forEach(result => {
        sectionResults[result.sectionId] = result;
    });
}

// UI ni yangilash
function updateUI() {
    if (currentUser) {
        loginText.textContent = currentUser.firstName;
        navLoginBtn.style.background = 'var(--success)';
    } else {
        loginText.textContent = 'Kirish';
        navLoginBtn.style.background = 'var(--accent-gradient)';
    }
    
    renderSections();
    renderResults();
    renderLeaderboard();
    updateStats();
}

// Bo'limlarni render qilish
function renderSections() {
    if (!sectionsGrid) return;
    
    sectionsGrid.innerHTML = sections.map(section => {
        const result = sectionResults[section.id];
        const completed = result ? result.completed : 0;
        const percentage = (completed / 50) * 100;

        return `
            <div class="section-card ${completed === 50 ? 'completed' : ''}" onclick="startSection('${section.id}')">
                <div class="section-icon">
                    <i class="${section.icon}"></i>
                </div>
                <h3>${section.name}</h3>
                <p>${section.description}</p>
                <div class="section-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${percentage}%"></div>
                    </div>
                    <div class="section-stats">
                        <span><i class="fas fa-check-circle"></i> ${result ? result.correct : 0} to'g'ri</span>
                        <span><i class="fas fa-times-circle"></i> ${result ? result.wrong : 0} xato</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Bo'limni boshlash
window.startSection = function(sectionId) {
    if (!currentUser) {
        alert('Iltimos, avval profilingizni kiriting!');
        loginModal.classList.add('active');
        return;
    }

    const section = sections.find(s => s.id === sectionId);
    if (!section) return;

    currentSection = section;
    currentQuestions = [...sectionQuestions[sectionId]].sort(() => Math.random() - 0.5);
    currentQuestionIndex = 0;
    
    if (!userAnswers[currentSection.id]) {
        userAnswers[currentSection.id] = [];
    }
    
    sectionStartTime = Date.now();

    document.getElementById('home').style.display = 'none';
    document.getElementById('sections').style.display = 'none';
    document.getElementById('results').style.display = 'none';
    document.getElementById('leaderboard-section').style.display = 'none';
    
    quizSection.style.display = 'flex';
    
    document.getElementById('quizSectionTitle').textContent = section.name;
    
    loadQuestion();
};

// Savolni yuklash
function loadQuestion() {
    if (currentQuestionIndex >= currentQuestions.length) {
        finishSection();
        return;
    }

    const question = currentQuestions[currentQuestionIndex];
    document.getElementById('quizQuestion').textContent = question.question;
    document.getElementById('quizProgress').textContent = 
        `${currentQuestionIndex + 1} / ${currentQuestions.length}`;

    const options = document.getElementById('quizOptions');
    options.innerHTML = question.options.map((opt, idx) => `
        <div class="option" onclick="selectOption(${idx})">
            <span class="option-prefix">${String.fromCharCode(65 + idx)}</span>
            <span>${opt}</span>
        </div>
    `).join('');

    const prevAnswer = userAnswers[currentSection.id][currentQuestionIndex];
    if (prevAnswer !== undefined && prevAnswer !== -1) {
        const optionElements = document.querySelectorAll('.option');
        if (optionElements[prevAnswer]) {
            optionElements[prevAnswer].classList.add('selected');
        }
        if (nextBtn) nextBtn.disabled = false;
    } else {
        if (nextBtn) nextBtn.disabled = true;
    }

    startTimer();
}

// Variant tanlash
window.selectOption = function(index) {
    document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
    document.querySelectorAll('.option')[index].classList.add('selected');
    
    userAnswers[currentSection.id][currentQuestionIndex] = index;
    if (nextBtn) nextBtn.disabled = false;
};

// Timerni boshlash
function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    
    timeLeft = 15;
    document.getElementById('quizTimer').textContent = `${timeLeft}s`;
    
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('quizTimer').textContent = `${timeLeft}s`;
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            
            if (userAnswers[currentSection.id][currentQuestionIndex] === undefined) {
                userAnswers[currentSection.id][currentQuestionIndex] = -1;
                if (nextBtn) nextBtn.disabled = false;
            }
        }
    }, 1000);
}

// Keyingi savol
window.nextQuestion = function() {
    clearInterval(timerInterval);
    currentQuestionIndex++;
    
    if (currentQuestionIndex < currentQuestions.length) {
        loadQuestion();
    } else {
        finishSection();
    }
};

// Oldingi savol
window.prevQuestion = function() {
    if (currentQuestionIndex > 0) {
        clearInterval(timerInterval);
        currentQuestionIndex--;
        loadQuestion();
    }
};

// Bo'limni yakunlash
function finishSection() {
    clearInterval(timerInterval);

    const timeSpent = Math.floor((Date.now() - sectionStartTime) / 1000);

    let correct = 0;
    let wrong = 0;
    
    currentQuestions.forEach((q, idx) => {
        const answer = userAnswers[currentSection.id][idx];
        if (answer === q.correct) correct++;
        else if (answer !== undefined && answer !== -1) wrong++;
    });

    const result = {
        userId: currentUser.id,
        sectionId: currentSection.id,
        sectionName: currentSection.name,
        correct,
        wrong,
        completed: correct + wrong,
        timeSpent,
        date: new Date().toISOString()
    };

    const allResults = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESULTS));
    
    const index = allResults.findIndex(r => 
        r.userId === currentUser.id && r.sectionId === currentSection.id
    );
    if (index !== -1) allResults.splice(index, 1);
    
    allResults.push(result);
    localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(allResults));

    loadUserResults();
    
    showSectionResult(result);
}

// Bo'lim natijasini ko'rsatish
function showSectionResult(result) {
    const minutes = Math.floor(result.timeSpent / 60);
    const seconds = result.timeSpent % 60;
    const percent = result.completed > 0 ? Math.round((result.correct / result.completed) * 100) : 0;
    
    sectionResultBody.innerHTML = `
        <div style="text-align: center; margin-bottom: 2rem;">
            <i class="fas fa-trophy" style="font-size: 5rem; color: var(--warning);"></i>
            <h3 style="margin: 1rem 0; color: var(--text-primary);">${result.sectionName}</h3>
        </div>
        
        <div class="detail-stats">
            <div class="detail-stat-card">
                <span class="value">${result.correct}</span>
                <span class="label">To'g'ri</span>
            </div>
            <div class="detail-stat-card">
                <span class="value">${result.wrong}</span>
                <span class="label">Xato</span>
            </div>
            <div class="detail-stat-card">
                <span class="value">${percent}%</span>
                <span class="label">Foiz</span>
            </div>
            <div class="detail-stat-card">
                <span class="value">${minutes}m ${seconds}s</span>
                <span class="label">Vaqt</span>
            </div>
        </div>
    `;

    quizSection.style.display = 'none';
    sectionResultModal.classList.add('active');
    
    document.getElementById('home').style.display = 'flex';
    document.getElementById('sections').style.display = 'block';
    document.getElementById('results').style.display = 'block';
    document.getElementById('leaderboard-section').style.display = 'block';
    
    updateUI();
}

// Natijalarni render qilish (o'zgartirilgan)
function renderResults() {
    if (!resultsGrid) return;
    
    const allResults = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESULTS));
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));
    
    const userStats = {};
    
    allResults.forEach(result => {
        if (!userStats[result.userId]) {
            const user = users.find(u => u.id === result.userId);
            if (!user) return;
            
            userStats[result.userId] = {
                user,
                totalCorrect: 0,
                totalWrong: 0,
                totalCompleted: 0,
                sections: []
            };
        }
        
        userStats[result.userId].totalCorrect += result.correct;
        userStats[result.userId].totalWrong += result.wrong;
        userStats[result.userId].totalCompleted += result.completed;
        userStats[result.userId].sections.push(result);
    });

    resultsGrid.innerHTML = Object.values(userStats).map(stat => {
        const total = stat.totalCompleted;
        const percent = total > 0 ? Math.round((stat.totalCorrect / total) * 100) : 0;
        
        return `
            <div class="result-card" data-group="${stat.user.group}">
                <div class="result-header">
                    <div class="result-user">
                        <h3>${stat.user.firstName} ${stat.user.lastName}</h3>
                        <p><i class="fas fa-users"></i> ${stat.user.group}</p>
                    </div>
                    <button class="result-eye" onclick="showUserDetail('${stat.user.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
                <div class="result-stats">
                    <div class="stat-box">
                        <span class="value">${stat.totalCorrect}</span>
                        <span class="label">To'g'ri</span>
                    </div>
                    <div class="stat-box">
                        <span class="value">${stat.totalWrong}</span>
                        <span class="label">Xato</span>
                    </div>
                    <div class="stat-box">
                        <span class="value">${percent}%</span>
                        <span class="label">Foiz</span>
                    </div>
                </div>
                <div class="result-sections">
                    ${stat.sections.map(s => `
                        <span class="section-badge ${s.completed === 50 ? 'completed' : ''}">
                            <i class="fas fa-${s.completed === 50 ? 'check-circle' : 'circle'}"></i>
                            ${s.sectionName}
                        </span>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
    
    // Filter tugmalarining holatini saqlash
    const activeFilter = document.querySelector('.filter-btn.active');
    if (activeFilter) {
        filterResults(activeFilter.dataset.filter);
    }
}

// Natijalarni filtrlash (to'g'rilangan)
function filterResults(group) {
    console.log('Filtering by:', group); // Tekshirish uchun
    
    const cards = document.querySelectorAll('.result-card');
    
    if (cards.length === 0) {
        console.log('No result cards found');
        return;
    }
    
    cards.forEach(card => {
        const cardGroup = card.getAttribute('data-group');
        console.log('Card group:', cardGroup); // Tekshirish uchun
        
        if (group === 'all') {
            card.style.display = 'block';
        } else if (cardGroup === group) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Filter tugmalari uchun event listener (to'g'rilangan)
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        // Active classni yangilash
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        // Filtrlash
        const filterValue = e.target.dataset.filter;
        filterResults(filterValue);
    });
});

// Natijalarni filtrlash (alternativ versiya)
function filterResults(group) {
    const resultCards = document.querySelectorAll('.result-card');
    
    if (group === 'all') {
        resultCards.forEach(card => {
            card.style.display = 'block';
        });
    } else {
        resultCards.forEach(card => {
            const cardGroup = card.querySelector('.result-user p').textContent;
            if (cardGroup.includes(group)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }
}

// Filter tugmalari (alternativ)
filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        // Active classni yangilash
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        // Filtrlash
        const group = this.dataset.filter;
        filterResults(group);
    });
});

// Foydalanuvchi detallarini ko'rsatish
window.showUserDetail = function(userId) {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));
    const user = users.find(u => u.id === userId);
    if (!user) return;

    const allResults = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESULTS));
    const userResults = allResults.filter(r => r.userId === userId);

    detailUserName.textContent = `${user.firstName} ${user.lastName} (${user.group})`;

    const totalCorrect = userResults.reduce((sum, r) => sum + r.correct, 0);
    const totalWrong = userResults.reduce((sum, r) => sum + r.wrong, 0);
    const totalCompleted = userResults.reduce((sum, r) => sum + r.completed, 0);
    const avgPercent = totalCompleted > 0 ? Math.round((totalCorrect / totalCompleted) * 100) : 0;

    detailStats.innerHTML = `
        <div class="detail-stat-card">
            <span class="value">${totalCorrect}</span>
            <span class="label">To'g'ri</span>
        </div>
        <div class="detail-stat-card">
            <span class="value">${totalWrong}</span>
            <span class="label">Xato</span>
        </div>
        <div class="detail-stat-card">
            <span class="value">${avgPercent}%</span>
            <span class="label">O'rtacha</span>
        </div>
        <div class="detail-stat-card">
            <span class="value">${userResults.length}/12</span>
            <span class="label">Bo'limlar</span>
        </div>
    `;

    detailSections.innerHTML = sections.map(section => {
        const result = userResults.find(r => r.sectionId === section.id);
        const completed = result ? result.completed : 0;
        const percent = result && completed > 0 ? Math.round((result.correct / completed) * 100) : 0;
        
        return `
            <div class="detail-section-item ${completed === 50 ? 'completed' : ''}">
                <div class="detail-section-header">
                    <span class="detail-section-name">
                        <i class="${section.icon}"></i>
                        ${section.name}
                    </span>
                    <span class="detail-section-score">
                        ${result ? `${result.correct}/${completed}` : '0/0'}
                    </span>
                </div>
                <div class="detail-section-progress">
                    <div class="detail-progress-bar">
                        <div class="detail-progress-fill" style="width: ${completed}%"></div>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <small>${percent}% to'g'ri</small>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    detailModal.classList.add('active');
};

// Reyting jadvali
function renderLeaderboard() {
    if (!leaderboardTable) return;
    
    const allResults = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESULTS));
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));
    
    const userStats = [];
    
    users.forEach(user => {
        const userResults = allResults.filter(r => r.userId === user.id);
        if (userResults.length === 0) return;
        
        const totalCorrect = userResults.reduce((sum, r) => sum + r.correct, 0);
        const totalCompleted = userResults.reduce((sum, r) => sum + r.completed, 0);
        const percent = totalCompleted > 0 ? Math.round((totalCorrect / totalCompleted) * 100) : 0;
        
        userStats.push({
            user,
            totalCorrect,
            totalCompleted,
            percent,
            sectionsCount: userResults.length
        });
    });

    userStats.sort((a, b) => {
        if (b.percent !== a.percent) {
            return b.percent - a.percent;
        }
        return b.totalCorrect - a.totalCorrect;
    });

    if (userStats.length === 0) {
        leaderboardTable.innerHTML = `
            <div style="text-align: center; padding: 3rem; background: var(--card-bg); border-radius: 1rem;">
                <i class="fas fa-chart-line" style="font-size: 4rem; color: var(--text-secondary); margin-bottom: 1rem;"></i>
                <p style="color: var(--text-secondary);">Hali hech qanday natija mavjud emas</p>
            </div>
        `;
        return;
    }
    
    leaderboardTable.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>#</th>
                    <th>Foydalanuvchi</th>
                    <th>Guruh</th>
                    <th>Bo'limlar</th>
                    <th>To'g'ri</th>
                    <th>Foiz</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                ${userStats.slice(0, 20).map((stat, index) => {
                    let rankIcon = '';
                    if (index === 0) rankIcon = '🥇';
                    else if (index === 1) rankIcon = '🥈';
                    else if (index === 2) rankIcon = '🥉';
                    else rankIcon = `#${index + 1}`;
                    
                    return `
                        <tr>
                            <td><span class="rank">${rankIcon}</span></td>
                            <td><strong style="color: var(--text-primary);">${stat.user.firstName} ${stat.user.lastName}</strong></td>
                            <td style="color: var(--text-secondary);">${stat.user.group}</td>
                            <td style="color: var(--text-secondary);">${stat.sectionsCount}/12</td>
                            <td style="color: var(--text-secondary);">${stat.totalCorrect}/${stat.totalCompleted}</td>
                            <td><span style="color: var(--accent-primary); font-weight: 600;">${stat.percent}%</span></td>
                            <td>
                                <button class="detail-btn" onclick="showUserDetail('${stat.user.id}')">
                                    <i class="fas fa-chart-line"></i>
                                </button>
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

// Statistikani yangilash
function updateStats() {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));
    const totalUsers = document.getElementById('totalUsers');
    if (totalUsers) totalUsers.textContent = users.length;
}

// Sahifa yuklanganda
window.addEventListener('load', () => {
    const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        loadUserResults();
        loginText.textContent = currentUser.firstName;
        navLoginBtn.style.background = 'var(--success)';
    }
    
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
        themeToggleNav.innerHTML = savedTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }
    
    updateUI();
});

// Keyboard hodisalari
document.addEventListener('keydown', (e) => {
    if (quizSection.style.display !== 'flex') return;
    
    const options = document.querySelectorAll('.option');
    
    if (e.key >= '1' && e.key <= '4') {
        const index = parseInt(e.key) - 1;
        if (options[index]) selectOption(index);
    } else if (e.key === 'Enter' && nextBtn && !nextBtn.disabled) {
        nextQuestion();
    } else if (e.key === 'ArrowLeft' && prevBtn && !prevBtn.disabled) {
        prevQuestion();
    }
});

if (nextBtn) nextBtn.addEventListener('click', nextQuestion);
if (prevBtn) prevBtn.addEventListener('click', prevQuestion);

// Admin panel elementlari
const adminFab = document.getElementById('adminFab');
const adminPanelModal = document.getElementById('adminPanelModal');
const closeAdminPanel = document.getElementById('closeAdminPanel');
const adminClearUsers = document.getElementById('adminClearUsers');
const adminClearResults = document.getElementById('adminClearResults');
const adminClearAll = document.getElementById('adminClearAll');
const adminRefreshData = document.getElementById('adminRefreshData');
const adminMessage = document.getElementById('adminMessage');

// Admin panelni ochish
if (adminFab) {
    adminFab.addEventListener('click', () => {
        adminPanelModal.classList.add('active');
        updateAdminStats();
        loadAdminUsers();
    });
}

// Admin panelni yopish
if (closeAdminPanel) {
    closeAdminPanel.addEventListener('click', () => {
        adminPanelModal.classList.remove('active');
    });
}

// Tashqariga bosilganda yopish
window.addEventListener('click', (e) => {
    if (e.target === adminPanelModal) {
        adminPanelModal.classList.remove('active');
    }
});

// Admin statistikasini yangilash
function updateAdminStats() {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    const results = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESULTS)) || [];
    
    const totalCorrect = results.reduce((sum, r) => sum + r.correct, 0);
    
    document.getElementById('adminTotalUsers').textContent = users.length;
    document.getElementById('adminTotalResults').textContent = results.length;
    document.getElementById('adminTotalCorrect').textContent = totalCorrect;
}

// Foydalanuvchilar ro'yxatini yuklash
function loadAdminUsers() {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    const results = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESULTS)) || [];
    const usersList = document.getElementById('adminUsersList');
    
    if (users.length === 0) {
        usersList.innerHTML = '<div style="text-align: center; padding: 2rem; color: var(--text-secondary);">Hozircha foydalanuvchilar yo\'q</div>';
        return;
    }
    
    usersList.innerHTML = users.map(user => {
        const userResults = results.filter(r => r.userId === user.id);
        const totalCorrect = userResults.reduce((sum, r) => sum + r.correct, 0);
        
        return `
            <div class="admin-user-item">
                <div class="admin-user-info">
                    <span class="admin-user-name">${user.firstName} ${user.lastName}</span>
                    <span class="admin-user-group">${user.group}</span>
                </div>
                <div class="admin-user-results">
                    <i class="fas fa-check-circle"></i> ${totalCorrect} to'g'ri
                </div>
            </div>
        `;
    }).join('');
}

// Xabar ko'rsatish
function showAdminMessage(text, type = 'success') {
    adminMessage.textContent = text;
    adminMessage.className = `admin-message show ${type}`;
    
    setTimeout(() => {
        adminMessage.classList.remove('show');
    }, 3000);
}

// Foydalanuvchilarni tozalash
if (adminClearUsers) {
    adminClearUsers.addEventListener('click', () => {
        if (confirm('Barcha foydalanuvchilar o\'chirilsinmi?')) {
            try {
                // Foydalanuvchilarni tozalash
                localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([]));
                
                // Agar currentUser bo'lsa, uni ham tozalash
                if (currentUser) {
                    localStorage.removeItem(STORAGE_KEYS.USER);
                    currentUser = null;
                    loginText.textContent = 'Kirish';
                    navLoginBtn.style.background = 'var(--accent-gradient)';
                }
                
                // UI ni yangilash
                sectionResults = {};
                updateUI();
                updateAdminStats();
                loadAdminUsers();
                
                showAdminMessage('Barcha foydalanuvchilar tozalandi!', 'success');
            } catch (error) {
                showAdminMessage('Xatolik yuz berdi!', 'error');
            }
        }
    });
}

// Natijalarni tozalash
if (adminClearResults) {
    adminClearResults.addEventListener('click', () => {
        if (confirm('Barcha test natijalari o\'chirilsinmi?')) {
            try {
                localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify([]));
                
                // Current user natijalarini tozalash
                if (currentUser) {
                    sectionResults = {};
                }
                
                updateUI();
                updateAdminStats();
                loadAdminUsers();
                
                showAdminMessage('Barcha natijalar tozalandi!', 'success');
            } catch (error) {
                showAdminMessage('Xatolik yuz berdi!', 'error');
            }
        }
    });
}

// Hammasini tozalash
if (adminClearAll) {
    adminClearAll.addEventListener('click', () => {
        if (confirm('⚠️ BU AMALNI QAYTARIB BO\'LMAYDI!\n\nBarcha foydalanuvchilar va natijalar o\'chirilsinmi?')) {
            try {
                // Hammasini tozalash
                localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([]));
                localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify([]));
                
                // Current userni tozalash
                if (currentUser) {
                    localStorage.removeItem(STORAGE_KEYS.USER);
                    currentUser = null;
                    loginText.textContent = 'Kirish';
                    navLoginBtn.style.background = 'var(--accent-gradient)';
                }
                
                // UI ni yangilash
                sectionResults = {};
                updateUI();
                updateAdminStats();
                loadAdminUsers();
                
                showAdminMessage('Hamma ma\'lumotlar tozalandi!', 'success');
                
                // Qo'shimcha: sahifani qayta yuklash
                setTimeout(() => {
                    location.reload();
                }, 1500);
                
            } catch (error) {
                showAdminMessage('Xatolik yuz berdi!', 'error');
            }
        }
    });
}

// Ma'lumotlarni yangilash
if (adminRefreshData) {
    adminRefreshData.addEventListener('click', () => {
        updateAdminStats();
        loadAdminUsers();
        showAdminMessage('Ma\'lumotlar yangilandi!', 'success');
    });
}

// Klaviatura tugmalari orqali admin panelni ochish
let keyBuffer = '';
let lastKeyTime = 0;

document.addEventListener('keydown', (e) => {
    // Ctrl+V tekshirish
    if (e.ctrlKey && e.key === 'v') {
        e.preventDefault(); // Brauzerning odatdagi paste amalini bloklash
        
        const currentTime = new Date().getTime();
        
        // 2 sekund ichida ketma-ket bosilganmi tekshirish
        if (currentTime - lastKeyTime < 2000) {
            keyBuffer += 'v';
            
            // "vvv" (3 marta Ctrl+V) bosilganda admin panel ochiladi
            if (keyBuffer === 'vvv') {
                openAdminPanel();
                keyBuffer = ''; // Bufferni tozalash
            }
        } else {
            // Vaqt o'tib ketgan bo'lsa, yangidan boshlash
            keyBuffer = 'v';
        }
        
        lastKeyTime = currentTime;
    }
    
    // Alternative: Ctrl+Shift+A orqali ochish
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        openAdminPanel();
    }
    
    // Alternative: Ctrl+Alt+Delete (faqat admin uchun)
    if (e.ctrlKey && e.altKey && e.key === 'Delete') {
        e.preventDefault();
        openAdminPanel();
    }
});

// Admin panelni ochish funksiyasi
function openAdminPanel() {
    // Admin panel mavjudligini tekshirish
    if (!adminPanelModal) {
        console.error('Admin panel topilmadi!');
        return;
    }
    
    // Panelni ochish
    adminPanelModal.classList.add('active');
    
    // Ma'lumotlarni yangilash
    if (typeof updateAdminStats === 'function') {
        updateAdminStats();
    }
    
    if (typeof loadAdminUsers === 'function') {
        loadAdminUsers();
    }
    
    // Ovozli effekt (ixtiyoriy)
    playAdminSound();
    
    // Animatsiya
    const modalContent = adminPanelModal.querySelector('.modal-content');
    if (modalContent) {
        modalContent.style.animation = 'none';
        modalContent.offsetHeight;
        modalContent.style.animation = 'modalSlide 0.3s ease';
    }
    
    // Konsolga xabar (faqat developer uchun)
    console.log('%c🔐 Admin panel ochildi', 'color: gold; font-size: 16px; font-weight: bold;');
}

// Ovozli effekt (ixtiyoriy)
function playAdminSound() {
    try {
        const audio = new Audio();
        audio.src = 'data:audio/wav;base64,UklGRlwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVoAAACAgICAf39/f39/f3+AgICAf39/f39/f3+AgICAf39/f39/f3+AgICAf39/f39/f3+AgICAf39/f39/f38='; // Qisqa beep sound
        audio.volume = 0.3;
        audio.play().catch(() => {}); // Xatolarni yashirish
    } catch (e) {
        // Ovoz chiqmasa davom etish
    }
}

// Sekret kombinatsiya: yuqori pastga chap o'ng (Konami kod)
const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiIndex = 0;

document.addEventListener('keydown', (e) => {
    // Konami kodni tekshirish
    if (e.key === konamiCode[konamiIndex]) {
        konamiIndex++;
        
        if (konamiIndex === konamiCode.length) {
            openAdminPanel();
            konamiIndex = 0;
            
            // Maxsus effekt
            document.body.style.animation = 'rainbow 1s ease';
            setTimeout(() => {
                document.body.style.animation = '';
            }, 1000);
        }
    } else {
        konamiIndex = 0;
    }
});

// Rainbow animatsiyasi (style.css ga qo'shing)
const style = document.createElement('style');
style.textContent = `
@keyframes rainbow {
    0% { filter: hue-rotate(0deg); }
    100% { filter: hue-rotate(360deg); }
}
`;
document.head.appendChild(style);

// Parol orqali kirish (Ctrl+Shift+P)
let passwordBuffer = '';
const adminPassword = 'admin123'; // O'zgartirishingiz mumkin

document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        
        const password = prompt('🔐 Admin parolini kiriting:');
        if (password === adminPassword) {
            openAdminPanel();
        } else if (password !== null) {
            alert('❌ Noto\'g\'ri parol!');
        }
    }
});

// Tez ochish: 5 marta tez bosish (mobil uchun)
let tapCount = 0;
let tapTimer;

document.addEventListener('touchstart', (e) => {
    // Mobil qurilmalar uchun
    if (window.innerWidth <= 768) {
        tapCount++;
        
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => {
            tapCount = 0;
        }, 1000);
        
        if (tapCount === 5) {
            openAdminPanel();
            tapCount = 0;
            
            // Haptic feedback (agar mobil qurilma qo'llasa)
            if (navigator.vibrate) {
                navigator.vibrate(200);
            }
        }
    }
});

// Sekret so'z: "admin" yozish
let secretWord = '';
document.addEventListener('keydown', (e) => {
    if (e.key.length === 1 && e.key.match(/[a-zA-Z]/)) {
        secretWord += e.key.toLowerCase();
        
        if (secretWord.length > 5) {
            secretWord = secretWord.slice(-5);
        }
        
        if (secretWord === 'admin') {
            openAdminPanel();
            secretWord = '';
        }
    }
});

// Developer console orqali ochish (ixtiyoriy)
window.openAdminPanel = openAdminPanel;

// Qisqa yo'l: Ctrl+` (backtick)
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        openAdminPanel();
    }
});

// Escape qilish: Ctrl+Escape
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Escape') {
        e.preventDefault();
        if (adminPanelModal && adminPanelModal.classList.contains('active')) {
            adminPanelModal.classList.remove('active');
        }
    }
});