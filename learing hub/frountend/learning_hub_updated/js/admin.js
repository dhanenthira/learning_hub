// ===================================
// ADMIN DASHBOARD LOGIC — connected to Spring Boot API
// ===================================

const API_BASE = 'http://localhost:8080/api';

let teachers = [];
let students = [];
let editingUser = null;
let deletingUser = null;
let teacherSearchQ = '';
let studentSearchQ = '';

// ---- Fetch Data from API ----
async function fetchMembers() {
    try {
        const [teacherRes, studentRes] = await Promise.all([
            fetch(`${API_BASE}/members?role=teacher`),
            fetch(`${API_BASE}/members?role=student`)
        ]);
        teachers = await teacherRes.json();
        students = await studentRes.json();
        renderTeachers();
        renderStudents();
        updateStatsUI();
    } catch (err) {
        console.error('Error fetching members:', err);
        alert('Unable to connect to the server. Make sure the backend is running on port 8080.');
    }
}

// ---- Render ----
function renderTeachers() {
    const tbody = document.getElementById('teacherTableBody');
    const filtered = teachers.filter(t =>
        !teacherSearchQ ||
        t.name.toLowerCase().includes(teacherSearchQ) ||
        (t.dept && t.dept.toLowerCase().includes(teacherSearchQ)) ||
        t.email.toLowerCase().includes(teacherSearchQ)
    );

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--gray-400);">No teachers found.</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(t => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:0.6rem;">
          <img src="https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(t.name)}&backgroundColor=7C3AED&textColor=ffffff"
               alt="${t.name}" style="width:32px;height:32px;border-radius:50%;"/>
          <strong>${t.name}</strong>
        </div>
      </td>
      <td>${t.dept || '-'}</td>
      <td>${t.email}</td>
      <td><code style="background:var(--gray-100);padding:0.15rem 0.4rem;border-radius:4px;font-size:0.8rem;">${t.username}</code></td>
      <td><span class="status-badge ${t.status === 'Active' ? 'status-active' : 'status-inactive'}">${t.status}</span></td>
      <td>
        <div class="table-actions">
          <button class="tb-edit" onclick="openEditUser(${t.id},'teacher')">Edit</button>
          <button class="tb-del"  onclick="openDeleteUser(${t.id},'teacher')">Remove</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function renderStudents() {
    const tbody = document.getElementById('studentTableBody');
    const filtered = students.filter(s =>
        !studentSearchQ ||
        s.name.toLowerCase().includes(studentSearchQ) ||
        (s.course && s.course.toLowerCase().includes(studentSearchQ)) ||
        s.email.toLowerCase().includes(studentSearchQ)
    );

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--gray-400);">No students found.</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(s => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:0.6rem;">
          <img src="https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(s.name)}&backgroundColor=3B82F6&textColor=ffffff"
               alt="${s.name}" style="width:32px;height:32px;border-radius:50%;"/>
          <strong>${s.name}</strong>
        </div>
      </td>
      <td>${s.course || '-'}</td>
      <td>${s.email}</td>
      <td><code style="background:var(--gray-100);padding:0.15rem 0.4rem;border-radius:4px;font-size:0.8rem;">${s.username}</code></td>
      <td><span class="status-badge ${s.status === 'Active' ? 'status-active' : 'status-inactive'}">${s.status}</span></td>
      <td>
        <div class="table-actions">
          <button class="tb-edit" onclick="openEditUser(${s.id},'student')"> Edit</button>
          <button class="tb-del"  onclick="openDeleteUser(${s.id},'student')">Remove</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function updateStatsUI() {
    document.getElementById('statsTeachers').textContent = teachers.length;
    document.getElementById('statsStudents').textContent = students.length;
    document.getElementById('adminTeacherCount').textContent = teachers.length;
    document.getElementById('adminStudentCount').textContent = students.length;
}

// ---- Filters ----
function filterTeachers() {
    teacherSearchQ = document.getElementById('teacherSearch').value.trim().toLowerCase();
    renderTeachers();
}
function filterStudents() {
    studentSearchQ = document.getElementById('studentSearch').value.trim().toLowerCase();
    renderStudents();
}

// ---- Add Member ----
function toggleDeptField() {
    const role = document.getElementById('memberRole').value;
    document.getElementById('deptField').style.display = role === 'teacher' ? 'block' : 'none';
    document.getElementById('courseField').style.display = role === 'student' ? 'block' : 'none';
}

async function addMember() {
    const name = document.getElementById('memberName').value.trim();
    const role = document.getElementById('memberRole').value;
    const username = document.getElementById('memberUsername').value.trim();
    const email = document.getElementById('memberEmail').value.trim();
    const password = document.getElementById('memberPassword').value;

    if (!name || !role || !username || !email || !password) {
        alert('Please fill all required fields.');
        return;
    }

    const newUser = {
        name,
        role,
        username,
        email,
        password,
        status: 'Active',
        dept: role === 'teacher' ? document.getElementById('memberDept').value : null,
        course: role === 'student' ? (document.getElementById('memberCourse').value.trim() || 'Undeclared') : null
    };

    try {
        const response = await fetch(`${API_BASE}/members`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUser)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Failed to add member.');
            return;
        }

        const successEl = document.getElementById('addSuccess');
        successEl.textContent = `${role === 'teacher' ? 'Teacher' : 'Student'} "${name}" added successfully!`;
        successEl.style.display = 'block';
        setTimeout(() => { successEl.style.display = 'none'; }, 4000);

        // Refresh data from server
        await fetchMembers();
        resetMemberForm();

    } catch (err) {
        console.error('Error adding member:', err);
        alert('Unable to connect to the server. Make sure the backend is running.');
    }
}

function resetMemberForm() {
    document.getElementById('memberName').value = '';
    document.getElementById('memberRole').value = '';
    document.getElementById('memberUsername').value = '';
    document.getElementById('memberEmail').value = '';
    document.getElementById('memberPassword').value = '';
    document.getElementById('memberCourse').value = '';
    document.getElementById('deptField').style.display = 'none';
    document.getElementById('courseField').style.display = 'none';
}

// ---- Edit User ----
function openEditUser(id, type) {
    const list = type === 'teacher' ? teachers : students;
    const user = list.find(u => u.id === id);
    if (!user) return;

    editingUser = { id, type };
    document.getElementById('editUserId').value = id;
    document.getElementById('editUserType').value = type;
    document.getElementById('editUserName').value = user.name;
    document.getElementById('editUserEmail').value = user.email;
    document.getElementById('editUserDept').value = type === 'teacher' ? (user.dept || '') : (user.course || '');
    document.getElementById('editUserStatus').value = user.status;
    document.getElementById('editDeptGroup').querySelector('label').textContent = type === 'teacher' ? 'Department' : 'Course';
    document.getElementById('editUserModal').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeEditUserModal(e) {
    if (e && e.target !== document.getElementById('editUserModal')) return;
    document.getElementById('editUserModal').style.display = 'none';
    document.body.style.overflow = '';
}

async function saveUserEdit() {
    if (!editingUser) return;
    const { id, type } = editingUser;

    const updatedData = {
        name: document.getElementById('editUserName').value.trim(),
        email: document.getElementById('editUserEmail').value.trim(),
        status: document.getElementById('editUserStatus').value
    };

    const deptVal = document.getElementById('editUserDept').value.trim();
    if (type === 'teacher') {
        updatedData.dept = deptVal;
    } else {
        updatedData.course = deptVal;
    }

    try {
        const response = await fetch(`${API_BASE}/members/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });

        if (!response.ok) {
            const data = await response.json();
            alert(data.error || 'Failed to update member.');
            return;
        }

        await fetchMembers();
        document.getElementById('editUserModal').style.display = 'none';
        document.body.style.overflow = '';

    } catch (err) {
        console.error('Error updating member:', err);
        alert('Unable to connect to the server.');
    }
}

// ---- Delete User ----
function openDeleteUser(id, type) {
    const list = type === 'teacher' ? teachers : students;
    const user = list.find(u => u.id === id);
    if (!user) return;
    deletingUser = { id, type };
    document.getElementById('deleteUserName').textContent = user.name;
    document.getElementById('deleteUserModal').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeDeleteUserModal(e) {
    if (e && e.target !== document.getElementById('deleteUserModal')) return;
    document.getElementById('deleteUserModal').style.display = 'none';
    document.body.style.overflow = '';
}

async function confirmDeleteUser() {
    if (!deletingUser) return;
    const { id } = deletingUser;

    try {
        const response = await fetch(`${API_BASE}/members/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            alert('Failed to delete member.');
            return;
        }

        await fetchMembers();
        document.getElementById('deleteUserModal').style.display = 'none';
        document.body.style.overflow = '';

    } catch (err) {
        console.error('Error deleting member:', err);
        alert('Unable to connect to the server.');
    }
}

function logout() { sessionStorage.clear(); window.location.href = 'login.html'; }
function toggleMenu() { document.querySelector('.sidebar').classList.toggle('open'); }

// Init — load data from MySQL via API
fetchMembers();
