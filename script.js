const analyzeBtn = document.getElementById("analyzeBtn");
const jobText = document.getElementById("jobText");
const spinner = document.getElementById("spinner");
const resultCard = document.getElementById("result");
const errorBox = document.getElementById("errorBox");

analyzeBtn.addEventListener("click", async () => {
  const text = jobText.value.trim();
  if (!text) {
    jobText.focus();
    return;
  }

  setLoading(true);
  resultCard.classList.remove("visible");
  errorBox.style.display = "none";

  try {
    const res = await fetch("/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_text: text }),
    });

    const data = await res.json();

    if (data.error) {
      showError(data.error);
    } else {
      renderResult(data);
    }
  } catch (err) {
    showError("Could not connect to server. Make sure the app is running.");
  } finally {
    setLoading(false);
  }
});

function setLoading(on) {
  analyzeBtn.disabled = on;
  spinner.classList.toggle("active", on);
  analyzeBtn.textContent = on ? "Analyzing..." : "Analyze Job Posting";
}

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.style.display = "block";
}

function renderResult(data) {
  const { verdict, risk_level, confidence, red_flags, positive_signals, explanation } = data;

  const icons = { FAKE: "🚨", SUSPICIOUS: "⚠️", LEGITIMATE: "✅" };
  const labels = {
    FAKE: "This job posting appears to be FAKE",
    SUSPICIOUS: "This job posting looks SUSPICIOUS",
    LEGITIMATE: "This job posting appears LEGITIMATE",
  };

  document.getElementById("verdictBanner").className = `verdict-banner ${verdict}`;
  document.getElementById("verdictIcon").textContent = icons[verdict] || "❓";
  document.getElementById("verdictTitle").textContent = labels[verdict] || verdict;
  document.getElementById("verdictSub").textContent = `Risk Level: ${risk_level} · Confidence: ${confidence}%`;

  const bar = document.getElementById("confidenceBar");
  bar.style.width = "0%";
  bar.className = `confidence-bar-fill fill-${verdict.toLowerCase()}`;
  setTimeout(() => { bar.style.width = confidence + "%"; }, 50);
  document.getElementById("confidencePct").textContent = confidence + "%";

  renderFlags("redFlagsList", red_flags || [], "red", "✗");
  renderFlags("positiveList", positive_signals || [], "green", "✓");

  document.getElementById("explanationText").textContent = explanation;

  resultCard.classList.add("visible");
  resultCard.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderFlags(containerId, items, type, symbol) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  if (!items.length) {
    container.innerHTML = `<div class="flag-item ${type}"><span class="flag-dot">${symbol}</span>None detected</div>`;
    return;
  }

  items.forEach((item) => {
    const div = document.createElement("div");
    div.className = `flag-item ${type}`;
    div.innerHTML = `<span class="flag-dot">${symbol}</span><span>${item}</span>`;
    container.appendChild(div);
  });
}
