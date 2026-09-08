/**
 * Student Registration - Academic Portal
 * Interactive UI matching the requested design
 */

const STORAGE_KEY = 'portal_current_student';

// Default initial student record
const DEFAULT_STUDENT = {
  name: 'Adhithya KN',
  regNo: '241110210705',
  email: 'kadhithyabtech24@ced.alliance.edu.in',
  course: 'Computer Science and Engineering'
};

// DOM Elements
const successView = document.getElementById('successView');
const registerForm = document.getElementById('registerForm');
const registerAnotherBtn = document.getElementById('registerAnotherBtn');
const cancelFormBtn = document.getElementById('cancelFormBtn');

// Display Elements
const dispName = document.getElementById('dispName');
const dispRegNo = document.getElementById('dispRegNo');
const dispEmail = document.getElementById('dispEmail');
const dispCourse = document.getElementById('dispCourse');

// Form Inputs
const inputName = document.getElementById('inputName');
const inputRegNo = document.getElementById('inputRegNo');
const inputEmail = document.getElementById('inputEmail');
const inputCourse = document.getElementById('inputCourse');

// Error Elements
const errName = document.getElementById('errName');
const errRegNo = document.getElementById('errRegNo');
const errEmail = document.getElementById('errEmail');
const errCourse = document.getElementById('errCourse');

document.addEventListener('DOMContentLoaded', () => {
  loadAndDisplayStudent();
  initListeners();
});

function loadAndDisplayStudent() {
  const saved = localStorage.getItem(STORAGE_KEY);
  let student = DEFAULT_STUDENT;

  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.name === 'Rohan H' || !parsed.name) {
        student = DEFAULT_STUDENT;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STUDENT));
      } else {
        student = parsed;
      }
    } catch (e) {
      student = DEFAULT_STUDENT;
    }
  }

  dispName.textContent = student.name;
  dispRegNo.textContent = student.regNo;
  dispEmail.textContent = student.email;
  dispCourse.textContent = student.course;

  showSuccessView();
}

function initListeners() {
  // Switch to Form View
  registerAnotherBtn.addEventListener('click', () => {
    clearErrors();
    inputName.value = '';
    inputRegNo.value = '';
    inputEmail.value = '';
    inputCourse.value = '';
    showFormView();
    inputName.focus();
  });

  // Cancel Form View
  cancelFormBtn.addEventListener('click', () => {
    clearErrors();
    showSuccessView();
  });

  // Form Submission
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const name = inputName.value.trim();
    const regNo = inputRegNo.value.trim();
    const email = inputEmail.value.trim();
    const course = inputCourse.value.trim();

    let hasError = false;

    if (!name) {
      errName.textContent = 'Please enter student name.';
      hasError = true;
    }

    if (!regNo) {
      errRegNo.textContent = 'Please enter register number.';
      hasError = true;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errEmail.textContent = 'Please enter a valid email address.';
      hasError = true;
    }

    if (!course) {
      errCourse.textContent = 'Please enter course name.';
      hasError = true;
    }

    if (hasError) return;

    const newRecord = { name, regNo, email, course };

    // Save and update display
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecord));
    dispName.textContent = name;
    dispRegNo.textContent = regNo;
    dispEmail.textContent = email;
    dispCourse.textContent = course;

    showSuccessView();
  });
}

function showFormView() {
  successView.classList.add('d-none');
  registerForm.classList.remove('d-none');
}

function showSuccessView() {
  registerForm.classList.add('d-none');
  successView.classList.remove('d-none');
}

function clearErrors() {
  errName.textContent = '';
  errRegNo.textContent = '';
  errEmail.textContent = '';
  errCourse.textContent = '';
}
