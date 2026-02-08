const imageUpload = document.getElementById("imageUpload");
const resetButton = document.getElementById("resetPuzzle");
const boardGrid = document.getElementById("boardGrid");
const piecesTray = document.getElementById("piecesTray");
const progressText = document.getElementById("progressText");
const successOverlay = document.getElementById("successOverlay");
const playAgainButton = document.getElementById("playAgain");

const puzzleState = {
    size: 4,
    imageSrc: "",
    pieces: [],
    correctCount: 0,
};

const randomImages = [
    "assets/Navidad1.jpeg",
    "assets/Navidad2.jpeg",
    "assets/Navidad3.jpeg",
    "assets/Navidad4.jpeg",
    "assets/Navidad5.jpeg",
    "assets/Navidad6.jpeg",
    "assets/Boda.jpeg",
    "assets/Paseo.jpeg",
    "assets/Paseo1.jpeg",
    "assets/Viaje.jpeg",
];

const createSlots = (size) => {
    boardGrid.innerHTML = "";
    boardGrid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    for (let index = 0; index < size * size; index += 1) {
        const slot = document.createElement("div");
        slot.className = "board-slot";
        slot.dataset.index = String(index);
        slot.addEventListener("dragover", handleDragOver);
        slot.addEventListener("dragleave", handleDragLeave);
        slot.addEventListener("drop", handleDrop);
        boardGrid.appendChild(slot);
    }
};

const shufflePieces = (pieces) =>
    pieces
        .map((piece) => ({ piece, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ piece }) => piece);

const updateProgress = () => {
    progressText.textContent = `${puzzleState.correctCount}/${puzzleState.size * puzzleState.size
        } piezas correctas`;
};

const clearPieces = () => {
    piecesTray.innerHTML = "";
    puzzleState.pieces = [];
    puzzleState.correctCount = 0;
    successOverlay.classList.add("hidden");
};

const cropToSquare = (image) => {
    const side = Math.min(image.width, image.height);
    const offsetX = (image.width - side) / 2;
    const offsetY = (image.height - side) / 2;
    const canvas = document.createElement("canvas");
    canvas.width = side;
    canvas.height = side;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, offsetX, offsetY, side, side, 0, 0, side, side);
    return canvas;
};

const createPiecesFromImage = (source) => {
    const { size } = puzzleState;
    const pieceWidth = source.width / size;
    const pieceHeight = source.height / size;
    const pieces = [];

    for (let row = 0; row < size; row += 1) {
        for (let col = 0; col < size; col += 1) {
            const canvas = document.createElement("canvas");
            canvas.width = pieceWidth;
            canvas.height = pieceHeight;
            canvas.className = "puzzle-piece";
            canvas.style.width = "100%";
            canvas.style.height = "100%";
            canvas.draggable = true;
            canvas.dataset.index = String(row * size + col);
            const ctx = canvas.getContext("2d");
            ctx.drawImage(
                source,
                col * pieceWidth,
                row * pieceHeight,
                pieceWidth,
                pieceHeight,
                0,
                0,
                pieceWidth,
                pieceHeight
            );
            canvas.addEventListener("dragstart", handleDragStart);
            pieces.push(canvas);
        }
    }

    return pieces;
};

const loadPuzzle = (src) => {
    const image = new Image();
    image.onload = () => {
        clearPieces();
        createSlots(puzzleState.size);
        const squareImage = cropToSquare(image);
        const pieces = createPiecesFromImage(squareImage);
        puzzleState.pieces = shufflePieces(pieces);
        puzzleState.pieces.forEach((piece) => piecesTray.appendChild(piece));
        updateProgress();
    };
    image.src = src;
};

const pickRandomImage = () =>
    randomImages[Math.floor(Math.random() * randomImages.length)];

const handleDragStart = (event) => {
    const piece = event.target;
    if (piece.classList.contains("locked")) {
        event.preventDefault();
        return;
    }
    event.dataTransfer.setData("text/plain", piece.dataset.index);
    event.dataTransfer.effectAllowed = "move";
};

const handleDragOver = (event) => {
    event.preventDefault();
    event.currentTarget.classList.add("over");
};

const handleDragLeave = (event) => {
    event.currentTarget.classList.remove("over");
};

const handleDrop = (event) => {
    event.preventDefault();
    const slot = event.currentTarget;
    slot.classList.remove("over");
    const droppedIndex = event.dataTransfer.getData("text/plain");
    const piece = puzzleState.pieces.find(
        (item) => item.dataset.index === droppedIndex
    );

    if (!piece || slot.querySelector("canvas")) {
        return;
    }

    if (slot.dataset.index === droppedIndex) {
        slot.appendChild(piece);
        piece.classList.add("locked");
        slot.classList.add("correct");
        puzzleState.correctCount += 1;
        updateProgress();
        if (puzzleState.correctCount === puzzleState.size * puzzleState.size) {
            successOverlay.classList.remove("hidden");
        }
    } else {
        slot.animate(
            [
                { transform: "translateX(0px)" },
                { transform: "translateX(-6px)" },
                { transform: "translateX(6px)" },
                { transform: "translateX(0px)" },
            ],
            { duration: 220 }
        );
    }
};

imageUpload.addEventListener("change", (event) => {
    const [file] = event.target.files;
    if (!file) {
        return;
    }
    const reader = new FileReader();
    reader.onload = () => {
        puzzleState.imageSrc = reader.result;
        loadPuzzle(puzzleState.imageSrc);
    };
    reader.readAsDataURL(file);
});

resetButton.addEventListener("click", () => {
    puzzleState.imageSrc = pickRandomImage();
    loadPuzzle(puzzleState.imageSrc);
});

playAgainButton.addEventListener("click", () => {
    puzzleState.imageSrc = pickRandomImage();
    loadPuzzle(puzzleState.imageSrc);
});

puzzleState.imageSrc = pickRandomImage();
loadPuzzle(puzzleState.imageSrc);
