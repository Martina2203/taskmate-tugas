
import { supabase } from "./supabase.js";

/* =====================================
   1. ELEMEN HTML
===================================== */

const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const course = document.getElementById("course");
const deadline = document.getElementById("deadline");
const description = document.getElementById("description");

const taskList = document.getElementById("taskList");
const searchTask = document.getElementById("searchTask");
const filterStatus = document.getElementById("filterStatus");

const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");

let tasks = [];
let editId = null;
let currentUser = null;


/* =====================================
   2. MENAMPILKAN TANGGAL
===================================== */

function showDate() {
    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}


/* =====================================
   3. MEMERIKSA LOGIN PENGGUNA
===================================== */

async function checkUser() {

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        currentUser = null;

        document.getElementById("authSection").hidden = false;
        document.getElementById("appContent").hidden = true;

        return;
    }

    currentUser = data.user;

    document.getElementById("authSection").hidden = true;
    document.getElementById("appContent").hidden = false;

    await loadTasks();
}


/* =====================================
   4. MENGAMBIL DATA DARI SUPABASE
===================================== */

async function loadTasks() {

    if (!currentUser) return;

    const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("deadline", { ascending: true });

    if (error) {
        alert("Gagal mengambil tugas: " + error.message);
        return;
    }

    tasks = data || [];

    renderTasks();
}


/* =====================================
   5. DASHBOARD STATISTIK
===================================== */

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.status === "done"
    ).length;

    const pending = total - completed;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = tasks.filter(task => {

        if (task.status === "done") return false;

        const dueDate = new Date(task.deadline + "T00:00:00");

        const difference = Math.round(
            (dueDate - today) / 86400000
        );

        return difference >= 0 && difference <= 3;

    }).length;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("upcomingTasks").textContent = upcoming;

    document.getElementById("progressText").textContent =
        progress + "%";

    document.getElementById("progressBar").style.width =
        progress + "%";

    document.getElementById("taskCount").textContent =
        total + " Tugas";

    document.getElementById("progressDescription").textContent =
        total === 0
            ? "Belum ada tugas yang diselesaikan."
            : completed + " dari " + total +
              " tugas telah diselesaikan.";
}


/* =====================================
   6. FORMAT TANGGAL
===================================== */

function formatDate(date) {

    return new Date(date + "T00:00:00").toLocaleDateString(
        "id-ID",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}


/* =====================================
   7. MENAMPILKAN DAFTAR TUGAS
===================================== */

function displayTasks() {

    const keyword = searchTask.value.toLowerCase().trim();
    const filter = filterStatus.value;

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.name.toLowerCase().includes(keyword) ||
            task.course.toLowerCase().includes(keyword);

        const matchesStatus =
            filter === "all" || task.status === filter;

        return matchesSearch && matchesStatus;
    });

    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <strong>Belum ada tugas ditemukan 📚</strong>
                <p>Tambahkan tugas baru atau ubah pencarianmu.</p>
            </div>
        `;

        return;
    }

    filteredTasks.forEach(task => {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dueDate = new Date(
            task.deadline + "T00:00:00"
        );

        let statusClass = "pending";
        let statusText = "Belum Selesai";

        if (task.status === "done") {

            statusClass = "done";
            statusText = "Selesai";

        } else if (dueDate < today) {

            statusClass = "overdue";
            statusText = "Terlambat";
        }

        const item = document.createElement("div");
        item.className = "task-item";

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.name;

        const courseText = document.createElement("p");
        courseText.textContent = "📚 " + task.course;

        const dateText = document.createElement("p");
        dateText.textContent =
            "📅 Deadline: " + formatDate(task.deadline);

        const detailText = document.createElement("p");
        detailText.textContent = task.description
            ? "Keterangan: " + task.description
            : "";

        const status = document.createElement("span");
        status.className = "status " + statusClass;
        status.textContent = statusText;

        info.append(
            title,
            courseText,
            dateText,
            detailText,
            status
        );

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const doneBtn = document.createElement("button");
        doneBtn.className = "done-btn";

        doneBtn.textContent = task.status === "done"
            ? "↶ Batal Selesai"
            : "✓ Selesai";

        doneBtn.addEventListener("click", () => {
            toggleStatus(task.id);
        });

        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "✎ Edit";

        editBtn.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "✕ Hapus";

        deleteBtn.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.append(doneBtn, editBtn, deleteBtn);

        item.append(info, actions);

        taskList.appendChild(item);
    });
}


/* =====================================
   8. TAMBAH DAN EDIT TUGAS
===================================== */

taskForm.addEventListener("submit", async function(e) {

    e.preventDefault();

    if (!currentUser) {
        alert("Silakan login terlebih dahulu!");
        return;
    }

    const name = taskName.value.trim();
    const courseName = course.value.trim();
    const dueDate = deadline.value;
    const detail = description.value.trim();

    if (!name || !courseName || !dueDate) {
        alert("Mohon lengkapi data tugas!");
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedDate = new Date(
        dueDate + "T00:00:00"
    );

    if (selectedDate < today) {
        alert("Deadline tidak boleh menggunakan tanggal yang sudah lewat!");
        return;
    }

    const taskData = {
        name: name,
        course: courseName,
        deadline: dueDate,
        description: detail
    };

    let result;

    if (editId !== null) {

        result = await supabase
            .from("tasks")
            .update(taskData)
            .eq("id", editId)
            .eq("user_id", currentUser.id);

    } else {

        result = await supabase
            .from("tasks")
            .insert([{
                ...taskData,
                user_id: currentUser.id,
                status: "pending"
            }]);
    }

    if (result.error) {
        alert("Gagal menyimpan tugas: " + result.error.message);
        return;
    }

    alert(editId !== null
        ? "Tugas berhasil diperbarui!"
        : "Tugas berhasil ditambahkan!"
    );

    resetForm();

    await loadTasks();
});


/* =====================================
   9. EDIT TUGAS
===================================== */

function editTask(id) {

    const task = tasks.find(
        item => item.id === id
    );

    if (!task) return;

    editId = id;

    taskName.value = task.name;
    course.value = task.course;
    deadline.value = task.deadline;
    description.value = task.description || "";

    document.getElementById("formTitle").textContent =
        "Edit Tugas";

    submitBtn.textContent = "Simpan Perubahan";

    cancelEdit.hidden = false;

    document.getElementById("formSection").scrollIntoView({
        behavior: "smooth"
    });
}


/* =====================================
   10. RESET FORM
===================================== */

function resetForm() {

    taskForm.reset();

    editId = null;

    document.getElementById("formTitle").textContent =
        "Tambah Tugas Baru";

    submitBtn.textContent = "＋ Simpan Tugas";

    cancelEdit.hidden = true;
}

cancelEdit.addEventListener("click", resetForm);


/* =====================================
   11. MENGUBAH STATUS TUGAS
===================================== */

async function toggleStatus(id) {

    if (!currentUser) return;

    const task = tasks.find(
        item => item.id === id
    );

    if (!task) return;

    const newStatus = task.status === "done"
        ? "pending"
        : "done";

    const { error } = await supabase
        .from("tasks")
        .update({
            status: newStatus
        })
        .eq("id", id)
        .eq("user_id", currentUser.id);

    if (error) {
        alert("Gagal mengubah status: " + error.message);
        return;
    }

    await loadTasks();
}


/* =====================================
   12. MENGHAPUS TUGAS
===================================== */

async function deleteTask(id) {

    if (!currentUser) return;

    const confirmation = confirm(
        "Apakah kamu yakin ingin menghapus tugas ini?"
    );

    if (!confirmation) return;

    const { error } = await supabase
        .from("tasks")
        .delete()
        .eq("id", id)
        .eq("user_id", currentUser.id);

    if (error) {
        alert("Gagal menghapus tugas: " + error.message);
        return;
    }

    if (editId === id) {
        resetForm();
    }

    alert("Tugas berhasil dihapus!");

    await loadTasks();
}


/* =====================================
   13. PENCARIAN DAN FILTER
===================================== */

searchTask.addEventListener("input", displayTasks);

filterStatus.addEventListener("change", displayTasks);


/* =====================================
   14. RENDER TUGAS
===================================== */

function renderTasks() {

    updateDashboard();

    displayTasks();
}


/* =====================================
   15. NAVIGASI
===================================== */

document.querySelectorAll(".nav-item").forEach(item => {

    item.addEventListener("click", function() {

        document.querySelectorAll(".nav-item").forEach(nav => {
            nav.classList.remove("active");
        });

        this.classList.add("active");

        const target = this.dataset.target;

        if (target === "top") {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }

        if (target === "progress") {

            document.querySelector(".progress-panel").scrollIntoView({
                behavior: "smooth"
            });
        }
    });
});


/* =====================================
   16. PROFIL
===================================== */

window.showProfile = function() {

    if (currentUser) {

        alert(
            "Selamat datang di TaskMate!\n\n" +
            "Email: " + currentUser.email
        );
    }
};


/* =====================================
   17. LOGOUT
===================================== */

document.getElementById("logoutBtn").addEventListener(
    "click",
    async function() {

        const { error } = await supabase.auth.signOut();

        if (error) {
            alert("Logout gagal: " + error.message);
            return;
        }

        location.reload();
    }
);


/* =====================================
   18. MENJALANKAN APLIKASI
===================================== */

showDate();

checkUser();
