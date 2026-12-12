
import { supabase } from "./supabase.js";

// REGISTRASI
export async function registerUser(email, password) {
    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password
    });

    if (error) {
        alert("Registrasi gagal: " + error.message);
        return;
    }

    alert("Registrasi berhasil! Silakan cek email untuk verifikasi.");
    return data;
}

// LOGIN
export async function loginUser(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        alert("Login gagal: " + error.message);
        return;
    }

    alert("Login berhasil!");
    return data;
}

// LOGOUT
export async function logoutUser() {
    const { error } = await supabase.auth.signOut();

    if (error) {
        alert("Logout gagal: " + error.message);
        return;
    }

    alert("Berhasil logout!");
    window.location.reload();
}


// BERPINDAH FORM LOGIN DAN REGISTRASI

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

document.getElementById("showRegister").addEventListener("click", (e) => {
    e.preventDefault();
    loginForm.hidden = true;
    registerForm.hidden = false;
});

document.getElementById("showLogin").addEventListener("click", (e) => {
    e.preventDefault();
    registerForm.hidden = true;
    loginForm.hidden = false;
});

// PROSES LOGIN
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const result = await loginUser(email, password);

    if (result) {
        location.reload();
    }
});

// PROSES REGISTRASI
registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;

    await registerUser(email, password);
});
