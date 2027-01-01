const username = "rltest123321-ship-it";

async function loadProfile() {
  const projects = document.querySelector("#projects");
  const status = document.querySelector("#repo-status");

  try {
    const [profileResponse, reposResponse] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`)
    ]);

    if (!profileResponse.ok || !reposResponse.ok) {
      throw new Error("GitHub data could not be loaded");
    }

    const profile = await profileResponse.json();
    const repos = await reposResponse.json();

    document.querySelector("#repo-count").textContent = profile.public_repos;
    document.querySelector("#follower-count").textContent = profile.followers;
    document.querySelector("#avatar").src = profile.avatar_url;

    const featured = repos
      .filter((repo) => !repo.fork)
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 3);

    if (!featured.length) {
      throw new Error("No public repositories yet");
    }

    projects.innerHTML = featured.map((repo, index) => `
      <a class="project-card" href="${repo.html_url}" target="_blank" rel="noreferrer">
        <div>
          <div class="project-top">
            <span>0${index + 1}</span>
            <span>${repo.language || "Project"}</span>
          </div>
          <h3>${escapeHtml(repo.name)}</h3>
          <p>${escapeHtml(repo.description || "A public project from my GitHub portfolio.")}</p>
        </div>
        <div class="project-footer">
          <span>★ ${repo.stargazers_count}</span>
          <span>View repository ↗</span>
        </div>
      </a>
    `).join("");

    status.textContent = "Updated from GitHub";
  } catch (error) {
    projects.innerHTML = `
      <a class="project-card" href="https://github.com/${username}" target="_blank" rel="noreferrer">
        <div>
          <div class="project-top"><span>01</span><span>GitHub</span></div>
          <h3>Explore repositories</h3>
          <p>Visit my GitHub profile to see my latest public work and experiments.</p>
        </div>
        <div class="project-footer"><span>Open profile</span><span>↗</span></div>
      </a>
    `;
    status.textContent = "GitHub profile";
  }
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function drawGrid() {
  const canvas = document.querySelector("#grid");
  const context = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  context.scale(dpr, dpr);
  context.clearRect(0, 0, width, height);
  context.strokeStyle = "rgba(255, 255, 255, 0.035)";
  context.lineWidth = 1;

  for (let x = 24.5; x < width; x += 48) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }

  for (let y = 24.5; y < height; y += 48) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
}

document.querySelector("#year").textContent = new Date().getFullYear();
drawGrid();
window.addEventListener("resize", drawGrid);
loadProfile();
