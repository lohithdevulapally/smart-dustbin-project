let weight = 0;
let scanned = false;

let email = localStorage.getItem("email");
let total = 0;

// Load user data if available
window.onload = () => {
  if (email) {
    fetch("http://172.20.10.2:3001/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })
      .then((res) => res.json())
      .then((user) => {
        total = user.total || 0;
        document.getElementById("total").innerText = total;
      });
  }
};

function scan() {
  scanned = true;
  document.getElementById("status").innerText = "Fingerprint Verified ✅";
}

function addWaste() {
  if (!scanned) {
    alert("Please scan fingerprint first!");
    return;
  }

  weight += 0.2;

  // Call backend
  fetch("http://172.20.10.2:3001/addWaste", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, weight }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.reward > 0) {
        alert("🎉 1kg reached! You earned ₹5");
        weight = 0; // reset after reward
      }

      total = data.total;

      // UI updates
      document.getElementById("weight").innerText = weight.toFixed(1);
      document.getElementById("reward").innerText = (weight * 5).toFixed(1);
      document.getElementById("total").innerText = total;

      document.getElementById("bar").style.width = weight * 100 + "%";
    });
}
