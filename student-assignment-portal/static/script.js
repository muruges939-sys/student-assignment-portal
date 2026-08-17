/* ==========================================================================
   Student Assignment Portal - Client Side JavaScript
   ========================================================================== */

// Role Switcher for Login
function toggleRole(role) {
    const studentLabel = document.getElementById('roleStudent');
    const facultyLabel = document.getElementById('roleFaculty');
    
    if (studentLabel && facultyLabel) {
        if (role === 'student') {
            studentLabel.classList.add('active');
            facultyLabel.classList.remove('active');
        } else {
            facultyLabel.classList.add('active');
            studentLabel.classList.remove('active');
        }
    }
}

// Quick Demo Credential Autofill
function fillDemo(email, password, role) {
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    if (emailInput) emailInput.value = email;
    if (passwordInput) passwordInput.value = password;

    const radio = document.querySelector(`input[name="role"][value="${role}"]`);
    if (radio) {
        radio.checked = true;
        toggleRole(role);
    }
}

// File Selection Preview in Submit Assignment Form
function handleFileSelect(input) {
    const filePreview = document.getElementById('filePreview');
    const previewName = document.getElementById('previewFileName');
    const previewSize = document.getElementById('previewFileSize');

    if (input.files && input.files[0]) {
        const file = input.files[0];
        if (previewName) previewName.textContent = '📄 ' + file.name;
        if (previewSize) {
            const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
            previewSize.textContent = `(${sizeInMB} MB)`;
        }
        if (filePreview) filePreview.style.display = 'block';
    }
}

// Search and Filter Submissions in Faculty Dashboard
function filterSubmissionsTable() {
    const searchInput = document.getElementById('facultySearchInput');
    const filterSelect = document.getElementById('assignmentFilter');
    const table = document.getElementById('submissionsTable');

    if (!table) return;

    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const selectedAssignment = filterSelect ? filterSelect.value.toLowerCase().trim() : '';

    const rows = table.getElementsByTagName('tbody')[0].getElementsByTagName('tr');

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (row.classList.contains('no-data-row')) continue;

        const rollNoCell = row.cells[0]?.textContent?.toLowerCase() || '';
        const nameCell = row.cells[1]?.textContent?.toLowerCase() || '';
        const assignmentCell = row.cells[3]?.textContent?.toLowerCase() || '';

        const matchesSearch = !searchTerm || rollNoCell.includes(searchTerm) || nameCell.includes(searchTerm);
        const matchesAssignment = !selectedAssignment || assignmentCell.includes(selectedAssignment);

        if (matchesSearch && matchesAssignment) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    }
}

// Drag and drop visual cues
document.addEventListener('DOMContentLoaded', () => {
    const dropzone = document.getElementById('dropzone');
    if (dropzone) {
        ['dragenter', 'dragover'].forEach(eventName => {
            dropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropzone.classList.add('dragover');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropzone.classList.remove('dragover');
            }, false);
        });
    }
});
