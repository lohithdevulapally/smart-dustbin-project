// ======================================
// BACKEND URL
// ======================================

const BASE_URL =
  "http://172.20.10.2:3001";

// ======================================
// LIVE WEIGHT
// ======================================

async function loadLiveWeight() {

  try {

    const res = await fetch(
      `${BASE_URL}/api/dustbin/live`
    );

    const data =
      await res.json();

    console.log(
      "LIVE DATA:",
      data
    );

    const userEmail =
      localStorage.getItem(
        "email"
      );

    // ==================================
    // ELEMENTS
    // ==================================

    const weightElement =
      document.getElementById(
        "weight"
      );

    const rewardElement =
      document.getElementById(
        "reward"
      );

    // ==================================
    // SHOW ONLY CURRENT USER DATA
    // ==================================

    if (data.user === userEmail) {

      // LIVE WEIGHT

      if (weightElement) {

        weightElement.textContent =
          Number(
            data.weight || 0
          ).toFixed(2) + " kg";
      }

      // LIVE REWARD

      if (rewardElement) {

        rewardElement.textContent =
          "₹" +
          Number(
            data.reward || 0
          ).toFixed(2);
      }

    } else {

      // OTHER USERS

      if (weightElement) {

        weightElement.textContent =
          "0.00 kg";
      }

      if (rewardElement) {

        rewardElement.textContent =
          "₹0.00";
      }
    }

  } catch (err) {

    console.error(
      "Live weight error:",
      err
    );
  }
}

// ======================================
// LOAD ACTIVITIES
// ======================================

async function loadActivities() {

  try {

    const email =
      localStorage.getItem(
        "email"
      );

    const res =
      await fetch(
        `${BASE_URL}/api/dustbin/activities?email=${email}`
      );

    const activities =
      await res.json();

    const list =
      document.getElementById(
        "activity-list"
      );

    if (!list) return;

    list.innerHTML = "";

    // ==================================
    // NO ACTIVITIES
    // ==================================

    if (activities.length === 0) {

      list.innerHTML = `
        <div class="no-activity">
          No recent activities
        </div>
      `;

      return;
    }

    // ==================================
    // SHOW ACTIVITIES
    // ==================================

    activities.forEach(
      (activity) => {

        const item =
          document.createElement(
            "div"
          );

        item.className =
          "activity-item";

        item.innerHTML = `

          <div class="activity-text">

            Earned ₹${Number(
              activity.reward
            ).toFixed(2)}

            (${Number(
              activity.weight
            ).toFixed(2)} kg)

          </div>

          <small class="activity-time">

            ${activity.time}

          </small>
        `;

        list.appendChild(item);
      }
    );

  } catch (err) {

    console.error(
      "Activity error:",
      err
    );
  }
}

// ======================================
// AUTH HEADER
// ======================================

function authHeader() {

  const token =
    localStorage.getItem(
      "token"
    );

  return {

    "Content-Type":
      "application/json",

    Authorization:
      "Bearer " + token
  };
}

// ======================================
// CHECK LOGIN
// ======================================

window.onload = function () {

  const token =
    localStorage.getItem(
      "token"
    );

  const email =
    localStorage.getItem(
      "email"
    );

  // ==================================
  // REDIRECT ONLY IF NOT LOGGED IN
  // ==================================

  if (!token || !email) {

    console.log(
      "No login found"
    );

    window.location.href =
      "login.html";

    return;
  }

  console.log(
    "Logged In:",
    email
  );

  // ==================================
  // USERNAME
  // ==================================

  const userName =
    localStorage.getItem(
      "userName"
    ) || "User";

  const nameElement =
    document.getElementById(
      "user-name"
    );

  if (nameElement) {

    nameElement.textContent =
      "Welcome, " +
      userName;
  }

  // ==================================
  // LOAD DATA
  // ==================================

  loadDashboard();

  loadLiveWeight();

  loadActivities();

  // ==================================
  // AUTO REFRESH
  // ==================================

  setInterval(() => {

    loadDashboard();

    loadLiveWeight();

    loadActivities();

  }, 1000);
};

// ======================================
// LOAD DASHBOARD
// ======================================

async function loadDashboard() {

  try {

    const res =
      await fetch(
        `${BASE_URL}/api/users/me`,
        {
          headers:
            authHeader()
        }
      );

    // ==================================
    // INVALID TOKEN
    // ==================================

    if (res.status === 401) {

      logout();

      return;
    }

    const data =
      await res.json();

    console.log(
      "Dashboard Data:",
      data
    );

    // ==================================
    // TOTAL REWARD
    // ==================================

    const totalReward =
      data.user?.total_reward || 0;

    const totalElement =
      document.getElementById(
        "total"
      );

    if (totalElement) {

      totalElement.textContent =
        "₹" +
        Number(
          totalReward
        ).toFixed(2);
    }

    // ==================================
    // TOTAL WEIGHT
    // ==================================

    const totalWeight =
      data.user?.total_weight || 0;

    localStorage.setItem(
      "total_reward",
      totalReward
    );

    localStorage.setItem(
      "total_weight",
      totalWeight
    );

    // ==================================
    // REALISTIC DUSTBIN FILL LEVEL
    // ==================================

    // MAX DUSTBIN CAPACITY

    const MAX_CAPACITY =
      1000;

    // CALCULATE %

    const capacity =
      Math.min(
        (
          totalWeight /
          MAX_CAPACITY
        ) * 100,
        100
      );

    // ROUND VALUE

    const roundedCapacity =
      capacity.toFixed(1);

    // ==================================
    // TOP CARD
    // ==================================

    const capacityText =
      document.getElementById(
        "capacity"
      );

    if (capacityText) {

      capacityText.textContent =
        roundedCapacity + "%";
    }

    // ==================================
    // FILL BAR
    // ==================================

    const fillBar =
      document.getElementById(
        "fill-bar"
      );

    if (fillBar) {

      fillBar.style.height =
        roundedCapacity + "%";

      fillBar.style.width =
        roundedCapacity + "%";
    }

    // ==================================
    // PERCENT TEXT
    // ==================================

    const fillPercentage =
      document.getElementById(
        "fill-percentage"
      );

    if (fillPercentage) {

      fillPercentage.textContent =
        roundedCapacity + "%";
    }

    // ==================================
    // INFO
    // ==================================

    const capacityInfo =
      document.getElementById(
        "capacity-info"
      );

    if (capacityInfo) {

      capacityInfo.textContent =
        roundedCapacity + "%";
    }

  } catch (err) {

    console.error(
      "Dashboard Error:",
      err
    );
  }
}

// ======================================
// LOGOUT
// ======================================

function logout() {

  localStorage.clear();

  window.location.href =
    "login.html";
}