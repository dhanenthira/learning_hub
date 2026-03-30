// ===================================
// NOTES PAGE – driven by sessionStorage (teacher uploads)
// ===================================

const NOTES_STORAGE_KEY = 'learningHub_notes';

let activeSubjectFilter = 'all';
let notesSearchQuery = '';
let currentNoteId = null;

function getAllNotes() {
    const stored = sessionStorage.getItem(NOTES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

const subjectColors = {
    'Mathematics': '#DBEAFE', 'Computer Science': '#D1FAE5',
    'Physics': '#EDE9FE', 'Chemistry': '#FEF3C7',
    'English': '#FFF7ED', 'General': '#F3F4F6'
};
function getColor(sub) { return subjectColors[sub] || '#E0F2FE'; }

// ── Filter tabs ──────────────────────────────────────────

function buildFilterTabs() {
    const notes = getAllNotes();
    const subjects = [...new Set(notes.map(n => n.subject || 'General'))];
    const wrap = document.getElementById('filterTabs');
    if (!wrap) return;

    wrap.innerHTML = `<button class="filter-tab${activeSubjectFilter === 'all' ? ' active' : ''}" onclick="filterBySubject('all',this)">All</button>` +
        subjects.map(s => `<button class="filter-tab${activeSubjectFilter === s ? ' active' : ''}" onclick="filterBySubject('${s}',this)">${s}</button>`).join('');
}

function filterBySubject(subject, btn) {
    activeSubjectFilter = subject;
    document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderNotesPage();
}

function filterNotes() {
    notesSearchQuery = (document.getElementById('notesSearch')?.value || '').trim().toLowerCase();
    renderNotesPage();
}

// ── Render ───────────────────────────────────────────────

function renderNotesPage() {
    const grid = document.getElementById('notesPageGrid');
    if (!grid) return;

    const all = getAllNotes();

    if (all.length === 0) {
        grid.innerHTML = `
        <div class="notes-page-empty">
            <div style="font-size:3.5rem;margin-bottom:0.75rem;">📭</div>
            <div style="font-size:1.05rem;font-weight:700;color:#475569;">No notes available yet</div>
            <div style="font-size:0.85rem;color:#94A3B8;margin-top:0.4rem;">Your teacher hasn't uploaded any notes this session.</div>
        </div>`;
        return;
    }

    const filtered = all.filter(n => {
        const matchSub = activeSubjectFilter === 'all' || (n.subject || 'General') === activeSubjectFilter;
        const matchQ = !notesSearchQuery ||
            (n.title || '').toLowerCase().includes(notesSearchQuery) ||
            (n.subject || '').toLowerCase().includes(notesSearchQuery) ||
            (n.desc || '').toLowerCase().includes(notesSearchQuery);
        return matchSub && matchQ;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="notes-page-empty">
            <div style="font-size:3rem;margin-bottom:0.6rem;">🔍</div>
            <div style="font-size:1rem;font-weight:700;color:#475569;">No notes match your search</div>
        </div>`;
        return;
    }

    const sorted = [...filtered].sort((a, b) => (b.id || 0) - (a.id || 0));

    grid.innerHTML = sorted.map(n => {
        const color = getColor(n.subject);
        const dateStr = n.date
            ? new Date(n.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            : 'Unknown date';
        return `
        <div class="note-page-card">
            <div class="note-page-card-top" style="background:${color}">
                <div class="note-page-info">
                    <div class="note-page-title">${n.title || 'Untitled'}</div>
                    <div class="note-page-subject">${n.subject || 'General'}</div>
                    <div class="note-page-desc">${n.desc || ''}</div>
                </div>
            </div>
            <div class="note-page-meta">
                <span class="subject-tag" style="background:#E0F2FE;color:#0369A1">${dateStr}</span>
                ${n.file ? `<span class="subject-tag" style="background:#F0FDF4;color:#15803D">📎 ${n.file}</span>` : ''}
                ${n.youtube ? `<a class="subject-tag" style="background:#FEF2F2;color:#DC2626;text-decoration:none" href="${n.youtube}" target="_blank" rel="noopener">▶ Video</a>` : ''}
            </div>
            <div class="note-page-footer">
                <button class="btn-view" onclick="viewNote(${n.id})">View</button>
                <button class="btn-download" onclick="downloadNote(${n.id})">Download</button>
            </div>
        </div>`;
    }).join('');
}

// ── View modal ───────────────────────────────────────────

function viewNote(id) {
    const notes = getAllNotes();
    const note = notes.find(n => n.id === id);
    if (!note) return;
    currentNoteId = id;
    document.getElementById('modalTitle').textContent = note.title || 'Untitled';
    document.getElementById('modalSubject').textContent = (note.subject || 'General') + (note.date ? ' · ' + note.date : '');
    document.getElementById('modalBody').innerHTML = note.desc
        ? `<p>${note.desc}</p>${note.youtube ? `<p><a href="${note.youtube}" target="_blank" rel="noopener" style="color:#3B82F6;font-weight:600;">▶ Watch on YouTube</a></p>` : ''}`
        : '<p><em>No content preview available.</em></p>';
    document.getElementById('noteModal').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeModal(e) {
    if (e.target === document.getElementById('noteModal')) closeNoteModal();
}

function closeNoteModal() {
    document.getElementById('noteModal').style.display = 'none';
    document.body.style.overflow = '';
}

// ── Download ─────────────────────────────────────────────

function downloadNote(idArg) {
    const id = idArg || currentNoteId;
    const notes = getAllNotes();
    const note = notes.find(n => n.id === id);
    if (!note) return;
    const content = `Learning Hub – ${note.title}\nSubject: ${note.subject}\nDate: ${note.date}\n\n===== DESCRIPTION =====\n${note.desc || ''}\n\n[Original file: ${note.file || 'N/A'}]`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = (note.title || 'note').replace(/[^a-z0-9]/gi, '_') + '.txt';
    a.click(); URL.revokeObjectURL(url);
}

// ── Nav ──────────────────────────────────────────────────

function logout() { sessionStorage.clear(); window.location.href = 'login.html'; }
function toggleMenu() { document.querySelector('.sidebar').classList.toggle('open'); }

// ── Init ─────────────────────────────────────────────────
buildFilterTabs();
renderNotesPage();
