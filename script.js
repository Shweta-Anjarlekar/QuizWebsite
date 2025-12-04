// ---------------- Signup ----------------
function signup(){
  const username = document.getElementById('newUsername').value.trim();    //.trim() removes unnecessary spaces.
  const password = document.getElementById('newPassword').value.trim();
  if(!username || !password) return alert("Fill all fields!");
  localStorage.setItem(username, password);
  alert("Signup successful!");
  window.location.href = "index.html";
}

// ---------------- Login ----------------
function login(){
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  if(localStorage.getItem(username) === password){    //localStorage → permanent (until cleared manually or by code).
    sessionStorage.setItem("user", username);    //sessionStorage → temporary (erased when the tab/browser is closed).
    window.location.href = "quiz.html";
  } else alert("Invalid credentials!");
}

// ---------------- Back button ----------------
function goBack(){ 
  window.history.back(); 
}

// ---------------- Load quiz ----------------
let currentQuiz = [];

function loadQuiz(){
  const category = document.getElementById('category').value;
  currentQuiz = quizData[category] || [];
  const container = document.getElementById('quizContainer');
  container.innerHTML = "";

  const username = sessionStorage.getItem("user");
  if(username){
    document.getElementById('welcomeUser').innerText = `Welcome, ${username}!`;
    document.getElementById('loggedUser').innerText = username;
    if(username === "admin") document.getElementById("adminPanel").style.display = "block";
  }

  currentQuiz.forEach((q, i) => {
    const div = document.createElement('div');
    div.classList.add('question');
    let optionsHtml = "";
    q.options.forEach(opt => {
      optionsHtml += `<label><input type="radio" name="q${i}" value="${opt}"> ${opt}</label><br>`;
    });
    div.innerHTML = `<p><b>${i+1}.</b> ${q.q}</p>${optionsHtml}`;
    container.appendChild(div);
  });

  document.getElementById("resultContainer").innerText = "";
}

// ---------------- Submit quiz ----------------
function submitQuiz(){
  const username = sessionStorage.getItem("user");
  if(!username) return alert("Please login!");
  
  let score = 0;
  currentQuiz.forEach((q, i) => {
    const selected = document.querySelector(`input[name=q${i}]:checked`);
    if(selected && selected.value === q.ans) score++;
  });

  let userScores = JSON.parse(localStorage.getItem("quizScores")) || {};
  userScores[username] = score;
  localStorage.setItem("quizScores", JSON.stringify(userScores));

  const result = document.getElementById("resultContainer");
  result.innerText = `${username}, your score is ${score}/${currentQuiz.length}`;

  // Save to history
  const history = JSON.parse(localStorage.getItem("quizHistory")) || [];
  history.push({user: username, score: score, rupees: score*10, date: new Date().toLocaleDateString()});
  localStorage.setItem("quizHistory", JSON.stringify(history));
}

// ---------------- Admin check ----------------
function isAdmin(){
  return sessionStorage.getItem("user") === "admin";
}

// ---------------- Admin Functions ----------------
function addNewSubject(){
  if(!isAdmin()) return alert("Only admin can add subjects!");
  const name = document.getElementById("newSubject").value.trim();
  if(!name) return alert("Enter subject name");
  if(quizData[name]) return alert("Subject already exists!");
  quizData[name] = [];
  saveQuizData();
  updateAdminSelects();
  alert("Subject added!");
}

// ---------------- Add subject with questions ----------------
function addSubjectWithQuestions(){
  if(!isAdmin()) return alert("Only admin can add subjects!");

  const subjectName = prompt("Enter new subject name:");
  if(!subjectName) return alert("Subject name cannot be empty!");
  if(quizData[subjectName]) return alert("Subject already exists!");

  const numQuestions = parseInt(prompt("How many questions to add?"));
  if(isNaN(numQuestions) || numQuestions < 1) return alert("Invalid number of questions!");

  const questions = [];

  for(let i=0; i<numQuestions; i++){
    const qText = prompt(`Enter text for question ${i+1}:`);
    if(!qText) return alert("Question cannot be empty!");

    const options = [];
    while(true){
      const opt = prompt(`Enter an option for question ${i+1} (Leave blank when done):`);
      if(!opt) break;
      options.push(opt);
    }
    if(options.length < 2) return alert("Each question must have at least 2 options!");

    // Choose correct answer from options
    let ans = null;
    while(ans === null){
      const choice = prompt(`Choose correct answer for question ${i+1} by typing exactly:\n` +
        options.map((o, idx) => `${idx+1}: ${o}`).join("\n"));
      if(choice && options.includes(choice)) ans = choice;
      else alert("Answer must exactly match one of the options!");
    }

    questions.push({q: qText, options: options, ans: ans});
  }

  quizData[subjectName] = questions;
  saveQuizData();
  updateAdminSelects();
  alert(`Subject "${subjectName}" with ${numQuestions} questions added successfully!`);
}

// ---------------- Edit subject ----------------
function editSubject(){
  if(!isAdmin()) return alert("Only admin can edit subjects!");

  const subject = document.getElementById("modifySubjectSelect").value;
  if(!subject) return alert("Select a subject");

  const questions = quizData[subject] || [];
  if(questions.length === 0) return alert("No questions available in this subject!");

  let qNum = parseInt(prompt(`Enter the question number to edit (1-${questions.length}):`));
  if(isNaN(qNum) || qNum < 1 || qNum > questions.length) return alert("Invalid question number!");
  const index = qNum - 1;
  const oldQ = questions[index];

  const qText = prompt(`Edit question ${qNum}:`, oldQ.q);
  if(!qText) return alert("Question cannot be empty!");

  const options = [];
  while(true){
    const opt = prompt(`Edit option for question ${qNum} (Leave blank when done):`, oldQ.options[options.length] || '');
    if(!opt) break;
    options.push(opt);
  }
  if(options.length < 2) return alert("Each question must have at least 2 options!");

  // Choose correct answer from options
  let ans = null;
  while(ans === null){
    const choice = prompt(`Choose correct answer for question ${qNum} by typing exactly:\n` +
      options.map((o, idx) => `${idx+1}: ${o}`).join("\n"), oldQ.ans);
    if(choice && options.includes(choice)) ans = choice;
    else alert("Answer must exactly match one of the options!");
  }

  questions[index] = {q: qText, options: options, ans: ans};
  quizData[subject] = questions;
  saveQuizData();
  alert(`Question ${qNum} in subject "${subject}" updated successfully!`);
}

// ---------------- Delete subject ----------------
function deleteSubject(){
  if(!isAdmin()) return alert("Only admin can delete subjects!");
  const subject = document.getElementById("deleteSubjectSelect").value;
  if(!subject) return alert("Select a subject");
  if(confirm(`Delete subject "${subject}"?`)){
    delete quizData[subject];
    saveQuizData();
    updateAdminSelects();
    alert("Deleted!");
  }
}

// ---------------- Delete a single question ----------------
function deleteQuestion(){
  if(!isAdmin()) return alert("Only admin can delete questions!");
  const subject = document.getElementById("deleteQuestionSubject").value;
  const qIndex = parseInt(document.getElementById("deleteQuestionSelect").value);
  if(!subject || isNaN(qIndex)) return alert("Select a subject and a question");
  if(confirm(`Delete question ${qIndex + 1} from "${subject}"?`)){
    quizData[subject].splice(qIndex, 1);
    saveQuizData();
    populateQuestionsDropdown();
    alert("Question deleted!");
    loadQuiz();
  }
}

// ---------------- Populate dropdowns ----------------
function populateSubjectsDropdown(){
  const subjectDropdown = document.getElementById("deleteQuestionSubject");
  subjectDropdown.innerHTML = "";
  Object.keys(quizData).forEach(sub => {
    subjectDropdown.innerHTML += `<option value="${sub}">${sub}</option>`;
  });
  populateQuestionsDropdown();
}

function populateQuestionsDropdown(){
  const subject = document.getElementById("deleteQuestionSubject").value;
  const questionDropdown = document.getElementById("deleteQuestionSelect");
  questionDropdown.innerHTML = "";
  if(!subject || !quizData[subject]) return;
  quizData[subject].forEach((q, i) => {
    questionDropdown.innerHTML += `<option value="${i}">${i+1}. ${q.q}</option>`;
  });
}

// ---------------- Update Admin dropdowns ----------------
function updateAdminSelects(){
  const mods = document.getElementById("modifySubjectSelect");
  const dels = document.getElementById("deleteSubjectSelect");
  mods.innerHTML = ""; 
  dels.innerHTML = "";
  Object.keys(quizData).forEach(sub => {
    mods.innerHTML += `<option value="${sub}">${sub}</option>`;
    dels.innerHTML += `<option value="${sub}">${sub}</option>`;
  });

  const category = document.getElementById('category');
  if(category){
    category.innerHTML = "";
    Object.keys(quizData).forEach(sub => {
      category.innerHTML += `<option value="${sub}">${sub}</option>`;
    });
    loadQuiz();
  }

  if(document.getElementById("deleteQuestionSubject")){
    populateSubjectsDropdown();
  }
}

// ---------------- Save quizData ----------------
function saveQuizData(){
  localStorage.setItem("quizData", JSON.stringify(quizData));
}

// ---------------- Init ----------------
window.addEventListener('DOMContentLoaded', () => {
  const storedQuiz = JSON.parse(localStorage.getItem("quizData"));
  if(storedQuiz){
    Object.keys(storedQuiz).forEach(sub => quizData[sub] = storedQuiz[sub]);
  }
  updateAdminSelects();
});
