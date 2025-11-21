// zmienne globalne
let map;
let currentMarker;
let puzzlePieces = [];
let correctPositions = 0;
const PUZZLE_SIZE = 4; // siatka 4x4
const PIECE_SIZE = 100; // rozmiar każdego puzzla w pikselach

// inicjalizacja po załadowaniu strony
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    initEventListeners();
    requestNotificationPermission();
    createPuzzleGrid();
});

// inicjalizacja mapy
function initMap() {
    // domyślne współrzędne - Warszawa
    const defaultLat = 52.2297;
    const defaultLng = 21.0122;

    // stworzenie mapy
    map = L.map('map').setView([defaultLat, defaultLng], 13);

    // otworzenie OpenStreet
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        crossOrigin: true
    }).addTo(map);

    setTimeout(() => {
        map.invalidateSize();
    }, 100);
}

// inicjalizacja event listeners
function initEventListeners() {
    // pobierz aktualną lokalizację
    document.getElementById('getLocationBtn').addEventListener('click', getCurrentLocation);

    // zapisz mapę
    document.getElementById('saveMapBtn').addEventListener('click', saveMapAsRaster);
}

// pozwolenie na powiadomienia
function requestNotificationPermission() {
    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }
}

// pobranie obecnej lokalizacji
function getCurrentLocation() {
    const coordsDiv = document.getElementById('coordinates');

    if (!navigator.geolocation) {
        coordsDiv.textContent = 'Geolocation not supported';
        return;
    }

    coordsDiv.textContent = 'Getting location...';

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            // wyświetlanie wspórzędnych
            coordsDiv.textContent = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;

            // usuń poprzedni marker
            if (currentMarker) {
                map.removeLayer(currentMarker);
            }

            // dodaj nowy marker
            currentMarker = L.marker([lat, lng]).addTo(map)
                .bindPopup('Your location')
                .openPopup();

            // centrowanie mapy
            map.setView([lat, lng], 15);
        },
        (error) => {
            let message = 'Location error: ';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    message += 'Permission denied';
                    break;
                case error.POSITION_UNAVAILABLE:
                    message += 'Position unavailable';
                    break;
                case error.TIMEOUT:
                    message += 'Timeout';
                    break;
                default:
                    message += 'Unknown error';
            }
            coordsDiv.textContent = message;
            console.error('Geolocation error:', error);
        },
        {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
        }
    );
}

// zapisz mapę jako obrazek rastrowy
function saveMapAsRaster() {
    const saveBtn = document.getElementById('saveMapBtn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Generating...';

    // użycie leaflet-image do eksportu mapy
    leafletImage(map, function(err, canvas) {
        if (err) {
            console.error('Map export error:', err);
            saveBtn.disabled = false;
            saveBtn.textContent = 'Generate Puzzle';
            return;
        }

        // transformacja do odpowiedniego rozmiaru
        const outputCanvas = document.getElementById('mapCanvas');
        const ctx = outputCanvas.getContext('2d');

        // rozmiar ustawiony na 400x400 (4x4 * 100px)
        outputCanvas.width = PUZZLE_SIZE * PIECE_SIZE;
        outputCanvas.height = PUZZLE_SIZE * PIECE_SIZE;

        // obrazek jako kwadrat
        const sourceSize = Math.min(canvas.width, canvas.height);
        const sourceX = (canvas.width - sourceSize) / 2;
        const sourceY = (canvas.height - sourceSize) / 2;

        ctx.drawImage(
            canvas,
            sourceX, sourceY, sourceSize, sourceSize,
            0, 0, outputCanvas.width, outputCanvas.height
        );

        const grid = document.getElementById('puzzleGrid');
        grid.classList.remove('winner');
        createPuzzleGrid();

        // tworzenie puzzli
        createPuzzlePieces(outputCanvas);

        saveBtn.disabled = false;
        saveBtn.textContent = 'Generate Puzzle';
    });
}

// tworzenie siatki puzzli (miejsca docelowe)
function createPuzzleGrid() {
    const grid = document.getElementById('puzzleGrid');
    grid.innerHTML = '';

    for (let row = 0; row < PUZZLE_SIZE; row++) {
        for (let col = 0; col < PUZZLE_SIZE; col++) {
            const slot = document.createElement('div');
            slot.className = 'puzzle-slot';
            slot.dataset.row = row;
            slot.dataset.col = col;
            slot.dataset.position = `${row}-${col}`;

            // dodanie obsługi zdarzeń drag & drop dla pól siatki
            slot.addEventListener('dragover', handleDragOver);
            slot.addEventListener('drop', handleDrop);
            slot.addEventListener('dragleave', handleDragLeave);

            grid.appendChild(slot);
        }
    }
}

// utworzenie puzzli z obrazka
function createPuzzlePieces(canvas) {
    const piecesContainer = document.getElementById('puzzlePieces');
    piecesContainer.innerHTML = '';
    puzzlePieces = [];
    correctPositions = 0;

    // utworzenie elementów
    for (let row = 0; row < PUZZLE_SIZE; row++) {
        for (let col = 0; col < PUZZLE_SIZE; col++) {
            const piece = createPuzzlePiece(canvas, row, col);
            puzzlePieces.push(piece);
        }
    }

    // tasowanie elementów
    shuffleArray(puzzlePieces);

    // dodawanie elementów do kontenera
    puzzlePieces.forEach(piece => {
        piecesContainer.appendChild(piece);
    });
}

// tworzenie pojedynczych elementów
function createPuzzlePiece(canvas, row, col) {
    const piece = document.createElement('div');
    piece.className = 'puzzle-piece';
    piece.draggable = true;
    piece.dataset.row = row;
    piece.dataset.col = col;
    piece.dataset.position = `${row}-${col}`;

    // ustawienie tła – wycinek z canvasa
    const dataUrl = canvas.toDataURL();
    piece.style.backgroundImage = `url(${dataUrl})`;
    piece.style.backgroundPosition = `-${col * PIECE_SIZE}px -${row * PIECE_SIZE}px`;

    // dodanie obsługi zdarzeń przeciągania
    piece.addEventListener('dragstart', handleDragStart);
    piece.addEventListener('dragend', handleDragEnd);

    return piece;
}

// mieszanie tablicy (algorytm Fishera-Yatesa)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// funkcje obsługujące mechanizm drag & drop
let draggedPiece = null;

function handleDragStart(e) {
    draggedPiece = e.target;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.innerHTML);
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    draggedPiece = null;
}

function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('over');
    return false;
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('over');
}

function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }

    e.currentTarget.classList.remove('over');

    // sprawdź czy slot jest pusty
    if (e.currentTarget.children.length === 0 && draggedPiece) {
        // przesuń element na puste miejsce
        e.currentTarget.appendChild(draggedPiece);

        // sprawdź czy element jest na prawidłowym miejscu
        checkPiecePosition(draggedPiece, e.currentTarget);
    }

    return false;
}

// sprawdzanie czy puzzle są na prawidłowym miejscu
function checkPiecePosition(piece, slot) {
    const piecePosition = piece.dataset.position;
    const slotPosition = slot.dataset.position;

    if (piecePosition === slotPosition) {
        piece.classList.add('correct');
        piece.draggable = false;
        slot.classList.add('occupied');
        correctPositions++;

        console.log(`Correct placement! ${correctPositions}/${PUZZLE_SIZE * PUZZLE_SIZE}`);

        // sprawdzenie czy wszystkie puzzle są na prawidłowym miejscu
        if (correctPositions === PUZZLE_SIZE * PUZZLE_SIZE) {
            handleWin();
        }
    } else {
        // pozwolenie na ponowne przeciągnięcie puzzla (w przypadku nieprawidłowej pozycji)
        piece.addEventListener('dragstart', handleDragStart);
        piece.addEventListener('dragend', handleDragEnd);
    }
}

// w przypadku wygranej
function handleWin() {
    console.log('Puzzle completed!');

    // animacja wygranej
    const grid = document.getElementById('puzzleGrid');
    grid.classList.add('winner');

    // wyświetlenie wiadomości
    const winMessage = document.createElement('div');
    winMessage.className = 'win-message';
    winMessage.textContent = 'Puzzle Completed';
    document.body.appendChild(winMessage);

    setTimeout(() => {
        winMessage.remove();
        grid.classList.remove('winner');
    }, 3000);

    // wysłanie powiadomienia
    if (Notification.permission === "granted") {
        const notification = new Notification("Puzzle Completed!", {
            body: "Congratulations! You've completed the puzzle!",
            icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E✓%3C/text%3E%3C/svg%3E",
            requireInteraction: false,
            silent: false
        });

        // automatyczne zamknięcie po 5 sekundach
        setTimeout(() => notification.close(), 5000);
    }
}

// możliwość ponownego wrzucenia elementów do kontenera
document.addEventListener('DOMContentLoaded', function() {
    const piecesContainer = document.getElementById('puzzlePieces');

    piecesContainer.addEventListener('dragover', function(e) {
        if (e.preventDefault) {
            e.preventDefault();
        }
        e.dataTransfer.dropEffect = 'move';
        return false;
    });

    piecesContainer.addEventListener('drop', function(e) {
        if (e.stopPropagation) {
            e.stopPropagation();
        }

        if (draggedPiece && !draggedPiece.classList.contains('correct')) {
            this.appendChild(draggedPiece);

            draggedPiece.draggable = true;

            // usunięcie klasy "zajęte" z poprzedniego pola
            const previousSlot = draggedPiece.parentElement;
            if (previousSlot && previousSlot.classList.contains('puzzle-slot')) {
                previousSlot.classList.remove('occupied');
            }
        }

        return false;
    });
});

// obsługa zmiany rozmiaru okna przeglądarki
window.addEventListener('resize', function() {
    if (map) {
        map.invalidateSize();
    }
});