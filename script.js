class Todo {
    constructor() {
        this.tasks = [];  // tablica wszystkich zadań
        this.term = '';   // fraza wyszukiwana
        this.editingIndex = -1;  // indeks edytowanego zadania (-1 = nic nie jest edytowane)

        // czytaj zadania z LocalStorage przy starcie
        this.loadFromStorage();

        // podłącz eventy do elementów HTML
        this.attachEvents();

        // narysuj listę
        this.draw();
    }

    // podłączenie eventów do elementów HTML
    attachEvents() {
        // przycisk dodawania
        document.getElementById('addBtn').addEventListener('click', () => {
            this.addTask();
        });

        // enter w polu zadania
        document.getElementById('taskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });

        // wyszukiwarka
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.term = e.target.value;
            this.draw();
        });

        // kliknięcie poza edytowaną pozycję - zakończ edycję
        document.addEventListener('click', (e) => {
            const clickedInsideEditedItem = e.target.closest('.task-item.editing');
            if (!clickedInsideEditedItem && this.editingIndex !== -1) {
                this.saveEdit();
            }
        });
    }

    // ucieczka znaków specjalnych RegExp
    escapeRegExp(s) {
        return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    // walidacja nowego zadania
    validateTask(title, date) {
        let errors = { title: '', date: '' };
        let isValid = true;

        // walidacja tytułu
        if (title.length < 3) {
            errors.title = 'Zadanie musi mieć minimum 3 znaki!';
            isValid = false;
        } else if (title.length > 255) {
            errors.title = 'Zadanie może mieć maksymalnie 255 znaków!';
            isValid = false;
        }

        // walidacja daty (jeśli podana)
        if (date) {
            const selectedDate = new Date(date);
            const today = new Date();
            today.setHours(0, 0, 0, 0); // zeruj godziny dla porównania dat

            if (selectedDate <= today) {
                errors.date = 'Data musi być w przyszłości.';
                isValid = false;
            }
        }

        return { isValid, errors };
    }

    // dodawanie nowego zadania
    addTask() {
        const titleInput = document.getElementById('taskInput');
        const dateInput = document.getElementById('dateInput');
        const title = titleInput.value.trim();
        const date = dateInput.value;

        // wyczyść poprzednie błędy
        document.getElementById('taskError').textContent = '';
        document.getElementById('dateError').textContent = '';

        // walidacja
        const validation = this.validateTask(title, date);

        if (!validation.isValid) {
            document.getElementById('taskError').textContent = validation.errors.title;
            document.getElementById('dateError').textContent = validation.errors.date;
            return;
        }

        // dodaj zadanie do tablicy
        this.tasks.push({
            title: title,
            date: date,
            id: Date.now()  // proste ID na podstawie czasu
        });

        // wyczyść pola
        titleInput.value = '';
        dateInput.value = '';

        // zapisz do LocalStorage
        this.saveToStorage();

        // przerysuj listę
        this.draw();
    }

    // usuwanie zadania
    removeTask(index) {
        if (confirm('Czy na pewno chcesz usunąć to zadanie?')) {
            this.tasks.splice(index, 1);
            this.saveToStorage();
            this.draw();
        }
    }

    // rozpoczęcie edycji zadania
    startEdit(index) {
        this.editingIndex = index;
        this.draw();
    }

    // zapisanie edycji
    saveEdit() {
        if (this.editingIndex === -1) return;

        const titleInput = document.querySelector('.edit-input');
        const dateInput = document.querySelector('.edit-date');

        if (titleInput && dateInput) {
            const newTitle = titleInput.value.trim();
            const newDate = dateInput.value;

            // walidacja
            const validation = this.validateTask(newTitle, newDate);

            if (validation.isValid) {
                this.tasks[this.editingIndex].title = newTitle;
                this.tasks[this.editingIndex].date = newDate;
                this.editingIndex = -1;
                this.saveToStorage();
                this.draw();
            } else {
                alert(validation.errors.title || validation.errors.date);
            }
        }
    }

    // pobieranie przefiltrowanych zadań
    getFilteredTasks() {
        // jeśli wyszukiwarka jest pusta lub ma mniej niż 2 znaki, pokaż wszystko
        if (this.term.length < 2) {
            return this.tasks;
        }

        // filtruj zadania zawierające wyszukiwaną frazę
        return this.tasks.filter(task =>
            task.title.toLowerCase().includes(this.term.toLowerCase())
        );
    }

    // podświetlanie wyszukiwanej frazy
    highlightTerm(text) {
        if (this.term.length < 2) {
            return text;
        }

        // znajdź wszystkie wystąpienia frazy
        const regex = new RegExp(`(${this.escapeRegExp(this.term)})`, 'gi');
        return text.replace(regex, '<span class="highlight">$1</span>');
    }

    // rysowanie listy
    draw() {
        const taskList = document.getElementById('taskList');
        taskList.innerHTML = '';  // wyczyść obecną listę

        const filteredTasks = this.getFilteredTasks();

        // jeśli brak zadań
        if (filteredTasks.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = this.term.length >= 2
                ? '🔍 Nie znaleziono zadań pasujących do wyszukiwania'
                : '📭 Brak zadań do wyświetlenia';
            emptyMessage.style.textAlign = 'center';
            emptyMessage.style.padding = '20px';
            emptyMessage.style.color = '#999';
            taskList.appendChild(emptyMessage);
            return;
        }

        // renderuj każde zadanie
        filteredTasks.forEach((task) => {
            const originalIndex = this.tasks.indexOf(task);
            const li = document.createElement('li');
            li.className = 'task-item';

            // jeśli to zadanie jest edytowane
            if (originalIndex === this.editingIndex) {
                li.classList.add('editing'); // DODAJ TO
                const editDiv = document.createElement('div');
                editDiv.className = 'task-content';
                editDiv.style.flex = '1';

                editDiv.innerHTML = `
                    <input type="text" class="edit-input" value="${task.title}">
                    <input type="date" class="edit-date" value="${task.date || ''}">
                `;

                li.appendChild(editDiv);

                // przycisk usuń (nawet podczas edycji)
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-btn';
                deleteBtn.textContent = '🗑️ Usuń';
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.removeTask(originalIndex);
                });

                li.appendChild(deleteBtn);
            } else {
                // normalne wyświetlanie zadania
                const contentDiv = document.createElement('div');
                contentDiv.className = 'task-content';

                const titleDiv = document.createElement('div');
                titleDiv.className = 'task-title';
                titleDiv.innerHTML = this.highlightTerm(task.title);

                contentDiv.appendChild(titleDiv);

                if (task.date) {
                    const dateDiv = document.createElement('div');
                    dateDiv.className = 'task-date';
                    dateDiv.textContent = `📅 Termin: ${task.date}`;
                    contentDiv.appendChild(dateDiv);
                }

                // kliknięcie w zadanie rozpoczyna edycję
                contentDiv.addEventListener('click', (e) => {
                    e.stopPropagation(); // zatrzymaj propagację do document handlera
                    this.startEdit(originalIndex);
                });

                li.appendChild(contentDiv);

                // przycisk usuń
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-btn';
                deleteBtn.textContent = '🗑️ Usuń';
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.removeTask(originalIndex);
                });

                li.appendChild(deleteBtn);
            }

            taskList.appendChild(li);
        });
    }

    // zapis do LocalStorage
    saveToStorage() {
        localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
    }

    // odczyt z LocalStorage
    loadFromStorage() {
        const saved = localStorage.getItem('todoTasks');
        if (saved) {
            this.tasks = JSON.parse(saved);
        }
    }
}

// inicjalizacja aplikacji po załadowaniu strony
document.addEventListener('DOMContentLoaded', () => {
    const todo = new Todo();
});