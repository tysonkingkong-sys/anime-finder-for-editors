const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");
const searchBtn = document.getElementById("searchBtn");
const preview = document.getElementById("preview");
const results = document.getElementById("results");

let currentFile = null;

// Add loading animation to buttons
function setLoading(element, loading) {
  if (loading) {
    element.disabled = true;
    element.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
  } else {
    element.disabled = false;
    element.innerHTML = element.id === 'uploadBtn' 
      ? '<i class="fas fa-upload"></i> Upload Screenshot'
      : '<i class="fas fa-search"></i> Identify Anime';
  }
}

uploadBtn.onclick = () => fileInput.click();

fileInput.onchange = () => {
  currentFile = fileInput.files[0];
  if (!currentFile) return;

  const reader = new FileReader();
  reader.onload = e => {
    preview.innerHTML = `<img src="${e.target.result}" alt="Uploaded screenshot">`;
    searchBtn.style.display = 'block';
  };
  reader.readAsDataURL(currentFile);
};

searchBtn.onclick = async () => {
  if (!currentFile) return;

  setLoading(searchBtn, true);
  results.innerHTML = '<div class="loading">Searching for anime...</div>';

  try {
    const base64 = await toBase64(currentFile);
    const image = base64.split(",")[1];

    const res = await fetch("https://api.trace.moe/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image })
    });

    if (!res.ok) throw new Error('Search failed');
    
    const data = await res.json();
    renderResults(data.result.slice(0, 5));
  } catch (error) {
    results.innerHTML = `
      <div class="error-message">
        <i class="fas fa-exclamation-triangle"></i>
        ${error.message}. Please try again.
      </div>
    `;
  } finally {
    setLoading(searchBtn, false);
  }
};

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderResults(list) {
  results.innerHTML = "";

  if (list.length === 0) {
    results.innerHTML = `
      <div class="no-results">
        <i class="fas fa-search"></i>
        <p>No matching anime found. Try a different screenshot.</p>
      </div>
    `;
    return;
  }

  list.forEach((r, index) => {
    const div = document.createElement("div");
    div.className = "result-card";
    div.style.animationDelay = `${index * 0.1}s`;
    
    const similarity = Math.round(r.similarity * 100);
    const episode = r.episode ?? "?";
    const fromTime = formatTime(r.from);
    const toTime = formatTime(r.to);
    
    div.innerHTML = `
      <div class="result-header">
        <h3>${r.anime}</h3>
        <span class="similarity-badge">${similarity}% match</span>
      </div>
      <div class="result-meta">
        <span><i class="fas fa-tv"></i> Episode ${episode}</span>
        <span><i class="fas fa-clock"></i> ${fromTime} - ${toTime}</span>
      </div>
      ${r.video ? `
        <div class="video-container">
          <video controls preload="metadata">
            <source src="${r.video}" type="video/mp4">
            Your browser does not support the video tag.
          </video>
        </div>
      ` : ""}
    `;
    
    results.appendChild(div);
  });
}

function formatTime(seconds) {
  if (!seconds) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Add some visual feedback for user interactions
document.addEventListener('DOMContentLoaded', function() {
  // Add hover effects to buttons
  const buttons = document.querySelectorAll('button');
  buttons.forEach(button => {
    button.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-2px)';
    });
    
    button.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
    });
  });

  console.log('🌙 Dark mode anime finder loaded!');
});