document.addEventListener('DOMContentLoaded', () => {
    // ---- Dark Mode Logic ----
    const darkModeToggle = document.getElementById('darkModeToggle');
    const body = document.body;
    
    // Check localStorage
    if (localStorage.getItem('theme') === 'dark') {
        body.classList.add('dark-mode');
    }

    darkModeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        if (body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
    });

    // ---- Chatbot Widget Logic ----
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotBody = document.getElementById('chatbotBody');
    const chatInput = document.getElementById('chatInput');
    const sendChatBtn = document.getElementById('sendChatBtn');
    const chatMessages = document.getElementById('chatMessages');
    const chatSpinner = document.getElementById('chatSpinner');

    chatbotToggle.addEventListener('click', () => {
        chatbotBody.classList.toggle('d-none');
        const isExpanded = !chatbotBody.classList.contains('d-none');
        chatbotToggle.setAttribute('aria-expanded', isExpanded);
        if (isExpanded) chatInput.focus();
    });

    // Handle Enter key for chatbot
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendChatBtn.click();
        }
    });

    sendChatBtn.addEventListener('click', async () => {
        const message = chatInput.value.trim();
        if (!message) return;

        // Display user message
        const userDiv = document.createElement('div');
        userDiv.className = 'user-msg';
        userDiv.textContent = message;
        chatMessages.appendChild(userDiv);
        
        chatInput.value = '';
        chatSpinner.classList.remove('d-none');
        chatMessages.scrollTop = chatMessages.scrollHeight;

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });
            const data = await res.json();
            
            chatSpinner.classList.add('d-none');
            
            const botDiv = document.createElement('div');
            botDiv.className = 'bot-msg';
            
            if (res.ok) {
                botDiv.textContent = data.response;
            } else {
                botDiv.textContent = "Error: " + (data.error || "Too many requests");
                botDiv.classList.add('text-danger');
            }
            
            chatMessages.appendChild(botDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;

        } catch (error) {
            chatSpinner.classList.add('d-none');
            console.error("Chat error:", error);
        }
    });

    // ---- Quiz & Progress Logic ----
    const startQuizBtn = document.getElementById('startQuizBtn');
    const quizContainer = document.getElementById('quizContainer');
    const progressBar = document.getElementById('progressBar');
    const confettiContainer = document.getElementById('confettiContainer');
    
    let quizData = [];
    let currentQuestionIndex = 0;
    let score = 0;

    startQuizBtn.addEventListener('click', async () => {
        startQuizBtn.disabled = true;
        startQuizBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Loading...';
        
        try {
            const res = await fetch('/api/quiz');
            const data = await res.json();
            quizData = data.questions;
            showQuestion();
        } catch (err) {
            console.error(err);
            startQuizBtn.disabled = false;
            startQuizBtn.textContent = 'Retry';
        }
    });

    function showQuestion() {
        if (currentQuestionIndex >= quizData.length) {
            finishQuiz();
            return;
        }

        const q = quizData[currentQuestionIndex];
        
        // Progress bar update
        const progress = Math.round((currentQuestionIndex / quizData.length) * 100);
        progressBar.style.width = progress + '%';
        progressBar.textContent = progress + '%';
        progressBar.setAttribute('aria-valuenow', progress);

        let optionsHtml = '';
        q.options.forEach((opt, idx) => {
            optionsHtml += `<button class="btn btn-outline-primary mb-2 text-start w-100 quiz-opt" data-idx="${idx}">${opt}</button>`;
        });

        quizContainer.innerHTML = `
            <h3 class="h6 mb-3">${currentQuestionIndex + 1}. ${q.question}</h3>
            <div class="d-flex flex-column">${optionsHtml}</div>
        `;

        document.querySelectorAll('.quiz-opt').forEach(btn => {
            btn.addEventListener('click', function() {
                const selected = parseInt(this.getAttribute('data-idx'));
                if (selected === q.answer) {
                    score++;
                }
                currentQuestionIndex++;
                showQuestion();
            });
        });
    }

    async function finishQuiz() {
        progressBar.style.width = '100%';
        progressBar.textContent = '100%';
        progressBar.setAttribute('aria-valuenow', 100);

        quizContainer.innerHTML = `<p class="mb-0">Quiz Completed! Your score: ${score} / ${quizData.length}</p>`;
        
        if (score === quizData.length && score > 0) {
            confettiContainer.classList.remove('d-none');
            confettiContainer.classList.add('celebrate');
        }

        // Save to leaderboard
        try {
            await fetch('/api/leaderboard', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ score })
            });
            loadLeaderboard();
        } catch (e) {
            console.error(e);
        }
    }

    // ---- Leaderboard Logic ----
    async function loadLeaderboard() {
        const list = document.getElementById('leaderboardList');
        try {
            const res = await fetch('/api/leaderboard');
            const data = await res.json();
            
            if (data.scores && data.scores.length > 0) {
                list.innerHTML = '';
                data.scores.forEach((s, i) => {
                    list.innerHTML += `<li class="list-group-item d-flex justify-content-between align-items-center">
                        User ${i+1}
                        <span class="badge bg-primary rounded-pill">${s.score} pts</span>
                    </li>`;
                });
            } else {
                list.innerHTML = '<li class="list-group-item text-muted">No scores yet.</li>';
            }
        } catch (e) {
            list.innerHTML = '<li class="list-group-item text-muted">Failed to load scores.</li>';
        }
    }

    // Load initial leaderboard
    loadLeaderboard();

    // ---- Language Toggle (Stub for Translate API via Frontend) ----
    const langToggle = document.getElementById('langToggle');
    langToggle.addEventListener('click', () => {
        alert("Translate API integration would translate the page dynamically here.");
    });
});
