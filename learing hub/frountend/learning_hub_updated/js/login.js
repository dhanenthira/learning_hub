// ===================================
// LOGIN LOGIC — connected to Spring Boot API
// ===================================

const API_BASE = 'http://localhost:8080/api';

const REDIRECTS = {
    student: 'student-dashboard.html',
    teacher: 'teacher-dashboard.html',
    admin: 'admin-dashboard.html'
};

// Tab Switching
const tabs = document.querySelectorAll('.role-tab');
const forms = document.querySelectorAll('.login-form');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        forms.forEach(f => f.classList.remove('active'));
        tab.classList.add('active');
        const role = tab.dataset.role;
        document.getElementById('form' + role.charAt(0).toUpperCase() + role.slice(1)).classList.add('active');
        document.getElementById('loginError').style.display = 'none';
    });
});

async function login(role) {
    const errorEl = document.getElementById('loginError');
    errorEl.style.display = 'none';
    errorEl.style.color = '#dc2626';

    let usernameEl, passwordEl;
    if (role === 'student') {
        usernameEl = document.getElementById('studentUser');
        passwordEl = document.getElementById('studentPass');
    } else if (role === 'teacher') {
        usernameEl = document.getElementById('teacherUser');
        passwordEl = document.getElementById('teacherPass');
    } else if (role === 'admin') {
        usernameEl = document.getElementById('adminUser');
        passwordEl = document.getElementById('adminPass');
    } else {
        return;
    }

    const username = usernameEl.value.trim();
    const password = passwordEl.value.trim();

    if (!username || !password) {
        showError('Please enter both username and password.');
        return;
    }

    // Disable button during request
    const btn = document.querySelector(`#form${role.charAt(0).toUpperCase() + role.slice(1)} .btn-login`);
    const originalText = btn.textContent;
    btn.textContent = 'Signing in…';
    btn.disabled = true;

    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, role })
        });

        const data = await response.json();

        if (!response.ok) {
            showError(data.error || 'Login failed. Please try again.');
            btn.textContent = originalText;
            btn.disabled = false;
            usernameEl.focus();
            return;
        }

        // Save session
        sessionStorage.setItem('lh_role', role);
        sessionStorage.setItem('lh_user', JSON.stringify(data.user));

        // Animate then redirect
        btn.textContent = '✓ Logging in…';
        btn.style.background = 'linear-gradient(135deg, #10B981, #059669)';
        setTimeout(() => { window.location.href = REDIRECTS[role]; }, 800);

    } catch (err) {
        console.error('Login error:', err);
        showError('Unable to connect to the server. Make sure the backend is running.');
        btn.textContent = originalText;
        btn.disabled = false;
    }
}

function showError(msg) {
    const el = document.getElementById('loginError');
    el.textContent = '⚠ ' + msg;
    el.style.color = '#dc2626';
    el.style.display = 'block';
    el.style.animation = 'none';
    requestAnimationFrame(() => { el.style.animation = 'fadeIn 0.3s ease'; });
}

// Allow Enter key to submit
document.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        const activeTab = document.querySelector('.role-tab.active');
        if (activeTab) login(activeTab.dataset.role);
    }
});
