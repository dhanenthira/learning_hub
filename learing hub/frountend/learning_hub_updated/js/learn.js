/* ============================================================
   LEARNING HUB – learn.js
   Flow: Subject → Unit → Learn Content
   Fully driven by teacher-uploaded notes (sessionStorage)
   ============================================================ */

const NOTES_STORAGE_KEY = 'learningHub_notes';

let selectedSubject = null;
let selectedUnit = null;

// ── Helpers ────────────────────────────────────────────────

function getAllNotes() {
    const stored = sessionStorage.getItem(NOTES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

// Group notes by subject
function getSubjectMap() {
    const notes = getAllNotes();
    const map = {};
    notes.forEach(n => {
        const sub = n.subject || 'General';
        if (!map[sub]) map[sub] = [];
        map[sub].push(n);
    });
    return map;
}

const subjectColors = {
    'Mathematics': { bg: '#DBEAFE', color: '#1D4ED8' },
    'Computer Science': { bg: '#D1FAE5', color: '#065F46' },
    'Physics': { bg: '#EDE9FE', color: '#5B21B6' },
    'Chemistry': { bg: '#FEF3C7', color: '#92400E' },
    'English': { bg: '#FFF7ED', color: '#9A3412' },
    'General': { bg: '#F3F4F6', color: '#374151' }
};
function getSubjectStyle(sub) {
    return subjectColors[sub] || { bg: '#E0F2FE', color: '#0369A1' };
}

// ── Views ─────────────────────────────────────────────────

function showOnly(id) {
    ['view-subject', 'view-unit', 'view-content'].forEach(v => {
        document.getElementById(v).style.display = (v === id) ? 'block' : 'none';
    });
}

function updatePills(current) {
    const order = ['pill-subject', 'pill-unit', 'pill-content'];
    const currentIdx = order.indexOf(current);
    order.forEach((p, i) => {
        const el = document.getElementById(p);
        if (!el) return;
        el.className = 'step-pill';
        if (i < currentIdx) el.classList.add('done');
        else if (i === currentIdx) el.classList.add('active');
    });
}

function updateBreadcrumb() {
    const parts = ['<span>Home</span>'];
    if (selectedSubject) parts.push(`<span class="breadcrumb-sep">›</span><span>${selectedSubject}</span>`);
    if (selectedUnit) parts.push(`<span class="breadcrumb-sep">›</span><span>${selectedUnit.title}</span>`);
    const el = document.getElementById('breadcrumb');
    if (el) el.innerHTML = parts.join('');
}

// ── Step 1 – Subjects ─────────────────────────────────────

function renderSubjectsView() {
    const grid = document.getElementById('subjectGrid');
    if (!grid) return;

    const map = getSubjectMap();
    const subjects = Object.keys(map);

    if (subjects.length === 0) {
        grid.innerHTML = `
        <div class="learn-empty-state">
            <div class="learn-empty-icon">📚</div>
            <div class="learn-empty-title">No subjects yet</div>
            <div class="learn-empty-sub">Your teacher hasn't uploaded any notes this session.</div>
        </div>`;
        return;
    }

    grid.innerHTML = subjects.map(sub => {
        const style = getSubjectStyle(sub);
        const count = map[sub].length;
        return `
        <div class="subj-card" onclick="selectSubject('${encodeURIComponent(sub)}')">
            <div class="subj-header" style="background:${style.bg}">
                <span style="font-size:2rem;">📖</span>
            </div>
            <div class="subj-body">
                <div class="subj-name">${sub}</div>
                <div class="subj-meta">Uploaded by Teacher</div>
                <div class="subj-units">📝 ${count} Note${count !== 1 ? 's' : ''}</div>
            </div>
        </div>`;
    }).join('');
}

function selectSubject(encoded) {
    selectedSubject = decodeURIComponent(encoded);
    selectedUnit = null;
    const subjectLabelEl = document.getElementById('subjectLabel');
    if (subjectLabelEl) subjectLabelEl.textContent = selectedSubject;
    renderUnitsView();
    showOnly('view-unit');
    updatePills('pill-unit');
    updateBreadcrumb();
}

function goToSubject() {
    selectedSubject = null; selectedUnit = null;
    showOnly('view-subject');
    updatePills('pill-subject');
    updateBreadcrumb();
    renderSubjectsView();
}

// ── Step 2 – Units (Notes list for subject) ───────────────

function renderUnitsView() {
    const list = document.getElementById('unitsList');
    if (!list) return;

    const map = getSubjectMap();
    const notes = (map[selectedSubject] || []).sort((a, b) => (b.id || 0) - (a.id || 0));

    // Update subject banner
    const banner = document.getElementById('subjBanner');
    if (banner) {
        const style = getSubjectStyle(selectedSubject);
        banner.style.background = style.bg;
        banner.innerHTML = `<span style="font-size:1.5rem;font-weight:800;color:${style.color}">${selectedSubject}</span>
            <span style="font-size:0.85rem;color:#64748B;margin-left:0.75rem;">${notes.length} note${notes.length !== 1 ? 's' : ''}</span>`;
    }

    if (notes.length === 0) {
        list.innerHTML = `<div class="learn-empty-state">
            <div class="learn-empty-icon">📭</div>
            <div class="learn-empty-title">No notes for this subject</div>
        </div>`;
        return;
    }

    list.innerHTML = notes.map((n, i) => {
        const dateStr = n.date
            ? new Date(n.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            : '';
        return `
        <div class="unit-item" onclick="selectUnit(${n.id})">
            <div class="unit-num">N${i + 1}</div>
            <div class="unit-info">
                <div class="unit-title">${n.title || 'Untitled'}</div>
                <div class="unit-desc">${n.desc || 'No description'}</div>
                <div class="unit-topics">${dateStr ? '📅 ' + dateStr : ''}${n.file ? '&nbsp;&nbsp;📎 ' + n.file : ''}</div>
            </div>
            <div class="unit-arrow">›</div>
        </div>`;
    }).join('');
}

function selectUnit(noteId) {
    const notes = getAllNotes();
    const note = notes.find(n => n.id === noteId);
    if (!note) return;
    selectedUnit = note;
    renderContent();
    showOnly('view-content');
    updatePills('pill-content');
    updateBreadcrumb();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goToUnit() {
    selectedUnit = null;
    showOnly('view-unit');
    updatePills('pill-unit');
    updateBreadcrumb();
}

// ── Step 3 – Content ──────────────────────────────────────

function renderContent() {
    const n = selectedUnit;

    // Video section
    const videoSection = document.getElementById('videoSection');
    const lectureVideo = document.getElementById('lectureVideo');
    const videoTitle   = document.getElementById('videoTitle');
    const videoMeta    = document.getElementById('videoMeta');

    if (n.youtube) {
        // Convert watch URL to embed
        let embedUrl = n.youtube;
        const match = n.youtube.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        if (match) embedUrl = `https://www.youtube.com/embed/${match[1]}`;
        if (lectureVideo) lectureVideo.src = embedUrl;
        if (videoTitle)   videoTitle.textContent = n.title || '';
        if (videoMeta)    videoMeta.innerHTML = `<span class="vmeta-chip">📚 ${n.subject || 'General'}</span>${n.date ? `<span class="vmeta-chip">📅 ${n.date}</span>` : ''}`;
        if (videoSection) videoSection.style.display = '';
    } else {
        if (videoSection) videoSection.style.display = 'none';
        if (lectureVideo) lectureVideo.src = '';
    }

    // Topics / description
    const udTopics = document.getElementById('udTopics');
    if (udTopics) {
        udTopics.innerHTML = n.desc
            ? `<div class="ud-topic"><div class="ud-topic-dot"></div>${n.desc}</div>`
            : '<div style="color:#94A3B8;font-size:0.88rem;">No description provided.</div>';
    }

    // Notes (file)
    const notesList = document.getElementById('notesList');
    if (notesList) {
        if (n.file) {
            notesList.innerHTML = `
            <div class="res-item">
                <span class="res-item-icon">📄</span>
                <div class="res-item-text">
                    <div class="res-item-name">${n.file}</div>
                    <div class="res-item-size">Uploaded by Teacher</div>
                </div>
                <button class="res-item-dl" onclick="startDownload('${n.file}')">⬇ PDF</button>
            </div>`;
        } else {
            notesList.innerHTML = `<div style="color:#94A3B8;font-size:0.85rem;padding:0.5rem 0;">No file attached to this note.</div>`;
        }
    }

    // PYQs – none without teacher data
    const pyqList = document.getElementById('pyqList');
    if (pyqList) pyqList.innerHTML = `<div style="color:#94A3B8;font-size:0.85rem;padding:0.5rem 0;">No past year questions uploaded yet.</div>`;

    // Extras
    const extraList = document.getElementById('extraList');
    if (extraList) extraList.innerHTML = `<div style="color:#94A3B8;font-size:0.85rem;padding:0.5rem 0;">No extra resources uploaded yet.</div>`;
}

// ── Toast ────────────────────────────────────────────────

function startDownload(name) {
    showToast(`⬇ Downloading: ${name.slice(0, 32)}…`);
}

function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}

// ── Nav ──────────────────────────────────────────────────

function logout() { sessionStorage.clear(); window.location.href = 'login.html'; }
function toggleMenu() { document.querySelector('.sidebar')?.classList.toggle('open'); }

// ── Init ─────────────────────────────────────────────────
renderSubjectsView();
showOnly('view-subject');
updatePills('pill-subject');
