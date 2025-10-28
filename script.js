// TMDB API setup
const apiKey = "71df9a03d254555226fa3f7dd0e59a43";
const baseUrl = "https://api.themoviedb.org/3";
const imgBaseUrl = "https://image.tmdb.org/t/p/w500";

window.onload = function() {
  loadNowPlaying();
};


// Show Home Page
function showHome() {
  setActiveNav("home");
  document.getElementById('homeSection').style.display = 'block';
  document.getElementById('movieSection').style.display = 'none';
}


// Show Trending Movies
function showTrending() {
  setActiveNav("trending");
  document.getElementById('homeSection').style.display = 'none';
  document.getElementById('movieSection').style.display = 'block';

  fetch(`${baseUrl}/trending/movie/week?api_key=${apiKey}`)
    .then(res => res.json())
    .then(data => displayMovies(data.results))
    .catch(err => console.error(err));
}

// Search Movies
function searchMovies() {
  const query = document.getElementById('searchInput').value.trim();
  if(query === "") return;

  document.getElementById('homeSection').style.display = 'none';
  document.getElementById('movieSection').style.display = 'block';

  fetch(`${baseUrl}/search/movie?api_key=${apiKey}&query=${encodeURIComponent(query)}`)
    .then(res => res.json())
    .then(data => {
      if(data.results) displayMovies(data.results);
      else document.getElementById("movieResults").innerHTML = "<p class='text-center'>No movies found!</p>";
    })
    .catch(err => {
      console.error(err);
      document.getElementById("movieResults").innerHTML = "<p class='text-center text-danger'>Error searching movies.</p>";
    });
}

// Display Movies as Bootstrap Cards
function displayMovies(movies) {
  const container = document.getElementById("movieResults");
  container.innerHTML = "";

  let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");

  if (!movies || movies.length === 0) {
    container.innerHTML = "<p class='text-center'>No movies found!</p>";
    return;
  }

  movies.forEach(movie => {
    const poster = movie.poster_path 
      ? imgBaseUrl + movie.poster_path 
      : "https://via.placeholder.com/500x750?text=No+Image";

    const isFav = favorites.find(m => m.id === movie.id);

    const card = `
      <div class="col-md-3">
        <div class="card h-100 shadow-sm">
          <img src="${poster}" class="card-img-top" alt="${movie.title}">
          <div class="card-body">
            <h5 class="card-title">${movie.title}</h5>
            <p class="card-text text-truncate">${movie.overview || "No description available."}</p>
          </div>
          <div class="card-footer d-flex justify-content-between align-items-center">
            <i class="fa-heart fa-2x ${isFav ? "fa-solid text-danger" : "fa-regular"}" 
   style="cursor:pointer" 
   onclick="toggleFavorite(${movie.id}, this)"></i>

            <button class="btn btn-sm btn-primary" onclick="viewOnIMDb(${movie.id})">View IMDb</button>
          </div>
        </div>
      </div>
    `;
    container.innerHTML += card;
  });
}
function viewOnIMDb(movieId) {
  fetch(`${baseUrl}/movie/${movieId}/external_ids?api_key=${apiKey}`)
    .then(res => res.json())
    .then(data => {
      if (data.imdb_id) {
        window.open(`https://www.imdb.com/title/${data.imdb_id}`, "_blank");
      } else {
        alert("IMDb link not available for this movie.");
      }
    })
    .catch(err => console.error("Error fetching IMDb ID:", err));
}

function toggleFavorite(movieId, iconEl) {
  let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");

  const exists = favorites.find(m => m.id === movieId);

  if (exists) {
    // Remove from favorites
    favorites = favorites.filter(m => m.id !== movieId);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    iconEl.classList.remove("fa-solid", "text-danger");
    iconEl.classList.add("fa-regular");
  } else {
    // Fetch movie details and add to favorites
    fetch(`${baseUrl}/movie/${movieId}?api_key=${apiKey}`)
      .then(res => res.json())
      .then(movie => {
        favorites.push(movie);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        iconEl.classList.remove("fa-regular");
        iconEl.classList.add("fa-solid", "text-danger");
      })
      .catch(err => console.error("Error adding favorite:", err));
  }
}







// Add Movie to Favorites
function addFavorite(movie) {
  let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
  if(!favorites.find(m => m.id === movie.id)){
    favorites.push(movie);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    alert("Added to Favorites!");
  } else {
    alert("Already in Favorites!");
  }
}

// Show Favorites Page
// function showFavorites() {
//   document.getElementById('homeSection').style.display = 'none';
//   document.getElementById('movieSection').style.display = 'block';
//   displayFavorites();
// }

// Display Favorites
function displayFavorites() {
  const container = document.getElementById("movieResults");
  container.innerHTML = "";

  const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
  if (favorites.length === 0) {
    container.innerHTML = "<p class='text-center'>No favorite movies yet!</p>";
    return;
  }

  favorites.forEach(movie => {
    const poster = movie.poster_path
      ? imgBaseUrl + movie.poster_path
      : "https://via.placeholder.com/500x750?text=No+Image";

    // Fetch IMDB ID for each favorite movie
    fetch(`${baseUrl}/movie/${movie.id}/external_ids?api_key=${apiKey}`)
      .then(res => res.json())
      .then(ids => {
        const imdbUrl = ids.imdb_id
          ? `https://www.imdb.com/title/${ids.imdb_id}`
          : "#";

        const card = `
          <div class="col-md-3">
            <div class="card h-100 shadow-sm">
              <img src="${poster}" class="card-img-top" alt="${movie.title}">
              <div class="card-body">
                <h5 class="card-title">${movie.title}</h5>
              </div>
              <div class="card-footer d-flex justify-content-between align-items-center">
                <button class="btn btn-sm btn-danger" onclick='removeFavorite(${movie.id})'>Remove</button>
                <a href="${imdbUrl}" target="_blank" class="btn btn-sm btn-info">🎬 View IMDB</a>
              </div>
            </div>
          </div>
        `;

        container.innerHTML += card;
      });
  });
}
function loadNowPlaying() {
  document.getElementById('homeSection').style.display = 'block';
  document.getElementById('movieSection').style.display = 'none';

  fetch(`${baseUrl}/movie/now_playing?api_key=${apiKey}&language=en-US&page=1`)
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById("homeMovies");
      container.innerHTML = ""; // clear old

      if (!data.results || data.results.length === 0) {
        container.innerHTML = "<p class='text-center'>No movies found!</p>";
        return;
      }

      data.results.forEach(movie => {
        const poster = movie.poster_path 
          ? imgBaseUrl + movie.poster_path 
          : "https://via.placeholder.com/500x750?text=No+Image";

        let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
        const isFav = favorites.find(m => m.id === movie.id);

        const card = `
          <div class="col-md-3">
            <div class="card h-100 shadow-sm">
              <img src="${poster}" class="card-img-top" alt="${movie.title}">
              <div class="card-body">
                <h5 class="card-title">${movie.title}</h5>
                <p class="card-text text-truncate">${movie.overview || "No description available."}</p>
              </div>
              <div class="card-footer d-flex justify-content-between align-items-center">
                <i class="fa-heart fa-2x ${isFav ? "fa-solid text-danger" : "fa-regular"}" 
   style="cursor:pointer" 
   onclick="toggleFavorite(${movie.id}, this)"></i>

                <button class="btn btn-sm btn-primary" onclick="viewOnIMDb(${movie.id})">View IMDb</button>
              </div>
            </div>
          </div>
        `;
        container.innerHTML += card;
      });
    })
    .catch(err => console.error("Error loading now playing:", err));
}



// Remove Movie from Favorites
function removeFavorite(id) {
  let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
  favorites = favorites.filter(m => m.id !== id);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  displayFavorites();
}
// Night Mode Toggle
document.addEventListener("DOMContentLoaded", () => {
  const toggleBtn = document.getElementById("themeToggle");

  // Load saved theme
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
    toggleBtn.textContent = "☀️ Light Mode";
  }

  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
      toggleBtn.textContent = "☀️ Light Mode";
      localStorage.setItem("theme", "dark");
    } else {
      toggleBtn.textContent = "🌙 Night Mode";
      localStorage.setItem("theme", "light");
    }
  });
});
function setActiveNav(page) {
  const navItems = document.querySelectorAll(".nav-link");
  navItems.forEach(item => item.classList.remove("active"));

  if (page === "home") {
    document.querySelector("a[onclick='showHome()']").classList.add("active");
  } else if (page === "trending") {
    document.querySelector("a[onclick='showTrending()']").classList.add("active");
  } else if (page === "favorites") {
    document.querySelector("a[onclick='showFavorites()']").classList.add("active");
  }
}
function showHome() {
  setActiveNav("home");
  document.getElementById('homeSection').style.display = 'block';
  document.getElementById('movieSection').style.display = 'none';
}

function showTrending() {
  setActiveNav("trending");
  document.getElementById('homeSection').style.display = 'none';
  document.getElementById('movieSection').style.display = 'block';

  fetch(`${baseUrl}/trending/movie/week?api_key=${apiKey}`)
    .then(res => res.json())
    .then(data => displayMovies(data.results))
    .catch(err => console.error(err));
}

function showFavorites() {
  setActiveNav("favorites");
  document.getElementById('homeSection').style.display = 'none';
  document.getElementById('movieSection').style.display = 'block';
  displayFavorites();
}

