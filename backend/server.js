const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

dotenv.config();

const app = express();

const PORT =
  process.env.PORT || 3001;

const SECRET =
  process.env.JWT_SECRET ||
  "smart-dustbin-secret-key-2026";

// =========================================
// DATA
// =========================================

const DATA_DIR =
  path.join(__dirname, "data");

const USERS_FILE =
  path.join(DATA_DIR, "users.json");

if (!fs.existsSync(DATA_DIR)) {

  fs.mkdirSync(DATA_DIR, {
    recursive: true
  });
}

let users = {};

// =========================================
// ACTIVITIES
// =========================================

let activities = [];

// =========================================
// LOAD USERS
// =========================================

if (fs.existsSync(USERS_FILE)) {

  try {

    users = JSON.parse(
      fs.readFileSync(
        USERS_FILE,
        "utf8"
      )
    );

    console.log(
      `✓ Loaded ${Object.keys(users).length} users`
    );

  } catch {

    users = {};
  }
}

// =========================================
// SAVE USERS
// =========================================

function saveUsers() {

  fs.writeFileSync(
    USERS_FILE,
    JSON.stringify(
      users,
      null,
      2
    )
  );
}

// =========================================
// MIDDLEWARE
// =========================================

app.use(cors());

app.use(express.json());

// =========================================
// JWT VERIFY
// =========================================

function verifyToken(
  req,
  res,
  next
) {

  const token =
    req.headers.authorization
      ?.split(" ")[1];

  if (!token) {

    return res.status(401).json({
      error: "No token"
    });
  }

  try {

    const decoded =
      jwt.verify(token, SECRET);

    req.user = decoded;

    next();

  } catch {

    return res.status(401).json({
      error: "Invalid token"
    });
  }
}

// =========================================
// LIVE VALUES
// =========================================

let latestWeight = 0;

let latestReward = 0;

let latestUser = "";

// =========================================
// ACTIVE USER
// =========================================

let activeUserEmail = "";

// =========================================
// HEALTH
// =========================================

app.get("/health", (req, res) => {

  res.json({
    status: "OK"
  });
});

// =========================================
// REGISTER
// =========================================

app.post(
  "/api/auth/register",
  (req, res) => {

    const {
      name,
      email,
      password
    } = req.body;

    if (
      !name ||
      !email ||
      !password
    ) {

      return res.status(400).json({
        error: "Missing fields"
      });
    }

    if (users[email]) {

      return res.status(409).json({
        error: "User already exists"
      });
    }

    const passwordHash =
      crypto
        .createHash("sha256")
        .update(password)
        .digest("hex");

    users[email] = {

      email,

      name,

      passwordHash,

      total: 0,

      totalWeight: 0
    };

    saveUsers();

    const token =
      jwt.sign(
        { email },
        SECRET,
        { expiresIn: "24h" }
      );

    res.json({

      user: {

        email,

        name,

        total_reward: 0,

        total_weight: 0
      },

      token
    });
  }
);

// =========================================
// LOGIN
// =========================================

app.post(
  "/api/auth/login",
  (req, res) => {

    const {
      email,
      password,
      isGoogle
    } = req.body;

    // GOOGLE LOGIN

    if (isGoogle) {

      if (!email) {

        return res.status(400).json({
          error: "Email required"
        });
      }

      if (!users[email]) {

        users[email] = {

          email,

          name:
            req.body.name || "User",

          passwordHash: "",

          total: 0,

          totalWeight: 0
        };

        saveUsers();
      }

      activeUserEmail =
        email;

      const token =
        jwt.sign(
          { email },
          SECRET,
          { expiresIn: "24h" }
        );

      return res.json({

        user: {

          email:
            users[email].email,

          name:
            users[email].name,

          total_reward:
            users[email].total,

          total_weight:
            users[email]
              .totalWeight
        },

        token
      });
    }

    // EMAIL LOGIN

    if (!users[email]) {

      return res.status(401).json({
        error:
          "Invalid credentials"
      });
    }

    const passwordHash =
      crypto
        .createHash("sha256")
        .update(password)
        .digest("hex");

    if (
      users[email]
        .passwordHash !==
      passwordHash
    ) {

      return res.status(401).json({
        error:
          "Invalid credentials"
      });
    }

    activeUserEmail =
      email;

    console.log(
      "ACTIVE USER:",
      activeUserEmail
    );

    const token =
      jwt.sign(
        { email },
        SECRET,
        { expiresIn: "24h" }
      );

    res.json({

      user: {

        email:
          users[email].email,

        name:
          users[email].name,

        total_reward:
          users[email].total,

        total_weight:
          users[email]
            .totalWeight
      },

      token
    });
  }
);

// =========================================
// SET ACTIVE USER
// =========================================

app.post(
  "/api/dustbin/set-user",
  (req, res) => {

    const { email } =
      req.body;

    if (!email) {

      return res.status(400).json({
        error: "Email required"
      });
    }

    activeUserEmail =
      email;

    console.log(
      "ACTIVE USER UPDATED:",
      activeUserEmail
    );

    res.json({

      success: true,

      activeUserEmail
    });
  }
);

// =========================================
// USER PROFILE
// =========================================

app.get(
  "/api/users/me",
  verifyToken,
  (req, res) => {

    const email =
      req.user.email;

    if (!users[email]) {

      return res.status(404).json({
        error:
          "User not found"
      });
    }

    res.json({

      user: {

        email,

        name:
          users[email].name,

        total_reward:
          users[email].total,

        total_weight:
          users[email]
            .totalWeight
      }
    });
  }
);

// =========================================
// ADD WASTE
// =========================================

app.post(
  "/api/dustbin/add",
  (req, res) => {

    const {
      email,
      weight
    } = req.body;

    if (
      !email ||
      weight == null
    ) {

      return res.status(400).json({
        error:
          "Email and weight required"
      });
    }

    const parsedWeight =
      parseFloat(weight) || 0;

    const reward =
      parsedWeight * 5;

    latestWeight =
      parsedWeight;

    latestReward =
      reward;

    latestUser =
      email;

    // =====================================
    // SAVE ACTIVITY
    // =====================================

    activities.unshift({

      email,

      weight:
        parsedWeight,

      reward,

      time:
        new Date()
          .toLocaleString()
    });

    // CREATE USER

    if (!users[email]) {

      users[email] = {

        email,

        name: "User",

        total: 0,

        totalWeight: 0
      };
    }

    // SAVE TOTALS

    users[email].total +=
      reward;

    users[email].totalWeight +=
      parsedWeight;

    saveUsers();

    res.json({

      message:
        "Waste added successfully",

      email,

      weight:
        parsedWeight,

      reward_earned:
        reward,

      total_reward:
        users[email].total,

      total_weight:
        users[email]
          .totalWeight
    });
  }
);

// =========================================
// LIVE DATA
// =========================================

app.get(
  "/api/dustbin/live",
  (req, res) => {

    res.json({

      user:
        latestUser,

      weight:
        latestWeight,

      reward:
        latestReward
    });
  }
);

// =========================================
// RECENT ACTIVITIES
// =========================================

app.get(
  "/api/dustbin/activities",
  (req, res) => {

    const email =
      req.query.email;

    const userActivities =
      activities.filter(
        (a) =>
          a.email === email
      );

    res.json(
      userActivities
    );
  }
);

// =========================================
// ADMIN USERS
// =========================================

app.get(
  "/api/admin/users",
  (req, res) => {

    res.json(users);
  }
);

// =========================================
// GET ACTIVE USER
// =========================================

app.get(
  "/api/dustbin/get-user",
  (req, res) => {

    res.json({

      email:
        activeUserEmail || ""
    });
  }
);

// =========================================
// 404
// =========================================

app.use((req, res) => {

  res.status(404).json({
    error: "Not found"
  });
});

// =========================================
// START SERVER
// =========================================

app.listen(PORT, () => {

  console.log(`
╔════════════════════════════════════╗
║ Smart Dustbin Server Started ✅   ║
╠════════════════════════════════════╣
║ Port: ${PORT}
║ URL: http://172.20.10.2:${PORT}
╚════════════════════════════════════╝
`);
});