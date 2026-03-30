// teacher.js – Teacher Dashboard logic with YouTube link support

// ==================== Data Layer ====================
const NOTES_STORAGE_KEY = 'learningHub_notes';

// Get notes from sessionStorage (clears on tab close / refresh = simulates DB disconnect)
function getNotes() {
    const stored = sessionStorage.getItem(NOTES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

// Save notes to sessionStorage
function saveNotes(notes) {
    sessionStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

// ==================== Upload Note ====================
function uploadNote() {
    const title = document.getElementById('noteTitle').value.trim();
    const subject = document.getElementById('noteSubject').value;
    const desc = document.getElementById('noteDesc').value.trim();
    const youtube = document.getElementById('noteYoutube').value.trim();

    if (!title || !subject) {
        alert('Please fill in title and subject.');
        return;
    }

    // Handle file (simplified – you can store file name as placeholder)
    const fileInput = document.getElementById('fileInput');
    let fileName = '';
    if (fileInput.files.length > 0) {
        fileName = fileInput.files[0].name;
    }

    const notes = getNotes();
    const newNote = {
        id: Date.now(), // unique ID
        title,
        subject,
        desc,
        youtube, // new field
        file: fileName, // store file name (or you could store base64, but that's heavy)
        views: 0,
        downloads: 0,
        date: new Date().toISOString().split('T')[0] // YYYY-MM-DD
    };

    notes.push(newNote);
    saveNotes(notes);

    // Show success message
    const successDiv = document.getElementById('uploadSuccess');
    successDiv.style.display = 'block';
    setTimeout(() => { successDiv.style.display = 'none'; }, 3000);

    // Reset form
    resetUploadForm();

    // Refresh notes list and stats
    displayTeacherNotes();
    updateStats();
}

// ==================== Reset Upload Form ====================
function resetUploadForm() {
    document.getElementById('uploadForm').reset();
    document.getElementById('noteYoutube').value = ''; // clear YouTube field
    document.getElementById('filePreview').style.display = 'none';
    document.getElementById('filePreview').innerHTML = '';
}

// ==================== Handle File Selection (simple preview) ====================
function handleFile(input) {
    const file = input.files[0];
    if (!file) return;
    const preview = document.getElementById('filePreview');
    preview.style.display = 'block';
    preview.innerHTML = `<span>${file.name} (${(file.size / 1024).toFixed(1)} KB)</span>`;
}

// ==================== Display Notes in Manage Section ====================
function displayTeacherNotes(filterText = '') {
    const notes = getNotes();
    const container = document.getElementById('teacherNotesList');
    if (!container) return;

    if (notes.length === 0) {
        container.innerHTML = '<p class="empty-state">No notes uploaded yet. Click "Upload Notes" to add one.</p>';
        return;
    }

    // Filter notes if search is active
    let filtered = notes;
    if (filterText.trim() !== '') {
        const lowerFilter = filterText.toLowerCase();
        filtered = notes.filter(n =>
            n.title.toLowerCase().includes(lowerFilter) ||
            n.subject.toLowerCase().includes(lowerFilter) ||
            (n.desc && n.desc.toLowerCase().includes(lowerFilter))
        );
    }

    if (filtered.length === 0) {
        container.innerHTML = '<p class="empty-state">No matching notes found.</p>';
        return;
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => (b.id || 0) - (a.id || 0));

    let html = '';
    filtered.forEach(note => {
        html += `
            <div class="note-card" data-id="${note.id}">
                <div class="note-card-header">
                    <h4>${escapeHtml(note.title)}</h4>
                    <span class="subject-badge">${escapeHtml(note.subject)}</span>
                </div>
                <div class="note-card-body">
                    <p>${escapeHtml(note.desc) || '<em>No description</em>'}</p>
                    ${note.youtube ? `<div class="note-youtube"><a href="${escapeHtml(note.youtube)}" target="_blank" rel="noopener">Watch on YouTube</a></div>` : ''}
                    <div class="note-meta">
                        <span>${note.date || 'Unknown'}</span>
                        <span>${note.views || 0} views</span>
                        <span>${note.downloads || 0} downloads</span>
                        ${note.file ? `<span>${escapeHtml(note.file)}</span>` : ''}
                    </div>
                </div>
                <div class="note-card-actions">
                    <button class="btn-secondary" onclick="openEditModal(${note.id})" style="padding: 5px 10px; font-size: 14px;">Edit</button>
                    <button class="btn-danger" onclick="openDeleteModal(${note.id}, '${escapeHtml(note.title)}')" style="padding: 5px 10px; font-size: 14px;">Delete</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// Simple escape to prevent XSS
function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"]/g, function (m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        if (m === '"') return '&quot;';
        return m;
    });
}

// ==================== Filter Notes (search) ====================
function filterTeacherNotes() {
    const searchInput = document.getElementById('manageSearch');
    displayTeacherNotes(searchInput ? searchInput.value : '');
}

// ==================== Update Stats (uploaded count) ====================
function updateStats() {
    const notes = getNotes();
    const count = notes.length;
    const uploadedSpan = document.getElementById('uploadedCount');
    if (uploadedSpan) uploadedSpan.textContent = count;
    const totalNotesSpan = document.getElementById('totalNotesCount');
    if (totalNotesSpan) totalNotesSpan.textContent = count;
}

// ==================== Edit Modal ====================
let currentEditId = null;

function openEditModal(noteId) {
    const notes = getNotes();
    const note = notes.find(n => n.id === noteId);
    if (!note) return;

    currentEditId = noteId;

    document.getElementById('editTitle').value = note.title || '';
    document.getElementById('editSubject').value = note.subject || 'Mathematics';
    document.getElementById('editDesc').value = note.desc || '';
    document.getElementById('editYoutube').value = note.youtube || ''; // populate YouTube

    document.getElementById('editModal').style.display = 'flex';
}

function closeEditModal(event) {
    if (event && event.target !== document.getElementById('editModal') && event.target.className !== 'modal-close') return;
    document.getElementById('editModal').style.display = 'none';
    currentEditId = null;
}

function saveEdit() {
    if (!currentEditId) return;

    const notes = getNotes();
    const note = notes.find(n => n.id === currentEditId);
    if (!note) return;

    note.title = document.getElementById('editTitle').value.trim();
    note.subject = document.getElementById('editSubject').value;
    note.desc = document.getElementById('editDesc').value.trim();
    note.youtube = document.getElementById('editYoutube').value.trim(); // save YouTube

    saveNotes(notes);
    displayTeacherNotes(document.getElementById('manageSearch').value);
    updateStats();
    closeEditModal();
}

// ==================== Delete Modal ====================
let deleteId = null;

function openDeleteModal(id, title) {
    deleteId = id;
    document.getElementById('deleteNoteName').textContent = title;
    document.getElementById('deleteModal').style.display = 'flex';
}

function closeDeleteModal(event) {
    if (event && event.target !== document.getElementById('deleteModal')) return;
    document.getElementById('deleteModal').style.display = 'none';
    deleteId = null;
}

function confirmDelete() {
    if (!deleteId) return;
    let notes = getNotes();
    notes = notes.filter(n => n.id !== deleteId);
    saveNotes(notes);
    displayTeacherNotes(document.getElementById('manageSearch').value);
    updateStats();
    closeDeleteModal();
}

// ==================== Utility Functions ====================
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = 'login.html'; // adjust as needed
    }
}

function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    navLinks.classList.toggle('show');
}

// ==================== Initial Load ====================
document.addEventListener('DOMContentLoaded', () => {
    // Drag & drop
    const dropZone = document.getElementById('fileDropZone');
    if (dropZone) {
        dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.style.borderColor = 'var(--blue-400)'; dropZone.style.background = 'var(--blue-50)'; });
        dropZone.addEventListener('dragleave', () => { dropZone.style.borderColor = ''; dropZone.style.background = ''; });
        dropZone.addEventListener('drop', e => {
            e.preventDefault(); dropZone.style.borderColor = ''; dropZone.style.background = '';
            const file = e.dataTransfer.files[0];
            if (file) {
                document.getElementById('fileInput').files = e.dataTransfer.files;
                handleFile(document.getElementById('fileInput'));
            }
        });
        dropZone.addEventListener('click', () => document.getElementById('fileInput').click());
    }

    displayTeacherNotes();
    updateStats();
});
