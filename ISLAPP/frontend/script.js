// ========== LEARN PAGE SYSTEM ==========

const alphabets = [
  { label: "A", image: "assets/a.gif" },
  { label: "B", image: "assets/b.gif" },
  { label: "C", image: "assets/c.gif" },
  { label: "D", image: "assets/d.gif" },
  { label: "E", image: "assets/e.gif" },
  { label: "F", image: "assets/f.gif" },
  { label: "G", image: "assets/g.gif" },
  { label: "H", image: "assets/h.gif" },
  { label: "I", image: "assets/i.gif" },
  { label: "J", image: "assets/j.gif" },
  { label: "K", image: "assets/k.gif" },
  { label: "L", image: "assets/l.gif" },
  { label: "M", image: "assets/m.gif" },
  { label: "N", image: "assets/n.gif" },
  { label: "O", image: "assets/o.gif" },
  { label: "P", image: "assets/p.gif" },
  { label: "Q", image: "assets/q.gif" },
  { label: "R", image: "assets/r.gif" },
  { label: "S", image: "assets/s.gif" },
  { label: "T", image: "assets/t.gif" },
  { label: "U", image: "assets/u.gif" },
  { label: "V", image: "assets/v.gif" },
  { label: "W", image: "assets/w.gif" },
  { label: "X", image: "assets/x.gif" },
  { label: "Y", image: "assets/y.gif" },
  { label: "Z", image: "assets/z.gif" }
];

const phrases = [
  { label: "Hello", image: "assets/hello.gif" },
  { label: "Thank You", image: "assets/thankyou.gif" },
  { label: "Sorry", image: "assets/sorry.gif" },
  { label: "Good Morning", image: "assets/goodmorning.gif" },
  { label: "I Love You", image: "assets/iloveyou.gif" },
  { label: "Please", image: "assets/please.gif" },
  { label: "Yes", image: "assets/yes.gif" },
  { label: "No", image: "assets/no.gif" }
];
// ========== NUMBERS (1–9) ==========
const numbers = [
  { label: "1", image: "assets/1.gif" },
  { label: "2", image: "assets/2.gif" },
  { label: "3", image: "assets/3.gif" },
  { label: "4", image: "assets/4.gif" },
  { label: "5", image: "assets/5.gif" },
  { label: "6", image: "assets/6.gif" },
  { label: "7", image: "assets/7.gif" },
  { label: "8", image: "assets/8.gif" },
  { label: "9", image: "assets/9.gif" }
];


// ========== LEARN PAGE FUNCTIONS ==========

let currentSet = [];
let learnIndex = 0;

function startLearning(type) {
  document.querySelector(".category-buttons").style.display = "none";
  document.getElementById("lessonContainer").style.display = "block";
  if (type === "alphabets") currentSet = alphabets;
else if (type === "phrases") currentSet = phrases;
else if (type === "numbers") currentSet = numbers;
  learnIndex = 0;
  showSign();
}

function showSign() {
  const label = document.getElementById("signLabel");
  const image = document.getElementById("signImage");
  const video = document.getElementById("signVideo");

  if (!label || !image) return;

  const item = currentSet[learnIndex];
  label.textContent = item.label;

  // Show video if .mp4/.webm, else show image
  if (item.image.endsWith(".mp4") || item.image.endsWith(".webm")) {
    video.src = item.image;
    video.style.display = "block";
    image.style.display = "none";
  } else {
    image.src = item.image;
    image.style.display = "block";
    video.style.display = "none";
  }
}

function nextSign() {
  learnIndex = (learnIndex + 1) % currentSet.length;
  showSign();
}

function prevSign() {
  learnIndex = (learnIndex - 1 + currentSet.length) % currentSet.length;
  showSign();
}

function backToMenu() {
  document.getElementById("lessonContainer").style.display = "none";
  document.querySelector(".category-buttons").style.display = "block";
}

// ========== QUIZ PAGE ==========

// ========== QUIZ SYSTEM (IMPROVED) ==========

// Fisher–Yates Shuffle
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// Generate randomized options
function generateOptions(correct, allOptions) {
  let filtered = allOptions.filter(o => o !== correct);
  shuffleArray(filtered);

  let opts = [correct, filtered[0], filtered[1]];
  shuffleArray(opts);

  return opts;
}

// Build quiz list from ALL categories
function buildQuiz() {
  let quizList = [];

  alphabets.forEach(item => {
    quizList.push({
      question: "What letter does this sign represent?",
      image: item.image,
      options: generateOptions(item.label, alphabets.map(a => a.label)),
      answer: item.label
    });
  });

  phrases.forEach(item => {
    quizList.push({
      question: "What phrase does this sign represent?",
      image: item.image,
      options: generateOptions(item.label, phrases.map(p => p.label)),
      answer: item.label
    });
  });

  numbers.forEach(item => {
    quizList.push({
      question: "What number does this sign represent?",
      image: item.image,
      options: generateOptions(item.label, numbers.map(n => n.label)),
      answer: item.label
    });
  });

  shuffleArray(quizList);
  return quizList;
}

// Initialize quiz
let quiz = buildQuiz();
let qIndex = 0;
let score = 0;

// Load Question
function loadQuestion() {
  const q = quiz[qIndex];
  const questionEl = document.getElementById("question");
  const optionsEl = document.getElementById("options");
  const resultEl = document.getElementById("result");

  questionEl.innerHTML = `
    <img src="${q.image}" width="200"><br>
    ${q.question}
  `;

  optionsEl.innerHTML = "";
  resultEl.textContent = "";

  q.options.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "optBtn";
    btn.textContent = opt;
    btn.onclick = () => checkAnswer(opt);
    optionsEl.appendChild(btn);
  });

  resultEl.innerHTML += `<br><small>Question ${qIndex + 1} / ${quiz.length}</small>`;
}

// Answer Check
function checkAnswer(selected) {
  const correct = quiz[qIndex].answer;
  const resultEl = document.getElementById("result");

  if (selected === correct) {
    resultEl.textContent = "✅ Correct!";
    score++;
  } else {
    resultEl.textContent = `❌ Wrong! Correct answer: ${correct}`;
  }

  document.querySelectorAll(".optBtn").forEach(btn => btn.disabled = true);
}

// Next Question
function nextQuestion() {
  qIndex++;

  if (qIndex < quiz.length) {
    loadQuestion();
  } else {
    showFinalScore();
  }
}

// Final Score
function showFinalScore() {
  const questionEl = document.getElementById("question");
  const optionsEl = document.getElementById("options");
  const resultEl = document.getElementById("result");

  questionEl.innerHTML = "🎉 Quiz Completed!";
  optionsEl.innerHTML = "";
  resultEl.innerHTML = `Your final score: <b>${score}/${quiz.length}</b>`;

  // Reset quiz
  quiz = buildQuiz();
  qIndex = 0;
  score = 0;
}

// Auto-load on quiz page
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("question")) loadQuestion();
});



// ========== NAVBAR ACTIVE LINK ==========
function highlightActiveLink() {
  const links = document.querySelectorAll("nav a");
  const currentPage = location.pathname.split("/").pop();
  links.forEach(link => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    }
  });
}

// ========== DARK MODE ==========
function setupDarkMode() {
  const toggle = document.getElementById("darkToggle");
  if (!toggle) return;

  // Load preference
  if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark-mode");
    toggle.textContent = "☀️";
  }

  toggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    toggle.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("darkMode", isDark);
  });
}
document.addEventListener("DOMContentLoaded", () => {

  // Load quiz only if quiz page exists
  if (document.getElementById("question")) {
    loadQuestion();
  }

  // Call dark mode setup
  setupDarkMode();

  // Highlight active navbar link
  highlightActiveLink();
});


