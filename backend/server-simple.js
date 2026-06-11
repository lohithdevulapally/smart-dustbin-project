// Simple Working Backend Server
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Data storage
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const usersFile = path.join(dataDir, 'users.json');

let users = {};
if (fs.existsSync(usersFile)) {
  try {
    users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
    console.log('✓ Loaded users from database');
  } catch (e) {
    console.error('Error loading users:', e.message);
  }
}

function saveUsers() {
  try {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
  } catch (e) {
    console.error('Error saving users:', e.message);
  }
}

// Get user's personal database file
function getUserDatabasePath(email) {
  const sanitized = email.replace(/[^a-z0-9]/gi, '_');
  return path.join(dataDir, `user_${sanitized}.json`);
}

// Load user's personal data
function loadUserData(email) {
  const dbPath = getUserDatabasePath(email);
  let data = {
    email,
    waste_entries: [],
    total_weight: 0,
    total_reward: 0,
    last_updated: new Date().toISOString()
  };
  
  if (fs.existsSync(dbPath)) {
    try {
      data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    } catch (e) {
      console.error('Error loading user data for', email, ':', e.message);
    }
  }
  return data;
}

// Save user's personal data
function saveUserData(email, data) {
  const dbPath = getUserDatabasePath(email);
  try {
    data.last_updated = new Date().toISOString();
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    console.log('✓ Saved user data for:', email);
  } catch (e) {
    console.error('Error saving user data:', e.message);
  }
}

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Name, email, and password required' });
  }
  
  if (users[email]) {
    return res.status(409).json({ error: 'User already exists' });
  }
  
  const hash = crypto.createHash('sha256').update(password).digest('hex');
  users[email] = {
    email,
    name,
    passwordHash: hash,
    total: 0,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString()
  };
  
  // Create personal database for user
  const userData = {
    email,
    waste_entries: [],
    total_weight: 0,
    total_reward: 0,
    created_at: new Date().toISOString()
  };
  saveUserData(email, userData);
  
  saveUsers();
  console.log('✓ User registered:', email);
  
  res.json({
    message: 'User registered successfully',
    user: { email, name, total_reward: 0, total_weight: 0 },
    token: 'demo_token_' + email
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password, name, isGoogle } = req.body;
  
  console.log('\n=== LOGIN ATTEMPT ===');
  console.log('Email:', email);
  console.log('isGoogle:', isGoogle);
  
  if (!email) {
    return res.status(400).json({ error: 'Email required' });
  }
  
  // Google Login
  if (isGoogle) {
    console.log('Google login for:', email);
    
    if (!users[email]) {
      console.log('Creating new Google user:', email);
      users[email] = {
        email,
        name: name || 'User',
        passwordHash: null,
        total: 0,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      };
      
      // Create personal database
      const userData = {
        email,
        waste_entries: [],
        total_weight: 0,
        total_reward: 0,
        created_at: new Date().toISOString()
      };
      saveUserData(email, userData);
      saveUsers();
    } else {
      users[email].lastLogin = new Date().toISOString();
      saveUsers();
    }
    
    const userData = loadUserData(email);
    console.log('✓ Google login successful for:', email);
    
    return res.json({
      message: 'Google login successful',
      user: {
        email: users[email].email,
        name: users[email].name,
        total_reward: userData.total_reward
      },
      token: 'google_token_' + email
    });
  }
  
  // Regular Email/Password Login
  if (!password) {
    return res.status(400).json({ error: 'Password required' });
  }
  
  if (!users[email]) {
    console.log('User not found:', email);
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const hash = crypto.createHash('sha256').update(password).digest('hex');
  
  if (users[email].passwordHash !== hash) {
    console.log('❌ Password mismatch');
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  users[email].lastLogin = new Date().toISOString();
  saveUsers();
  
  const userData = loadUserData(email);
  console.log('✓ Login successful for:', email);
  
  res.json({
    message: 'Login successful',
    user: {
      email: users[email].email,
      name: users[email].name,
      total_reward: userData.total_reward
    },
    token: 'demo_token_' + email
  });
});

// Add waste weight and calculate reward (₹5 per kg)
app.post('/api/dustbin/add', (req, res) => {
  const { email, weight } = req.body;
  
  if (!email || weight === undefined) {
    return res.status(400).json({ error: 'Email and weight required' });
  }
  
  if (!users[email]) {
    return res.status(401).json({ error: 'User not found' });
  }
  
  // Load user's personal database
  let userData = loadUserData(email);
  
  // Calculate reward: ₹5 per kg
  const reward = weight * 5;
  
  // Add entry
  userData.waste_entries.push({
    weight: weight,
    reward: reward,
    timestamp: new Date().toISOString()
  });
  
  // Update totals
  userData.total_weight += weight;
  userData.total_reward += reward;
  
  // Save updated data
  saveUserData(email, userData);
  
  console.log(`✓ Waste added for ${email}: ${weight}kg = ₹${reward}`);
  
  res.json({
    message: 'Waste added successfully',
    weight: weight,
    reward_earned: reward,
    total_weight: userData.total_weight,
    total_reward: userData.total_reward,
    entries_count: userData.waste_entries.length
  });
});

// Get user's waste data and rewards
app.get('/api/dustbin/data', (req, res) => {
  const email = req.query.email;
  
  if (!email) {
    return res.status(400).json({ error: 'Email required' });
  }
  
  if (!users[email]) {
    return res.status(401).json({ error: 'User not found' });
  }
  
  const userData = loadUserData(email);
  
  res.json({
    email: userData.email,
    total_weight: userData.total_weight,
    total_reward: userData.total_reward,
    waste_entries: userData.waste_entries,
    entry_count: userData.waste_entries.length
  });
});

app.get('/api/users/me', (req, res) => {
  const email = req.query.email;
  if (!email) return res.status(400).json({ error: 'Email required' });
  
  const userData = loadUserData(email);
  res.json({ 
    user: { 
      email: userData.email, 
      name: users[email]?.name || 'User',
      total_reward: userData.total_reward,
      total_weight: userData.total_weight
    } 
  });
});

app.post('/api/dustbin/addWeight', (req, res) => {
  const { email, weight } = req.body;
  
  if (!email || weight === undefined) {
    return res.status(400).json({ error: 'Email and weight required' });
  }
  
  if (!users[email]) {
    return res.status(401).json({ error: 'User not found' });
  }
  
  let userData = loadUserData(email);
  const reward = weight * 5;
  
  userData.waste_entries.push({
    weight: weight,
    reward: reward,
    timestamp: new Date().toISOString()
  });
  
  userData.total_weight += weight;
  userData.total_reward += reward;
  
  saveUserData(email, userData);
  
  res.json({
    message: 'Weight recorded',
    weight: weight,
    reward: reward,
    total_reward: userData.total_reward
  });
});

app.get('/api/system', (req, res) => {
  res.json({ capacity: 45, status: 'Online' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   Smart Dustbin Server Started ✅      ║
╠════════════════════════════════════════╣
║   Port: ${PORT}                        ║
║   Mode: development                    ║
║   URL: http://localhost:${PORT}        ║
║   Each user has personal database      ║
║   Reward: ₹5 per 1kg                   ║
╚════════════════════════════════════════╝
`);
});
