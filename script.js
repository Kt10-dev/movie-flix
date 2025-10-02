// ========================================
//    CORRECTED SCRIPT.JS - FINAL VERSION
// ========================================

const API_KEY = "43632620fdc2ed7a0100b4e917164523";
const BASE_URL = "https://api.themoviedb.org/3";
const POPULAR_MOVIES_URL = `${BASE_URL}/movie/popular?api_key=${API_KEY}`;
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
const SEARCH_URL = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=`;

// HTML Elements
const mainContent = document.getElementById("main-content");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modal-body");
const closeBtn = document.querySelector(".close-btn");

// --- Function to Display Movies ---
function displayMovies(movies) {
  mainContent.innerHTML = "";
  if (movies.length === 0) {
    mainContent.innerHTML = `<p class="no-results">No movies found.</p>`;
    return;
  }
  movies.forEach((movie) => {
    const { id, title, poster_path, vote_average } = movie;
    const movieCard = document.createElement("div");
    movieCard.classList.add("movie-card");
    movieCard.dataset.movieId = id; // Store movie ID for later
    movieCard.innerHTML = `
            <img src="${
              poster_path
                ? IMAGE_BASE_URL + poster_path
                : "http://via.placeholder.com/500x750"
            }" alt="${title}">
            <div class="movie-info">
                <h3>${title}</h3>
                <span class="rating ${getRatingColor(
                  vote_average
                )}">${vote_average.toFixed(1)}</span>
            </div>
        `;
    mainContent.appendChild(movieCard);
  });
}

// --- Helper function for rating color ---
function getRatingColor(rating) {
  if (rating >= 8) return "green";
  if (rating >= 5) return "orange";
  return "red";
}

// --- Generic function to fetch movies from a URL ---
async function getMovies(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    const data = await response.json();
    displayMovies(data.results);
  } catch (error) {
    console.error("Error fetching movies:", error);
    mainContent.innerHTML = `<p class="no-results">Failed to load movies. Please try again later.</p>`;
  }
}

// --- Initial Load ---
getMovies(POPULAR_MOVIES_URL);

// --- Search Functionality ---
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const searchTerm = searchInput.value;
  if (searchTerm && searchTerm !== "") {
    getMovies(SEARCH_URL + searchTerm);
    searchInput.value = "";
  } else {
    window.location.reload();
  }
});

// --- Modal/Popup Logic ---

// Open modal
mainContent.addEventListener("click", (e) => {
  const card = e.target.closest(".movie-card");
  if (card) {
    const movieId = card.dataset.movieId;
    openModalWithMovieDetails(movieId);
  }
});

async function openModalWithMovieDetails(movieId) {
  try {
    const detailsUrl = `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}`;
    const videosUrl = `${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}`;

    const [detailsResponse, videosResponse] = await Promise.all([
      fetch(detailsUrl),
      fetch(videosUrl),
    ]);
    const movieDetails = await detailsResponse.json();
    const movieVideos = await videosResponse.json();

    const trailer = movieVideos.results.find(
      (video) => video.type === "Trailer" && video.site === "YouTube"
    );
    const trailerHtml = trailer
      ? `<iframe src="https://www.youtube.com/embed/${trailer.key}" allowfullscreen></iframe>`
      : "<p>No trailer available.</p>";

    modalBody.innerHTML = `
            <h2>${movieDetails.title} (${new Date(
      movieDetails.release_date
    ).getFullYear()})</h2>
            <p><strong>Rating:</strong> ${movieDetails.vote_average.toFixed(
              1
            )} / 10</p>
            <p>${movieDetails.overview}</p>
            <br>
            ${trailerHtml}
        `;

    modal.style.display = "block";
  } catch (error) {
    console.error("Error fetching movie details:", error);
  }
}

// Close modal
closeBtn.addEventListener("click", () => {
  modal.style.display = "none";
  modalBody.innerHTML = ""; // Clear content to stop video
});
window.addEventListener("click", (e) => {
  if (e.target == modal) {
    modal.style.display = "none";
    modalBody.innerHTML = ""; // Clear content to stop video
  }
});
