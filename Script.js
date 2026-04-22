// ===== LOAD QUESTIONS FROM JSON =====
var quizData = null;
var questions = [];
var currentQ = 0;
var score = 0;
var userAnswers = [];

// Load the questions.json file
fetch('questions.json')
  .then(function(res) { return res.json(); })
  .then(function(data) {
    quizData = data.quiz;
    questions = data.quiz.questions;
    loadQuestion(0);
  })
  .catch(function(err) {
    console.error('Could not load questions.json:', err);
    document.getElementById('question-text').textContent =
      'Error: Could not load questions.json. Make sure it is in the same folder.';
  });

// ===== LOAD A QUESTION =====
function loadQuestion(index) {
  var q = questions[index];

  // Update progress
  var pct = ((index + 1) / questions.length) * 100;
  document.getElementById('progress-bar').style.width = pct + '%';
  document.getElementById('progress-label').textContent =
    'Question ' + (index + 1) + ' of ' + questions.length;
  document.getElementById('question-number').textContent = 'Q' + (index + 1);
  document.getElementById('question-text').textContent = q.question;

  // Hide explanation and next button
  document.getElementById('explanation-box').style.display = 'none';
  document.getElementById('next-btn').style.display = 'none';

  // Build choices
  var letters = ['A', 'B', 'C', 'D'];
  var grid = document.getElementById('choices-grid');
  grid.innerHTML = '';

  q.choices.forEach(function(choice, i) {
    var btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.innerHTML =
      '<span class="choice-letter">' + letters[i] + '</span>' +
      '<span class="choice-text">' + choice + '</span>';
    btn.onclick = function() { selectAnswer(i); };
    grid.appendChild(btn);
  });
}

// ===== HANDLE ANSWER SELECTION =====
function selectAnswer(choiceIndex) {
  var q = questions[currentQ];
  var correct = q.answer;
  var buttons = document.querySelectorAll('.choice-btn');

  // Disable all buttons
  buttons.forEach(function(btn) { btn.disabled = true; });

  // Record answer
  var isCorrect = (choiceIndex === correct);
  userAnswers.push({
    questionId: q.id,
    question: q.question,
    chosen: q.choices[choiceIndex],
    correct: q.choices[correct],
    isCorrect: isCorrect
  });

  // Highlight correct and wrong
  buttons.forEach(function(btn, i) {
    if (i === correct) {
      btn.classList.add('correct');
    } else if (i === choiceIndex && !isCorrect) {
      btn.classList.add('wrong');
    } else {
      btn.classList.add('dimmed');
    }
  });

  // Update score
  if (isCorrect) {
    score++;
    document.getElementById('score-count').textContent = score;
  }

  // Show explanation
  var expBox = document.getElementById('explanation-box');
  expBox.innerHTML = '<strong>' + (isCorrect ? '✅ Correct!' : '❌ Incorrect') + '</strong>' + q.explanation;
  expBox.style.display = 'block';

  // Show next or finish button
  var nextBtn = document.getElementById('next-btn');
  nextBtn.style.display = 'block';
  if (currentQ === questions.length - 1) {
    nextBtn.textContent = 'See Results 🏆';
  } else {
    nextBtn.textContent = 'Next Question →';
  }
}

// ===== NEXT QUESTION =====
function nextQuestion() {
  currentQ++;
  if (currentQ >= questions.length) {
    showResults();
  } else {
    loadQuestion(currentQ);
  }
}

// ===== SHOW RESULTS =====
function showResults() {
  document.getElementById('quiz-card').style.display = 'none';
  document.getElementById('results-card').style.display = 'block';

  // Score display
  document.getElementById('results-score').textContent = score + ' / ' + questions.length;

  // Emoji and message based on score
  var emoji, msg;
  if (score === 10)      { emoji = '🏆'; msg = 'Perfect score! You know Alberta inside out!'; }
  else if (score >= 8)   { emoji = '🌟'; msg = 'Excellent! You really know your Alberta!'; }
  else if (score >= 6)   { emoji = '👍'; msg = 'Good job! You know quite a bit about Alberta.'; }
  else if (score >= 4)   { emoji = '📚'; msg = 'Not bad! Keep learning about this amazing province.'; }
  else                   { emoji = '🌱'; msg = 'Time to explore Alberta more! Try again!'; }

  document.getElementById('results-emoji').textContent = emoji;
  document.getElementById('results-message').textContent = msg;

  // Breakdown list
  var breakdown = document.getElementById('results-breakdown');
  breakdown.innerHTML = '';
  userAnswers.forEach(function(a) {
    var div = document.createElement('div');
    div.className = 'breakdown-item';
    div.innerHTML =
      '<span class="breakdown-icon">' + (a.isCorrect ? '✅' : '❌') + '</span>' +
      '<div class="breakdown-q">' +
        '<div>' + a.question + '</div>' +
        (!a.isCorrect
          ? '<div class="breakdown-a">Your answer: ' + a.chosen +
            ' | Correct: ' + a.correct + '</div>'
          : '') +
      '</div>';
    breakdown.appendChild(div);
  });
}

// ===== RESTART QUIZ =====
function restartQuiz() {
  currentQ = 0;
  score = 0;
  userAnswers = [];
  document.getElementById('score-count').textContent = '0';
  document.getElementById('results-card').style.display = 'none';
  document.getElementById('quiz-card').style.display = 'block';
  loadQuestion(0);
}

// ===== SAVE RESULTS AS JSON =====
function saveResults() {
  var result = {
    quiz: quizData ? quizData.title : 'Alberta Knowledge Quiz',
    date: new Date().toISOString(),
    score: score,
    total: questions.length,
    percentage: Math.round((score / questions.length) * 100) + '%',
    answers: userAnswers
  };

  var json = JSON.stringify(result, null, 2);
  var blob = new Blob([json], { type: 'application/json' });
  var url  = URL.createObjectURL(blob);
  var a    = document.createElement('a');
  a.href     = url;
  a.download = 'alberta_quiz_results.json';
  a.click();
  URL.revokeObjectURL(url);
}
