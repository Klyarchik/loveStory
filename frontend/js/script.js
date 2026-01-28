document.addEventListener('DOMContentLoaded', function() {
    // 1. Генерация лепестков
    function createPetals() {
        const container = document.getElementById('petals-container');
        const petalCount = 50;
        
        for (let i = 0; i < petalCount; i++) {
            const petal = document.createElement('div');
            petal.className = 'petal';
            
            // Случайные параметры
            const left = Math.random() * 100;
            const size = Math.random() * 10 + 10;
            const opacity = Math.random() * 0.5 + 0.3;
            const rotation = Math.random() * 360;
            const duration = Math.random() * 10 + 10;
            const delay = Math.random() * 5;
            
            // Случайный цвет из палитры
            const colors = ['#FFE4E6', '#E6E6FA', '#D8A7B1', '#B5C2B7'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            // Применяем стили
            petal.style.left = `${left}vw`;
            petal.style.width = `${size}px`;
            petal.style.height = `${size}px`;
            petal.style.opacity = opacity;
            petal.style.backgroundColor = color;
            petal.style.transform = `rotate(${rotation}deg)`;
            petal.style.animation = `fall ${duration}s linear ${delay}s infinite`;
            
            // Добавляем анимацию падения
            const style = document.createElement('style');
            style.textContent = `
                @keyframes fall {
                    0% {
                        transform: translateY(-10px) rotate(${rotation}deg);
                        opacity: ${opacity};
                    }
                    100% {
                        transform: translateY(100vh) rotate(${rotation + 360}deg);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
            
            container.appendChild(petal);
        }
    }
    
    // 2. Заполнение таймлайна
    function renderTimeline() {
        const timeline = document.querySelector('.timeline');
        
        albumData.forEach((item, index) => {
            const timelineItem = document.createElement('div');
            timelineItem.className = `timeline-item ${index % 2 === 0 ? 'left' : 'right'}`;
            
            timelineItem.innerHTML = `
                <div class="timeline-content">
                    <div class="timeline-date">${item.date}</div>
                    <h3 class="timeline-title">${item.title}</h3>
                    <p>${item.description}</p>
                    ${item.url ? `<div class="media-container">
                        <img src="${item.url}" alt="${item.title}" class="timeline-media">
                    </div>` : ''}
                </div>
            `;
            
            timeline.appendChild(timelineItem);
        });
    }
    
    // 3. Система вкладок
    function initTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');
        
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Убираем активные классы
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                // Активируем выбранную вкладку
                btn.classList.add('active');
                const tabId = btn.getAttribute('data-tab');
                document.getElementById(`${tabId}-tab`).classList.add('active');
                
                // Если активировали пазл - инициализируем его
                if (tabId === 'puzzle') {
                    initPuzzle();
                }
            });
        });
    }
    
    // 4. Инициализация пазла (упрощенная версия)
    let puzzlePieces = [];
    let startTime = null;

    function initPuzzle() {
        const grid = document.getElementById('puzzle-grid');
        grid.innerHTML = '';
        puzzlePieces = [];
        
        // Создаем 16 кусочков (4x4)
        for (let i = 0; i < 16; i++) {
            const piece = document.createElement('div');
            piece.className = 'puzzle-piece';
            piece.draggable = true;
            
            // Позиция в сетке
            const row = Math.floor(i / 4);
            const col = i % 4;
            
            // Фоновая позиция для спрайта
            piece.style.backgroundImage = `url('${puzzleImage}')`;
            piece.style.backgroundPosition = `-${col * 125}px -${row * 125}px`;
            piece.style.backgroundSize = '500px 500px';
            piece.style.gridArea = `${row + 1} / ${col + 1} / ${row + 2} / ${col + 2}`;
            
            piece.dataset.correctPosition = i;
            piece.dataset.currentPosition = i;
            piece.dataset.originalIndex = i; // Добавляем для отслеживания
            
            // События перетаскивания
            piece.addEventListener('dragstart', dragStart);
            piece.addEventListener('dragover', dragOver);
            piece.addEventListener('drop', drop);
            
            grid.appendChild(piece);
            puzzlePieces.push(piece);
        }
        
        // Кнопки
        document.getElementById('shuffle-btn').addEventListener('click', shufflePuzzle);
        document.getElementById('hint-btn').addEventListener('click', showHint);
    }

    function dragStart(e) {
        e.dataTransfer.setData('text/plain', this.dataset.currentPosition);
    }

    function dragOver(e) {
        e.preventDefault();
    }

    function drop(e) {
        e.preventDefault();
        const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
        const toIndex = parseInt(this.dataset.currentPosition);
        
        // Если пытаемся перетащить на себя - ничего не делаем
        if (fromIndex === toIndex) return;
        
        // Меняем местами
        swapPieces(fromIndex, toIndex);
        checkPuzzleComplete();
    }

    function swapPieces(fromIndex, toIndex) {
        // Находим элементы по их текущим позициям
        const piece1 = puzzlePieces.find(p => parseInt(p.dataset.currentPosition) === fromIndex);
        const piece2 = puzzlePieces.find(p => parseInt(p.dataset.currentPosition) === toIndex);
        
        if (!piece1 || !piece2) return;
        
        // Меняем позиции в сетке
        const tempGridArea = piece1.style.gridArea;
        piece1.style.gridArea = piece2.style.gridArea;
        piece2.style.gridArea = tempGridArea;
        
        // Обновляем текущие позиции
        piece1.dataset.currentPosition = toIndex;
        piece2.dataset.currentPosition = fromIndex;
    }

    function shufflePuzzle() {
        // Собираем все текущие позиции
        const positions = puzzlePieces.map(p => parseInt(p.dataset.currentPosition));
        
        // Перемешиваем позиции
        for (let i = positions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [positions[i], positions[j]] = [positions[j], positions[i]];
        }
        
        // Применяем новые позиции
        puzzlePieces.forEach((piece, index) => {
            const newPosition = positions[index];
            piece.dataset.currentPosition = newPosition;
            
            // Вычисляем новую позицию в сетке
            const row = Math.floor(newPosition / 4);
            const col = newPosition % 4;
            piece.style.gridArea = `${row + 1} / ${col + 1} / ${row + 2} / ${col + 2}`;
        });
        
        startTime = Date.now();
    }

    function showHint() {
        // Подсвечиваем правильные кусочки на 2 секунды
        puzzlePieces.forEach(piece => {
            const currentPos = parseInt(piece.dataset.currentPosition);
            const correctPos = parseInt(piece.dataset.correctPosition);
            if (currentPos === correctPos) {
                piece.style.boxShadow = '0 0 0 3px #4CAF50';
                setTimeout(() => {
                    piece.style.boxShadow = '';
                }, 2000);
            }
        });
    }

    function checkPuzzleComplete() {
        const isComplete = puzzlePieces.every((piece) => {
            const currentPos = parseInt(piece.dataset.currentPosition);
            const correctPos = parseInt(piece.dataset.correctPosition);
            return currentPos === correctPos;
        });
        
        if (isComplete) {
            alert('Умничка! Ты собрала пазл! Горжусь тобой❤️‍🩹');
        }
    }
    
    // 5. Инициализация теста
    function initQuiz() {
        const container = document.getElementById('quiz-questions');
        
        quizData.forEach((q, index) => {
            const questionDiv = document.createElement('div');
            questionDiv.className = 'quiz-question';
            questionDiv.innerHTML = `
                <h3>${index + 1}. ${q.question}</h3>
                <div class="options">
                    ${q.options.map((opt, optIndex) => `
                        <label>
                            <input type="radio" name="q${index}" value="${optIndex}">
                            ${opt}
                        </label><br/>
                    `).join('')}
                </div>
            `;
            container.appendChild(questionDiv);
        });
        
        document.getElementById('submit-quiz').addEventListener('click', checkQuiz);
    }
    
    function checkQuiz() {
        let correct = 0;
        const results = [];
        
        quizData.forEach((q, index) => {
            const selected = document.querySelector(`input[name="q${index}"]:checked`);
            if (selected && parseInt(selected.value) === q.correct) {
                correct++;
                results.push(`✓ Вопрос ${index + 1}: правильно! ${q.explanation}`);
            } else {
                results.push(`✗ Вопрос ${index + 1}: не совсем. ${q.explanation}`);
            }
        });
        
        const resultDiv = document.getElementById('quiz-result');
        resultDiv.innerHTML = `
            <h3>Результат: ${correct} из ${quizData.length}</h3>
            <div class="results-details">
                ${results.map(r => `<p>${r}</p>`).join('')}
            </div>
            ${correct === quizData.length ? 
                '<p class="perfect">Ты знаешь всё о нас! Я так счастлив быть с тобой! 💖</p>' : 
                '<p>Но это не главное. Главное - то, что мы вместе.</p>'}
        `;
        resultDiv.style.display = 'block';
    }
    
    // 6. Плавная прокрутка
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }
    
    // 7. Управление фоновой музыкой
    function initBackgroundMusic() {
        const audio = document.getElementById('background-music');
        const musicBtn = document.getElementById('music-toggle');
        
        if (!audio || !musicBtn) return;
        
        // Попытка автоматического воспроизведения
        audio.volume = 0.3; // Установите громкость 30%
        
        const playPromise = audio.play();
        
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                // Автовоспроизведение заблокировано браузером
                console.log("Автовоспроизведение заблокировано. Пользователь должен кликнуть для запуска музыки.");
                musicBtn.style.display = 'flex';
                musicBtn.classList.add('muted');
                musicBtn.querySelector('i').className = 'fas fa-volume-mute';
            });
        }
        
        // Обработчик клика по кнопке музыки
        musicBtn.addEventListener('click', function() {
            if (audio.paused) {
                audio.play();
                this.classList.remove('muted');
                this.querySelector('i').className = 'fas fa-volume-up';
            } else {
                audio.pause();
                this.classList.add('muted');
                this.querySelector('i').className = 'fas fa-volume-mute';
            }
        });
        
        // Автоматическое включение музыки при первом клике на страницу
        document.body.addEventListener('click', function initMusicOnFirstClick() {
            if (audio.paused) {
                audio.play().catch(e => console.log("Не удалось воспроизвести музыку:", e));
                musicBtn.classList.remove('muted');
                musicBtn.querySelector('i').className = 'fas fa-volume-up';
            }
            // Удаляем обработчик после первого клика
            document.body.removeEventListener('click', initMusicOnFirstClick);
        }, { once: true });
    }

    // Инициализация всего
    createPetals();
    renderTimeline();
    initTabs();
    initPuzzle();
    initQuiz();
    initSmoothScroll();
    initBackgroundMusic();
    
    // Автоматически показываем первую вкладку (пазл)
    document.querySelector('[data-tab="puzzle"]').click();
});