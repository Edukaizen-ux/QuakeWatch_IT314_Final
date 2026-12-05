
/* QUAKEWATCH FIREBASE AUTHENTICATION */

import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";


// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyDu0dE6m8fG_LUsmoVOVPfbL1lQB0j5Dgg",
  authDomain: "queke-watch.firebaseapp.com",
  projectId: "queke-watch",
  storageBucket: "queke-watch.firebasestorage.app",
  messagingSenderId: "705749582124",
  appId: "1:705749582124:web:32818815521b1517732c89",
  measurementId: "G-HNZN5XBHEX"
};


// HTML ELEMENTS
const authScreen = document.getElementById("authScreen");
const form = document.getElementById("authForm");
const email = document.getElementById("authEmail");
const password = document.getElementById("authPassword");

const heading = document.getElementById("authHeading");
const description = document.getElementById("authDescription");
const submit = document.getElementById("authSubmit");
const errorBox = document.getElementById("authError");

const switchButton = document.getElementById("authSwitch");
const switchText = document.getElementById("authSwitchText");

const logoutButton = document.getElementById("logoutBtn");

// NEW: PASSWORD TOGGLE BUTTON
const togglePassword = document.getElementById("togglePassword");


let registerMode = false;
let auth = null;


// INITIALIZE FIREBASE
try {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);

} catch (error) {
  console.error("Firebase initialization error:", error);

  if (errorBox) {
    errorBox.textContent =
      "Unable to connect to Firebase. Check your configuration.";
  }
}


// =====================================================
// SHOW / HIDE PASSWORD
// =====================================================

if (togglePassword && password) {

  togglePassword.addEventListener("click", () => {

    const isHidden = password.type === "password";

    password.type = isHidden ? "text" : "password";

    togglePassword.textContent = isHidden ? "Hide" : "Show";

    togglePassword.setAttribute(
      "aria-label",
      isHidden ? "Hide password" : "Show password"
    );

  });

}


// =====================================================
// LOGIN / REGISTER DISPLAY
// =====================================================

function updateMode() {

  heading.textContent = registerMode
    ? "Create your account"
    : "Welcome back";

  description.textContent = registerMode
    ? "Register to use QuakeWatch."
    : "Sign in to access the earthquake monitoring dashboard.";

  submit.textContent = registerMode
    ? "Create account"
    : "Sign in";

  switchText.textContent = registerMode
    ? "Already have an account?"
    : "New to QuakeWatch?";

  switchButton.textContent = registerMode
    ? "Sign in"
    : "Create account";

  password.autocomplete = registerMode
    ? "new-password"
    : "current-password";

  // Reset password visibility when switching modes
  password.type = "password";
  togglePassword.textContent = "Show";

  togglePassword.setAttribute(
    "aria-label",
    "Show password"
  );

  errorBox.textContent = "";

}


// SWITCH BETWEEN LOGIN AND REGISTER
switchButton.addEventListener("click", () => {

  registerMode = !registerMode;

  updateMode();

});


// =====================================================
// REGISTER AND LOGIN
// =====================================================

form.addEventListener("submit", async (event) => {

  event.preventDefault();

  errorBox.textContent = "";

  if (!auth) {
    errorBox.textContent = "Firebase is not connected.";
    return;
  }

  submit.disabled = true;

  try {

    const userEmail = email.value.trim();
    const userPassword = password.value;

    if (registerMode) {

      // CREATE ACCOUNT
      await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

    } else {

      // SIGN IN
      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

    }

  } catch (error) {

    const messages = {

      "auth/email-already-in-use":
        "This email already has an account. Please sign in.",

      "auth/invalid-email":
        "Please enter a valid email address.",

      "auth/weak-password":
        "Use a password with at least 6 characters.",

      "auth/invalid-credential":
        "Email or password is incorrect.",

      "auth/too-many-requests":
        "Too many attempts. Please wait and try again."

    };

    errorBox.textContent =
      messages[error.code] ||
      "Authentication failed. Please try again.";

    console.error("Authentication error:", error);

  } finally {

    submit.disabled = false;

  }

});


// =====================================================
// LOGOUT
// =====================================================

logoutButton.addEventListener("click", async () => {

  if (!auth) return;

  try {

    await signOut(auth);

  } catch (error) {

    console.error("Logout error:", error);

    errorBox.textContent =
      "Unable to sign out. Please try again.";

  }

});


// =====================================================
// CHECK LOGIN STATUS
// =====================================================

if (auth) {

  onAuthStateChanged(auth, (user) => {

    document.body.classList.toggle(
      "auth-required",
      !user
    );

    authScreen.hidden = !!user;

    if (!user) {

      form.reset();

      registerMode = false;

      updateMode();

    }

  });

}
