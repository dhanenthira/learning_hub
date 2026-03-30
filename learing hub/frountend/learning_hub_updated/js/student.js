// ===================================
// STUDENT DASHBOARD LOGIC
// Fully dynamic from sessionStorage (teacher-uploaded notes)
// ===================================

const NOTES_STORAGE_KEY = 'learningHub_notes';
const ITEMS_PER_PAGE = 6;

let currentPage = 1;
let activeFilter = 'all';
let searchQuery = '';
let filteredSubjects = [];
let activeNoteSubjectFilter = 'all';

// ---- Helpers ----

function getAllNotes() {
    const stored = sessionStorage.getItem(NOTES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveNotes(notes) {
    sessionStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

function getSubjectsFromNotes(notes) {
    const map = {};
    notes.forEach(n => {
        const sub = n.subject || 'General';
        if (!map[sub]) map[sub] = { title: sub, count: 0 };
        map[sub].count++;
    });
    return Object.values(map);
}

const subjectColors = {
    'Mathematics': '#DBEAFE', 'Computer Science': '#D1FAE5',
    'Physics': '#EDE9FE', 'Chemistry': '#FEF3C7',
    'English': '#FFF7ED', 'General': '#F3F4F6'
};
function getSubjectColor(sub) { return subjectColors[sub] || '#E0F2FE'; }

// ---- Stats ----

function updateStats() {
    const notes = getAllNotes();
    const subjects = getSubjectsFromNotes(notes);
    const s1 = document.querySelector('.stat-item:nth-child(1) .stat-num');
    const s2 = document.querySelector('.stat-item:nth-child(2) .stat-num');
    if (s1) s1.textContent = subjects.length;
    if (s2) s2.textContent = notes.length;
}

// ---- Subjects ----

function applyFilters() {
    const notes = getAllNotes();
    const subjects = getSubjectsFromNotes(notes);
    filteredSubjects = subjects.filter(s => {
        const matchFilter = activeFilter === 'all' || s.title.toLowerCase() === activeFilter.toLowerCase();
        const matchSearch = !searchQuery || s.title.toLowerCase().includes(searchQuery);
        return matchFilter && matchSearch;
    });
    currentPage = 1;
    renderSubjects();
}

function renderSubjects() {
    const grid = document.getElementById('subjectsGrid');
    const notes = getAllNotes();

    if (notes.length === 0) {
        grid.innerHTML = `
        <div class="subjects-empty-state">
            <div class="subjects-empty-icon">📚</div>
            <div class="subjects-empty-title">No subjects yet</div>
            <div class="subjects-empty-sub">Your teacher hasn't uploaded any notes this session. Check back soon!</div>
        </div>`;
        document.getElementById('subjectCount').textContent = '0 subjects';
        document.getElementById('pagination').style.display = 'none';
        return;
    }

    document.getElementById('pagination').style.display = '';
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const paged = filteredSubjects.slice(start, start + ITEMS_PER_PAGE);

    if (paged.length === 0) {
        grid.innerHTML = `<div class="subjects-empty-state">
            <div class="subjects-empty-icon">🔍</div>
            <div class="subjects-empty-title">No subjects match your search</div></div>`;
    } else {
        grid.innerHTML = paged.map(s => `
        <div class="subject-card" onclick="filterNotesBySubject('${encodeURIComponent(s.title)}')">
            <div class="subject-card-header" style="background:${getSubjectColor(s.title)}">
                <div style="font-size:2rem; margin: auto;">📖</div>
            </div>
            <div class="subject-card-body">
                <div class="subject-card-title">${s.title}</div>
                <div class="subject-card-teacher">Uploaded by Teacher</div>
                <div class="subject-card-meta">
                    <span class="subject-tag tag-green">${s.count} Note${s.count !== 1 ? 's' : ''}</span>
                </div>
            </div>
        </div>`).join('');
    }

    document.getElementById('subjectCount').textContent =
        `${filteredSubjects.length} subject${filteredSubjects.length !== 1 ? 's' : ''}`;
    renderPagination();
}

function filterNotesBySubject(encoded) {
    activeNoteSubjectFilter = decodeURIComponent(encoded);
    renderNotes();
    document.getElementById('recentNotes').scrollIntoView({ behavior: 'smooth' });
}

function renderPagination() {
    const totalPages = Math.ceil(filteredSubjects.length / ITEMS_PER_PAGE);
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageNumbers = document.getElementById('pageNumbers');
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages || totalPages === 0;
    pageNumbers.innerHTML = '';
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.className = 'page-num' + (i === currentPage ? ' active' : '');
        btn.textContent = i;
        btn.onclick = () => { currentPage = i; renderSubjects(); };
        pageNumbers.appendChild(btn);
    }
}

function prevPage() { if (currentPage > 1) { currentPage--; renderSubjects(); } }
function nextPage() {
    const totalPages = Math.ceil(filteredSubjects.length / ITEMS_PER_PAGE);
    if (currentPage < totalPages) { currentPage++; renderSubjects(); }
}

function filterSubjects() {
    const val = document.getElementById('searchInput').value.trim().toLowerCase();
    searchQuery = val;
    document.getElementById('clearBtn').style.display = val ? 'block' : 'none';
    applyFilters();
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    searchQuery = '';
    document.getElementById('clearBtn').style.display = 'none';
    applyFilters();
}

function setFilter(filter, btn) {
    activeFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyFilters();
}

// ---- Notes Section ----

function renderNotes() {
    const grid = document.getElementById('notesGrid');
    if (!grid) return;

    const allNotes = getAllNotes();
    const notes = activeNoteSubjectFilter === 'all'
        ? allNotes
        : allNotes.filter(n => n.subject === activeNoteSubjectFilter);

    const sorted = [...notes].sort((a, b) => (b.id || 0) - (a.id || 0));

    const badge = document.getElementById('notesBadge');
    if (badge) badge.textContent = allNotes.length > 0
        ? `${allNotes.length} note${allNotes.length !== 1 ? 's' : ''}`
        : 'Live Session';

    // Show active subject filter pill
    const filterLabel = document.getElementById('notesFilterLabel');
    if (filterLabel) {
        filterLabel.style.display = activeNoteSubjectFilter !== 'all' ? 'inline-flex' : 'none';
        filterLabel.textContent = activeNoteSubjectFilter + ' ✕';
    }

    if (sorted.length === 0) {
        grid.innerHTML = `
        <div class="notes-empty-state">
            <div class="notes-empty-icon">📭</div>
            <div class="notes-empty-title">${allNotes.length === 0 ? 'No notes uploaded yet' : 'No notes for this subject'}</div>
            <div class="notes-empty-sub">${allNotes.length === 0
                ? 'Your teacher has not uploaded any notes this session.'
                : 'Try a different subject or clear the filter.'}</div>
        </div>`;
        return;
    }

    grid.innerHTML = sorted.map(n => {
        const color = getSubjectColor(n.subject);
        const dateStr = n.date
            ? new Date(n.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            : 'Unknown date';
        return `
        <div class="student-note-card" id="snote-${n.id}">
            <div class="student-note-top" style="background:${color}">
                <span class="student-note-subject">${n.subject || 'General'}</span>
                <button class="student-note-delete" onclick="deleteStudentNote(${n.id})" title="Remove note">✕</button>
            </div>
            <div class="student-note-body">
                <div class="student-note-title">${n.title}</div>
                <div class="student-note-desc">${n.desc || ''}</div>
                ${n.youtube ? `<a class="student-note-yt" href="${n.youtube}" target="_blank" rel="noopener">&#9654; Watch Video</a>` : ''}
            </div>
            <div class="student-note-footer">
                <span class="student-note-date">${dateStr}</span>
                ${n.file ? `<span class="student-note-file">&#128206; ${n.file}</span>` : ''}
            </div>
        </div>`;
    }).join('');
}

function clearNoteFilter() {
    activeNoteSubjectFilter = 'all';
    renderNotes();
}

function deleteStudentNote(id) {
    let notes = getAllNotes();
    notes = notes.filter(n => n.id !== id);
    saveNotes(notes);

    const card = document.getElementById('snote-' + id);
    if (card) {
        card.style.transition = 'all 0.28s ease';
        card.style.opacity = '0';
        card.style.transform = 'scale(0.88)';
        setTimeout(() => { renderNotes(); applyFilters(); updateStats(); }, 300);
    } else {
        renderNotes(); applyFilters(); updateStats();
    }
}

// ---- Auth / Nav ----

function logout() { sessionStorage.clear(); window.location.href = 'login.html'; }
function toggleMenu() { document.querySelector('.sidebar').classList.toggle('open'); }

// ---- Init ----
applyFilters();
renderNotes();
updateStats();
