/**
 * Akira Student Registration Portal Logic
 * Primary Student: adhitya (241110210705) - ASAC
 */

const STORAGE_KEY = 'akira_student_records_v1';

const DEFAULT_STUDENT = {
  registerNo: '241110210705',
  fullName: 'adhitya',
  email: 'adhitya@asac.edu',
  courseName: 'Computer Science & Applied Computing',
  schoolName: 'ASAC',
  registrationDate: new Date().toISOString()
};

let students = [];
let currentSearchTerm = '';

// DOM Elements
const studentForm = document.getElementById('studentForm');
const fullNameInput = document.getElementById('fullName');
const emailInput = document.getElementById('email');
const registerNoInput = document.getElementById('registerNo');
const courseNameSelect = document.getElementById('courseName');
const schoolNameInput = document.getElementById('schoolName');
const resetFormBtn = document.getElementById('resetFormBtn');

// Metrics
const metricTotal = document.getElementById('metricTotal');
const metricSchools = document.getElementById('metricSchools');
const metricLatest = document.getElementById('metricLatest');

// Table & Search
const studentTableBody = document.getElementById('studentTableBody');
const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');
const recordCountText = document.getElementById('recordCountText');
const loadDefaultBtn = document.getElementById('loadDefaultBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const quickExportBtn = document.getElementById('quickExportBtn');
const printBtn = document.getElementById('printBtn');

// Hero Card
const viewFeaturedIdBtn = document.getElementById('viewFeaturedIdBtn');

// Modal
const idCardModal = document.getElementById('idCardModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const closeModalSecondaryBtn = document.getElementById('closeModalSecondaryBtn');
const printCardBtn = document.getElementById('printCardBtn');

// Toast
const toastContainer = document.getElementById('toastContainer');

document.addEventListener('DOMContentLoaded', () => {
  loadStoredStudents();
  initEventListeners();
  renderTable();
  updateMetrics();
});

function loadStoredStudents() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      students = JSON.parse(saved);
      if (!Array.isArray(students) || students.length === 0) {
        students = [{ ...DEFAULT_STUDENT }];
        saveStudents();
      }
    } catch (e) {
      students = [{ ...DEFAULT_STUDENT }];
      saveStudents();
    }
  } else {
    students = [{ ...DEFAULT_STUDENT }];
    saveStudents();
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function initEventListeners() {
  // Auto uppercase reg no
  registerNoInput.addEventListener('input', (e) => {
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  });

  // Submit Form
  studentForm.addEventListener('submit', handleFormSubmit);

  // Reset Form
  resetFormBtn.addEventListener('click', () => {
    studentForm.reset();
    schoolNameInput.value = 'ASAC';
    clearValidationErrors();
    fullNameInput.focus();
  });

  // Search
  searchInput.addEventListener('input', (e) => {
    currentSearchTerm = e.target.value.trim().toLowerCase();
    renderTable();
  });

  // Default restore
  loadDefaultBtn.addEventListener('click', () => {
    students = [{ ...DEFAULT_STUDENT }];
    saveStudents();
    renderTable();
    updateMetrics();
    showToast('Restored default student records!', 'success');
  });

  // Reset all
  clearAllBtn.addEventListener('click', () => {
    if (confirm('Reset student records to default profile?')) {
      students = [{ ...DEFAULT_STUDENT }];
      saveStudents();
      renderTable();
      updateMetrics();
      showToast('Reset to primary profile.', 'warning');
    }
  });

  // Quick export
  quickExportBtn.addEventListener('click', exportToCSV);

  // Print
  printBtn.addEventListener('click', () => {
    window.print();
  });

  // Featured Hero ID Card Button
  viewFeaturedIdBtn.addEventListener('click', () => {
    viewIdCard('241110210705');
  });

  // Modal actions
  closeModalBtn.addEventListener('click', closeIdModal);
  closeModalSecondaryBtn.addEventListener('click', closeIdModal);
  idCardModal.addEventListener('click', (e) => {
    if (e.target === idCardModal) closeIdModal();
  });

  printCardBtn.addEventListener('click', () => {
    document.body.classList.add('printing-id-card');
    window.print();
    document.body.classList.remove('printing-id-card');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeIdModal();
  });
}

function handleFormSubmit(e) {
  e.preventDefault();
  clearValidationErrors();

  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const registerNo = registerNoInput.value.trim().toUpperCase();
  const courseName = courseNameSelect.value;
  const schoolName = schoolNameInput.value.trim() || 'ASAC';

  let hasError = false;

  if (!fullName || fullName.length < 2) {
    setFieldError('nameError', fullNameInput, 'Enter a valid student name (min 2 characters).');
    hasError = true;
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError('emailError', emailInput, 'Enter a valid email address.');
    hasError = true;
  }

  if (!registerNo || registerNo.length < 3) {
    setFieldError('registerNoError', registerNoInput, 'Enter a valid registration number.');
    hasError = true;
  } else if (students.some(s => s.registerNo.toUpperCase() === registerNo)) {
    setFieldError('registerNoError', registerNoInput, `Register No "${registerNo}" already exists!`);
    hasError = true;
  }

  if (!courseName) {
    setFieldError('courseError', courseNameSelect, 'Please select a course.');
    hasError = true;
  }

  if (!schoolName) {
    setFieldError('schoolError', schoolNameInput, 'Please specify the school/department.');
    hasError = true;
  }

  if (hasError) return;

  const newStudent = {
    registerNo,
    fullName,
    email,
    courseName,
    schoolName,
    registrationDate: new Date().toISOString()
  };

  students.push(newStudent);
  saveStudents();

  studentForm.reset();
  schoolNameInput.value = 'ASAC';

  renderTable();
  updateMetrics();
  showToast(`Enrolled ${fullName} (${registerNo}) successfully!`, 'success');
}

function setFieldError(id, inputEl, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
  if (inputEl) inputEl.classList.add('is-invalid');
}

function clearValidationErrors() {
  document.querySelectorAll('.error-text').forEach(el => el.textContent = '');
  document.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
}

function renderTable() {
  studentTableBody.innerHTML = '';

  const filtered = students.filter(student => {
    if (currentSearchTerm) {
      const target = `${student.fullName} ${student.registerNo} ${student.email} ${student.courseName} ${student.schoolName}`.toLowerCase();
      if (!target.includes(currentSearchTerm)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    emptyState.classList.remove('d-none');
    document.getElementById('studentsTable').classList.add('d-none');
    recordCountText.textContent = `Showing 0 of ${students.length} students`;
    return;
  }

  emptyState.classList.add('d-none');
  document.getElementById('studentsTable').classList.remove('d-none');
  recordCountText.textContent = `Showing ${filtered.length} of ${students.length} student records`;

  filtered.forEach(student => {
    const tr = document.createElement('tr');
    const initial = student.fullName.trim().charAt(0).toUpperCase() || 'A';

    tr.innerHTML = `
      <td>
        <span class="student-avatar">${escapeHtml(initial)}</span>
      </td>
      <td>
        <span class="reg-badge">${escapeHtml(student.registerNo)}</span>
      </td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(student.fullName)}</div>
      </td>
      <td>
        <a href="mailto:${escapeHtml(student.email)}" style="color: var(--primary); text-decoration: none;">
          ${escapeHtml(student.email)}
        </a>
      </td>
      <td>${escapeHtml(student.courseName)}</td>
      <td>
        <span class="school-tag">${escapeHtml(student.schoolName || 'ASAC')}</span>
      </td>
      <td>
        <div class="action-buttons">
          <button class="action-btn id-btn" title="View ID Card" onclick="viewIdCard('${escapeHtml(student.registerNo)}')">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="16" rx="2"></rect>
              <line x1="7" y1="8" x2="17" y2="8"></line>
              <line x1="7" y1="12" x2="13" y2="12"></line>
            </svg>
          </button>
          <button class="action-btn delete-btn" title="Remove Record" onclick="deleteStudent('${escapeHtml(student.registerNo)}')">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </td>
    `;
    studentTableBody.appendChild(tr);
  });
}

function updateMetrics() {
  metricTotal.textContent = students.length;

  const schools = Array.from(new Set(students.map(s => s.schoolName).filter(Boolean)));
  metricSchools.textContent = schools.join(', ') || 'ASAC';

  const primary = students.find(s => s.registerNo === '241110210705') || students[0];
  if (primary) {
    metricLatest.textContent = `${primary.fullName} (${primary.registerNo})`;
  } else {
    metricLatest.textContent = 'None';
  }
}

window.deleteStudent = function(regNo) {
  if (students.length === 1 && regNo === '241110210705') {
    showToast('Primary student record should remain in directory.', 'warning');
    return;
  }

  const target = students.find(s => s.registerNo === regNo);
  if (!target) return;

  if (confirm(`Remove student "${target.fullName}" (${target.registerNo})?`)) {
    students = students.filter(s => s.registerNo !== regNo);
    saveStudents();
    renderTable();
    updateMetrics();
    showToast(`Removed student ${target.fullName}.`, 'warning');
  }
};

window.viewIdCard = function(regNo) {
  const student = students.find(s => s.registerNo === regNo) || DEFAULT_STUDENT;

  document.getElementById('modalAvatar').textContent = student.fullName.trim().charAt(0).toUpperCase() || 'A';
  document.getElementById('modalStudentName').textContent = student.fullName;
  document.getElementById('modalRegNo').textContent = student.registerNo;
  document.getElementById('modalCourse').textContent = student.courseName;
  document.getElementById('modalSchool').textContent = student.schoolName || 'ASAC';
  document.getElementById('modalSchoolHeader').textContent = `${student.schoolName || 'ASAC'} ACADEMY`;
  document.getElementById('modalEmail').textContent = student.email;

  idCardModal.classList.remove('d-none');
};

function closeIdModal() {
  idCardModal.classList.add('d-none');
}

function exportToCSV() {
  if (students.length === 0) {
    showToast('No records to export!', 'warning');
    return;
  }

  const headers = ['Register No', 'Student Name', 'Email ID', 'Course Name', 'School', 'Registration Date'];
  const rows = students.map(s => [
    `"${(s.registerNo || '').replace(/"/g, '""')}"`,
    `"${(s.fullName || '').replace(/"/g, '""')}"`,
    `"${(s.email || '').replace(/"/g, '""')}"`,
    `"${(s.courseName || '').replace(/"/g, '""')}"`,
    `"${(s.schoolName || '').replace(/"/g, '""')}"`,
    `"${(s.registrationDate ? new Date(s.registrationDate).toLocaleDateString() : '')}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `student_records_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast(`Exported ${students.length} student records!`, 'success');
}

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3500);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
