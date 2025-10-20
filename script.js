const backendUrl = "https://image-generator-backend-iyic.onrender.com";
let currentImage = null;

// Generate image
document.getElementById("generate").addEventListener("click", async () => {
  const prompt = document.getElementById("prompt").value.trim();
  if (!prompt) return alert("Enter a prompt first!");

  const btn = document.getElementById("generate");
  btn.disabled = true;
  btn.textContent = "Generating...";

  try {
    const res = await fetch(`${backendUrl}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    const data = await res.json();
    if (!data.url) throw new Error("No image returned.");

    currentImage = { prompt, url: data.url };

    document.getElementById("image-area").innerHTML = `
      <img src="${data.url}" width="350" alt="${prompt}">
    `;
    document.getElementById("actions").style.display = "block";
  } catch (err) {
    alert("Error generating image. Check backend console.");
    console.error(err);
  } finally {
    btn.disabled = false;
    btn.textContent = "Generate";
  }
});

// Save to Firestore
document.getElementById("save-btn").addEventListener("click", async () => {
  if (!currentImage) return;

  try {
    const res = await fetch(`${backendUrl}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(currentImage)
    });

    const data = await res.json();
    if (data.status === "saved") {
      alert("Saved successfully!");
      loadGallery();
    }
  } catch (err) {
    alert("Failed to save image.");
    console.error(err);
  }
});

// Load gallery (Firestore history)
async function loadGallery() {
  try {
    const res = await fetch(`${backendUrl}/history`);
    const data = await res.json();

    const gallery = document.getElementById("gallery");
    gallery.innerHTML = "";

    data.images.forEach((img) => {
      const item = document.createElement("div");
      item.className = "gallery-item";
      item.innerHTML = `
        <img src="${img.url}" alt="${img.prompt}">
        <p>${img.prompt}</p>
        <button class="remove-btn" onclick="removeImage('${img.url}')">Remove</button>
      `;
      gallery.appendChild(item);
    });
  } catch (err) {
    console.error("Failed to load gallery:", err);
  }
}

// Remove image
async function removeImage(url) {
  try {
    const res = await fetch(`${backendUrl}/remove`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url })
    });
    await res.json();
    loadGallery();
  } catch (err) {
    console.error("Error removing:", err);
  }
}

window.onload = loadGallery;
