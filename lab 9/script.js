
const API_URL = "https://jsonplaceholder.typicode.com";

const albumsContainer = document.getElementById("albums");
const galleryContainer = document.getElementById("gallery");
const statusContainer = document.getElementById("status");
const paginationContainer = document.getElementById("pagination");
const galleryTitle = document.getElementById("gallery-title");

const PHOTOS_PER_PAGE = 12;

let currentAlbum = null;
let currentPage = 1;
let photos = [];

function showStatus(message, type = "") {
    statusContainer.replaceChildren();

    const text = document.createElement("span");
    text.textContent = message;
    statusContainer.className = "status " + type;
    statusContainer.appendChild(text);
}

function showRetryButton(callback) {
    const button = document.createElement("button");

    button.textContent = "Повторить";
    button.className = "retry-btn";
    button.addEventListener("click", callback);

    statusContainer.appendChild(button);
}

async function loadAlbums() {
    albumsContainer.textContent = "Загрузка альбомов...";

    try {
        const response = await fetch(`${API_URL}/albums`);

        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }

        const albums = await response.json();

        albumsContainer.replaceChildren();

        albums.forEach(album => {
            const button = document.createElement("button");

            button.className = "album-btn";
            button.textContent = album.title;

            button.addEventListener("click", () => {
                document.querySelectorAll(".album-btn")
                    .forEach(btn => btn.classList.remove("active"));

                button.classList.add("active");

                currentAlbum = album.id;
                currentPage = 1;

                loadPhotos();
            });

            albumsContainer.appendChild(button);
        });

    } catch (error) {
        albumsContainer.replaceChildren();

        const message = document.createElement("p");
        message.textContent = "Не удалось загрузить альбомы.";
        albumsContainer.appendChild(message);

        const retry = document.createElement("button");
        retry.textContent = "Повторить";
        retry.className = "retry-btn";
        retry.addEventListener("click", loadAlbums);

        albumsContainer.appendChild(retry);

        console.error(error);
    }
}

async function loadPhotos() {
    if (currentAlbum === null) return;

    galleryContainer.replaceChildren();
    paginationContainer.replaceChildren();

    galleryTitle.textContent = `Альбом №${currentAlbum}`;

    showStatus("Загрузка фотографий...", "loading");

    try {
        const response = await fetch(
            `${API_URL}/albums/${currentAlbum}/photos`
        );

        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Некорректный формат данных");
        }

        photos = data;
        currentPage = 1;

        if (photos.length === 0) {
            showStatus("В этом альбоме нет фотографий.", "success");
            return;
        }

        showStatus(
            `Успех! Загружено фотографий: ${photos.length}`,
            "success"
        );

        renderPhotos();
        renderPagination();

    } catch (error) {
        console.error(error);

        showStatus(
            `Ошибка загрузки: ${error.message}`,
            "error"
        );

        showRetryButton(loadPhotos);
    }
}

function renderPhotos() {
    galleryContainer.replaceChildren();

    const start = (currentPage - 1) * PHOTOS_PER_PAGE;
    const end = start + PHOTOS_PER_PAGE;

    const pagePhotos = photos.slice(start, end);

    pagePhotos.forEach(photo => {
        const card = document.createElement("article");
        card.className = "photo-card";

        const image = document.createElement("img");
        image.src = photo.thumbnailUrl;
        image.alt = photo.title;
        image.loading = "lazy";

        const title = document.createElement("p");
        title.textContent = photo.title;

        card.appendChild(image);
        card.appendChild(title);

        galleryContainer.appendChild(card);
    });
}

function renderPagination() {
    paginationContainer.replaceChildren();

    const totalPages = Math.ceil(photos.length / PHOTOS_PER_PAGE);

    const previousButton = document.createElement("button");
    previousButton.textContent = "Назад";
    previousButton.disabled = currentPage === 1;

    previousButton.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            renderPhotos();
            renderPagination();
        }
    });

    const pageInfo = document.createElement("span");
    pageInfo.textContent = `Страница ${currentPage} из ${totalPages}`;

    const nextButton = document.createElement("button");
    nextButton.textContent = "Вперед";
    nextButton.disabled = currentPage === totalPages;

    nextButton.addEventListener("click", () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderPhotos();
            renderPagination();
        }
    });

    paginationContainer.append(
        previousButton,
        pageInfo,
        nextButton
    );
}

loadAlbums();
