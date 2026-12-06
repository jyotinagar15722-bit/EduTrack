
// EduTrack - Student Management System

let students = [];
let editingId = null;

const form = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");

const fields = {
    id: document.getElementById("studentId"),
    name: document.getElementById("name"),
    roll: document.getElementById("roll"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone"),
    course: document.getElementById("course"),
    status: document.getElementById("status")
};

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formHeading = document.getElementById("formHeading");
const searchInput = document.getElementById("searchInput");
const courseFilter = document.getElementById("courseFilter");
const messageBox = document.getElementById("message");

// View Details Popup Elements
const detailsModal = document.getElementById("detailsModal");
const closeDetails = document.getElementById("closeDetails");
const closeDetailsBtn = document.getElementById("closeDetailsBtn");

// API request helper
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            "Content-Type": "application/json"
        },
        ...options
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(result.message || "Something went wrong");
    }

    return result;
}

// Load students from SQLite database
async function loadStudents() {
    try {
        const result = await apiRequest("/api/students");

        students = Array.isArray(result) ? result : [];

        updateDashboard();
        updateCourseFilter();
        displayStudents();

    } catch (error) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    Unable to load students. Please check the server.
                </td>
            </tr>
        `;
        showMessage(error.message, "error");
    }
}

// Update dashboard numbers
function updateDashboard() {
    const activeCount = students.filter(
        student => student.status === "Active"
    ).length;

    const inactiveCount = students.filter(
        student => student.status === "Inactive"
    ).length;

    document.getElementById("totalStudents").textContent =
        students.length;

    document.getElementById("activeStudents").textContent =
        activeCount;

    document.getElementById("inactiveStudents").textContent =
        inactiveCount;

    document.getElementById("recordCount").textContent =
        `${students.length} Records`;
}

// Update course filter
function updateCourseFilter() {
    const selectedCourse = courseFilter.value;

    const courses = [
        ...new Set(
            students
                .map(student => student.course)
                .filter(course => course && course.trim() !== "")
        )
    ].sort();

    courseFilter.innerHTML = '<option value="">All Courses</option>';

    courses.forEach(course => {
        const option = document.createElement("option");
        option.value = course;
        option.textContent = course;
        courseFilter.appendChild(option);
    });

    if (courses.includes(selectedCourse)) {
        courseFilter.value = selectedCourse;
    }
}

// Display student records
function displayStudents() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedCourse = courseFilter.value;

    const filteredStudents = students.filter(student => {

        const studentName = String(student.name || "").toLowerCase();
        const studentRoll = String(student.roll || "").toLowerCase();
        const studentEmail = String(student.email || "").toLowerCase();

        const matchesSearch =
            searchText === "" ||
            studentName.split(/\s+/).some(word =>
                word.startsWith(searchText)
            ) ||
            studentRoll.startsWith(searchText) ||
            studentEmail.startsWith(searchText);

        const matchesCourse =
            !selectedCourse || student.course === selectedCourse;

        return matchesSearch && matchesCourse;
    });

    if (filteredStudents.length === 0) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No student records found.
                </td>
            </tr>
        `;
        return;
    }

    studentTable.innerHTML = filteredStudents.map(student => {
        const status = student.status === "Inactive"
            ? "Inactive"
            : "Active";

        const statusClass = status.toLowerCase();

        return `
            <tr>
                <td class="roll-number">${escapeHTML(student.roll)}</td>

                <td class="student-name">
                    ${escapeHTML(student.name)}
                </td>

                <td>${escapeHTML(student.email || "-")}</td>

                <td>${escapeHTML(student.phone || "-")}</td>

                <td>${escapeHTML(student.course || "-")}</td>

                <td>
                    <span class="status ${statusClass}">
                        ${status}
                    </span>
                </td>

                <td>
                    <div class="action-buttons">

                        <button class="view-btn"
                            onclick="viewDetails(${Number(student.id)})">
                            View Details
                        </button>

                        <button class="edit-btn"
                            onclick="editStudent(${Number(student.id)})">
                            Edit
                        </button>

                        <button class="delete-btn"
                            onclick="deleteStudent(${Number(student.id)})">
                            Delete
                        </button>

                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

// Protect displayed text from HTML injection
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}

// View student details in professional popup
function viewDetails(id) {
    const student = students.find(
        item => Number(item.id) === Number(id)
    );

    if (!student) {
        showMessage("Student record not found.", "error");
        return;
    }

    document.getElementById("detailsAvatar").textContent =
        (student.name || "S").trim().charAt(0).toUpperCase();

    document.getElementById("detailsName").textContent =
        student.name || "-";

    document.getElementById("detailsRoll").textContent =
        "Roll Number: " + (student.roll || "-");

    document.getElementById("detailsEmail").textContent =
        student.email || "-";

    document.getElementById("detailsPhone").textContent =
        student.phone || "-";

    document.getElementById("detailsCourse").textContent =
        student.course || "-";

    const statusElement = document.getElementById("detailsStatus");
    const status = student.status || "Active";

    statusElement.textContent = status;
    statusElement.style.color =
        status === "Inactive" ? "#dc2626" : "#16a34a";

    detailsModal.classList.remove("hidden");
}

// Close student details popup
function closeDetailsPopup() {
    detailsModal.classList.add("hidden");
}

closeDetails.addEventListener("click", closeDetailsPopup);
closeDetailsBtn.addEventListener("click", closeDetailsPopup);

// Close popup by clicking outside
detailsModal.addEventListener("click", function(event) {
    if (event.target === detailsModal) {
        closeDetailsPopup();
    }
});

// Close popup with Escape key
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" &&
        !detailsModal.classList.contains("hidden")) {
        closeDetailsPopup();
    }
});

// Add or update student
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const studentData = {
        name: fields.name.value.trim(),
        roll: fields.roll.value.trim(),
        email: fields.email.value.trim(),
        phone: fields.phone.value.trim(),
        course: fields.course.value,
        status: fields.status.value
    };

    if (!studentData.name || !studentData.roll) {
        showMessage("Please enter student name and roll number.", "error");
        return;
    }

    try {
        submitBtn.disabled = true;

        if (editingId !== null) {
            await apiRequest(`/api/students/${editingId}`, {
                method: "PUT",
                body: JSON.stringify(studentData)
            });

            showMessage("Student updated successfully!", "success");

        } else {
            await apiRequest("/api/students", {
                method: "POST",
                body: JSON.stringify(studentData)
            });

            showMessage("Student added successfully!", "success");
        }

        resetForm();
        await loadStudents();

    } catch (error) {
        showMessage(error.message, "error");

    } finally {
        submitBtn.disabled = false;
    }
});

// Edit student
function editStudent(id) {
    const student = students.find(
        item => Number(item.id) === Number(id)
    );

    if (!student) {
        showMessage("Student record not found.", "error");
        return;
    }

    editingId = Number(student.id);

    fields.id.value = student.id;
    fields.name.value = student.name || "";
    fields.roll.value = student.roll || "";
    fields.email.value = student.email || "";
    fields.phone.value = student.phone || "";
    fields.course.value = student.course || "";
    fields.status.value = student.status || "Active";

    formHeading.textContent = "Update Student Details";
    submitBtn.textContent = "Save Changes";
    cancelEditBtn.classList.remove("hidden");

    document.getElementById("add-student").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete student
async function deleteStudent(id) {
    const student = students.find(
        item => Number(item.id) === Number(id)
    );

    if (!student) return;

    const confirmed = confirm(
        `Are you sure you want to delete ${student.name}?`
    );

    if (!confirmed) return;

    try {
        await apiRequest(`/api/students/${id}`, {
            method: "DELETE"
        });

        if (editingId === Number(id)) {
            resetForm();
        }

        await loadStudents();
        showMessage("Student deleted successfully!", "success");

    } catch (error) {
        showMessage(error.message, "error");
    }
}

// Reset form
function resetForm() {
    form.reset();

    editingId = null;
    fields.id.value = "";
    fields.status.value = "Active";

    formHeading.textContent = "Add New Student";
    submitBtn.textContent = "+ Add Student";
    cancelEditBtn.classList.add("hidden");
}

// Cancel edit
cancelEditBtn.addEventListener("click", resetForm);

// Search students
searchInput.addEventListener("input", displayStudents);

// Filter by course
courseFilter.addEventListener("change", displayStudents);

// Show messages
function showMessage(message, type) {
    messageBox.textContent = message;
    messageBox.className = `message ${type}`;

    window.clearTimeout(showMessage.timer);

    showMessage.timer = window.setTimeout(() => {
        messageBox.classList.add("hidden");
    }, 4000);
}

// Start application
loadStudents();
