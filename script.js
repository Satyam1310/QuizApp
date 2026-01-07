const screens = {
  name: document.getElementById("name"),
  category: document.getElementById("category"),
  question: document.getElementById("question"),
  summary: document.getElementById("summary"),
  final: document.getElementById("final")
};

const gameState = {
  players: [
    { name: "", score: 0 },
    { name: "", score: 0 }
  ],
  round: 1,
  usedCategories: [],
  currentCategory: "",
  questions: [],
  currentQuestionIndex: 0
};

const categories = ["history", "science", "sports", "geography", "music", "film_and_tv"];
const points = { easy: 10, medium: 15, hard: 20 };

function showScreen(screen) {
  Object.values(screens).forEach(s => s.classList.add("hidden"));
  screen.classList.remove("hidden");
}

const p1Input = document.getElementById("p1");
const p2Input = document.getElementById("p2");

document.getElementById("startGame").onclick = () => {
  const p1 = p1Input.value.trim();
  const p2 = p2Input.value.trim();

  if (!p1 || !p2) return alert("Enter both names");
  if (p1 === p2) return alert("Names must be unique");

  gameState.players[0].name = p1;
  gameState.players[1].name = p2;

  loadCategories();
  showScreen(screens.category);
};


const roundText = document.getElementById("roundText");
const categorySelect = document.getElementById("categorySelect");

function loadCategories() {
  roundText.innerText = `Round ${gameState.round}`;
  categorySelect.innerHTML = "";

  categories
    .filter(c => !gameState.usedCategories.includes(c))
    .forEach(c => {
      const o = document.createElement("option");
      o.value = c;
      o.innerText = c;
      categorySelect.appendChild(o);
    });
}

document.getElementById("startRound").onclick = async () => {
  gameState.currentCategory = categorySelect.value;
  gameState.usedCategories.push(gameState.currentCategory);
  gameState.questions = await fetchQuestions(gameState.currentCategory);
  gameState.currentQuestionIndex = 0;
  showQuestion();
  showScreen(screens.question);
};


async function fetchQuestions(category) {
  let q = [];
  for (let d of ["easy", "medium", "hard"]) {
    const r = await fetch(
      `https://the-trivia-api.com/v2/questions?categories=${category}&difficulty=${d}&limit=2`
    );
    q.push(...await r.json());
  }
  return q;
}


const roundInfo = document.getElementById("roundInfo");
const categoryInfo = document.getElementById("categoryInfo");
const questionCount = document.getElementById("questionCount");
const scoreBox = document.getElementById("scoreBox");
const turnInfo = document.getElementById("turnInfo");
const questionText = document.getElementById("questionText");
const optionsDiv = document.getElementById("options");
const resultDiv = document.getElementById("result");
const nextBtn = document.getElementById("nextBtn");

function showQuestion() {
  const q = gameState.questions[gameState.currentQuestionIndex];
  const playerIndex = gameState.currentQuestionIndex % 2;

  roundInfo.innerText = `Round ${gameState.round}`;
  categoryInfo.innerText = gameState.currentCategory;
  questionCount.innerText = `${gameState.currentQuestionIndex + 1} of 6`;
  scoreBox.innerText = `Score: ${gameState.players[playerIndex].score}`;
  turnInfo.innerText = `Turn: ${gameState.players[playerIndex].name}`;

  questionText.innerText = q.question.text;
  resultDiv.innerText = "";
  resultDiv.className = "info-box";
  nextBtn.disabled = true;
  optionsDiv.innerHTML = "";

  const opts = [...q.incorrectAnswers, q.correctAnswer]
    .sort(() => Math.random() - 0.5);

  opts.forEach(o => {
    const b = document.createElement("button");
    b.innerText = o;
    b.onclick = () => handleAnswer(b, o, q.correctAnswer, q.difficulty);
    optionsDiv.appendChild(b);
  });
}

function handleAnswer(btn, selected, correct, difficulty) {
  document.querySelectorAll("#options button").forEach(b => b.disabled = true);

  const playerIndex = gameState.currentQuestionIndex % 2;

  if (selected === correct) {
    btn.classList.add("correct");
    gameState.players[playerIndex].score += points[difficulty];
    resultDiv.innerText = "Correct Answer!";
    resultDiv.classList.add("correct");
  } else {
    btn.classList.add("wrong");
    document.querySelectorAll("#options button").forEach(b => {
      if (b.innerText === correct) b.classList.add("correct");
    });
    resultDiv.innerText = "Wrong Answer!";
    resultDiv.classList.add("wrong");
  }

  nextBtn.disabled = false;
}


nextBtn.onclick = () => {
  gameState.currentQuestionIndex++;
  gameState.currentQuestionIndex === 6
    ? showScreen(screens.summary)
    : showQuestion();
};


document.getElementById("nextRound").onclick = () => {
  gameState.round++;
  loadCategories();
  showScreen(screens.category);
};

document.getElementById("endGame").onclick = () => {
  const [p1, p2] = gameState.players;
  document.getElementById("finalScores").innerText =
    `${p1.name}: ${p1.score} | ${p2.name}: ${p2.score}`;

  document.getElementById("winner").innerText =
    p1.score > p2.score ? `${p1.name} Wins!`
    : p2.score > p1.score ? `${p2.name} Wins!`
    : "It's a Draw!";

  showScreen(screens.final);
};
