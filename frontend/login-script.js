let loginInProgress = false;

// ======================================
// BACKEND URL
// ======================================

const BASE_URL =
  "http://172.20.10.2:3001";

// ======================================
// SET ACTIVE USER FOR ESP32
// ======================================

async function setActiveUser(email) {

  try {

    await fetch(
      `${BASE_URL}/api/dustbin/set-user`,
      {

        method: "POST",

        headers: {
          "Content-Type":
            "application/json"
        },

        body: JSON.stringify({
          email
        })
      }
    );

    console.log(
      "✓ Active user updated:",
      email
    );

  } catch (err) {

    console.error(
      "Active user update failed:",
      err
    );
  }
}

// ======================================
// TAB SWITCHING
// ======================================

function switchTab(tabName) {

  console.log(
    "Switching to tab:",
    tabName
  );

  // Hide all tabs
  document.getElementById(
    "emailTab"
  ).style.display = "none";

  document.getElementById(
    "fingerprintTab"
  ).style.display = "none";

  document.getElementById(
    "registerTab"
  ).style.display = "none";

  // Remove active class
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) =>
      btn.classList.remove("active")
    );

  // Show selected
  document.getElementById(
    tabName + "Tab"
  ).style.display = "block";

  event.target.classList.add(
    "active"
  );
}

// ======================================
// EMAIL LOGIN
// ======================================

function loginWithEmail(event) {

  event.preventDefault();

  if (loginInProgress) {

    alert("Login in progress...");
    return;
  }

  const email =
    document.getElementById(
      "loginEmail"
    ).value;

  const password =
    document.getElementById(
      "loginPassword"
    ).value;

  if (!email || !password) {

    alert(
      "Please enter email and password"
    );

    return;
  }

  loginInProgress = true;

  console.log(
    "Email Login attempt:",
    email
  );

  fetch(
    `${BASE_URL}/api/auth/login`,
    {

      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({
        email,
        password
      }),
    }
  )
    .then((res) => res.json())

    .then(async (data) => {

      loginInProgress = false;

      console.log(
        "Backend response:",
        data
      );

      if (data.error) {

        alert(
          "❌ Login failed: " +
          data.error
        );

        return;
      }

      if (!data.user) {

        alert(
          "❌ Invalid response"
        );

        return;
      }

      // STORE USER DATA
      localStorage.setItem(
        "email",
        data.user.email
      );

      localStorage.setItem(
        "userName",
        data.user.name
      );

      localStorage.setItem(
        "token",
        data.token
      );

      localStorage.setItem(
        "total_reward",
        data.user.total_reward || 0
      );

      localStorage.setItem(
        "total_weight",
        data.user.total_weight || 0
      );

      // SET ACTIVE USER
      await setActiveUser(
        data.user.email
      );

      console.log(
        "✓ Login successful!"
      );

      window.location.href =
        "dashboard.html";
    })

    .catch((err) => {

      loginInProgress = false;

      console.error(
        "Login error:",
        err
      );

      alert(
        "❌ Backend connection failed"
      );
    });
}

// ======================================
// REGISTER USER
// ======================================

function registerUser(event) {

  event.preventDefault();

  if (loginInProgress) {

    alert(
      "Registration in progress..."
    );

    return;
  }

  const name =
    document.getElementById(
      "registerName"
    ).value;

  const email =
    document.getElementById(
      "registerEmail"
    ).value;

  const password =
    document.getElementById(
      "registerPassword"
    ).value;

  const confirmPassword =
    document.getElementById(
      "confirmPassword"
    ).value;

  if (
    !name ||
    !email ||
    !password ||
    !confirmPassword
  ) {

    alert("Please fill all fields");

    return;
  }

  if (password !== confirmPassword) {

    alert(
      "Passwords do not match"
    );

    return;
  }

  loginInProgress = true;

  fetch(
    `${BASE_URL}/api/auth/register`,
    {

      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({
        name,
        email,
        password
      }),
    }
  )
    .then((res) => res.json())

    .then(async (data) => {

      loginInProgress = false;

      if (data.error) {

        alert(
          "❌ Registration failed: " +
          data.error
        );

        return;
      }

      // STORE DATA
      localStorage.setItem(
        "email",
        data.user.email
      );

      localStorage.setItem(
        "userName",
        data.user.name
      );

      localStorage.setItem(
        "token",
        data.token
      );

      localStorage.setItem(
        "total_reward",
        0
      );

      localStorage.setItem(
        "total_weight",
        0
      );

      // SET ACTIVE USER
      await setActiveUser(
        data.user.email
      );

      console.log(
        "✓ Registration successful!"
      );

      window.location.href =
        "dashboard.html";
    })

    .catch((err) => {

      loginInProgress = false;

      console.error(err);

      alert(
        "Connection error"
      );
    });
}

// ======================================
// FINGERPRINT LOGIN
// ======================================

function scanFingerprint() {

  if (loginInProgress) {

    alert(
      "Scan in progress..."
    );

    return;
  }

  loginInProgress = true;

  const scanBtn =
    event.target;

  const originalText =
    scanBtn.textContent;

  scanBtn.textContent =
    "🔄 Scanning...";

  scanBtn.disabled = true;

  fetch(
    `${BASE_URL}/api/biometric/scan`,
    {

      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({

        fingerprintData:
          "simulated_scan_" +
          Date.now()
      }),
    }
  )
    .then((res) => res.json())

    .then(async (data) => {

      loginInProgress = false;

      scanBtn.textContent =
        originalText;

      scanBtn.disabled = false;

      if (data.error) {

        alert(
          "❌ Fingerprint not found"
        );

        return;
      }

      // STORE DATA
      localStorage.setItem(
        "email",
        data.user.email
      );

      localStorage.setItem(
        "userName",
        data.user.name
      );

      localStorage.setItem(
        "token",
        data.token
      );

      // SET ACTIVE USER
      await setActiveUser(
        data.user.email
      );

      console.log(
        "✓ Fingerprint authenticated!"
      );

      window.location.href =
        "dashboard.html";
    })

    .catch((err) => {

      loginInProgress = false;

      scanBtn.textContent =
        originalText;

      scanBtn.disabled = false;

      console.error(err);

      alert(
        "Fingerprint scan failed"
      );
    });
}

// ======================================
// GOOGLE LOGIN
// ======================================

function handleGoogleLogin(response) {

  console.log(
    "STEP 1: Google callback"
  );

  try {

    if (
      !response ||
      !response.credential
    ) {

      throw new Error(
        "No credential"
      );
    }

    const payload =
      JSON.parse(
        atob(
          response.credential
            .split(".")[1]
        )
      );

    fetch(
      `${BASE_URL}/api/auth/login`,
      {

        method: "POST",

        headers: {
          "Content-Type":
            "application/json"
        },

        body: JSON.stringify({

          email:  
            payload.email,

          name:
            payload.name,

          isGoogle: true
        }),
      }
    )
      .then((res) => res.json())

      .then(async (data) => {

        if (data.error) {

          alert(
            "Google login failed"
          );

          return;
        }

        // STORE DATA
        localStorage.setItem(
          "email",
          data.user.email
        );

        localStorage.setItem(
          "userName",
          data.user.name
        );

        localStorage.setItem(
          "token",
          data.token
        );

        localStorage.setItem(
          "total_reward",
          data.user.total_reward || 0
        );

        localStorage.setItem(
          "total_weight",
          data.user.total_weight || 0
        );

        // SET ACTIVE USER
        await setActiveUser(
          data.user.email
        );

        console.log(
          "✓ Google Login Success"
        );

        window.location.href =
          "dashboard.html";
      })

      .catch((err) => {

        console.error(
          "Google login backend error:",
          err
        );

        alert(
          "Google login failed"
        );
      });

  } catch (err) {

    console.error(err);

    alert(
      "Google login failed"
    );
  }
}