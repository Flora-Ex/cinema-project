const API_KEY = '9f68a076';
const BASE_URL = 'https://www.omdbapi.com/';

// Formate une date anglaise OMDb (ex: "22 Aug 2014") en français ("22/08/2014") pour le bonus
function formatDateToFrench(dateStr) {
    if (!dateStr || dateStr === 'N/A') return 'Non communiquée';
    const dateObj = new Date(dateStr);
    if (isNaN(dateObj.getTime())) return dateStr;

    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    return `${day}/${month}/${year}`;
}

// Sauvegarde le film vu dans le localStorage du navigateur
function saveToWatched(movie) {
    let watched = JSON.parse(localStorage.getItem('watchedMovies')) || [];
    // Évite les doublons
    watched = watched.filter(m => m.imdbID !== movie.imdbID);
    watched.unshift({
        imdbID: movie.imdbID,
        Title: movie.Title,
        Poster: movie.Poster,
        Year: movie.Year,
        Runtime: movie.Runtime,
        Genre: movie.Genre
    });
    localStorage.setItem('watchedMovies', JSON.stringify(watched.slice(0, 15)));
}

// Génère une carte horizontale standard
function createCard(movie) {
    const poster = movie.Poster && movie.Poster !== 'N/A' 
        ? movie.Poster 
        : 'Placeholder.png'; // Image par défaut si pas d'affiche disponible

    const card = document.createElement('article');
    card.className = 'movie-card';
    card.innerHTML = `
        <div class="card-image">
            <img src="${poster}" alt="Affiche de ${movie.Title}" loading="lazy">
        </div>
        <div class="card-info">
            <h3 class="card-title">${movie.Title}</h3>
            <p class="card-meta">${movie.Year} • ${movie.Runtime || 'Durée N/A'}</p>
            <a href="movie.html?id=${movie.imdbID}" class="btn-details">En savoir plus</a>
        </div>
    `;
    return card;
}

// Affiche les détails complets d'un film via l'ID dans l'URL
async function loadMovieDetails(imdbID) {
    const detailsBox = document.getElementById('movie-details-container');
    detailsBox.style.display = 'block';
    detailsBox.innerHTML = '<p>Chargement de la fiche du film...</p>';

    try {
        const res = await fetch(`${'https://www.omdbapi.com/'}?apikey=${'9f68a076'}&i=${imdbID}&plot=full`);
        const movie = await res.json();

        if (movie.Response === 'True') {
            saveToWatched(movie);

            const poster = movie.Poster && movie.Poster !== 'N/A' 
                ? movie.Poster 
                : 'Placeholder.png'; // Image par défaut si pas d'affiche disponible

            // Extraction des notes (Bonus)
            const ratingsHTML = movie.Ratings && movie.Ratings.length > 0
                ? movie.Ratings.map(r => `<li><strong>${r.Source} :</strong> ${r.Value}</li>`).join('')
                : '<li>Aucune note disponible</li>';

            detailsBox.innerHTML = `
                <div class="details-layout">
                    <img src="${poster}" alt="Affiche de ${movie.Title}" class="details-poster">
                    <div class="details-content">
                        <h2>${movie.Title} (${movie.Year})</h2>
                        <p><strong>Durée :</strong> ${movie.Runtime}</p>
                        <p><strong>Genre :</strong> ${movie.Genre}</p>
                        <p><strong>Acteurs :</strong> ${movie.Actors}</p>
                        <p><strong>Sortie DVD :</strong> ${formatDateToFrench(movie.DVD)}</p>
                        <div class="details-plot">
                            <h3>Résumé complet</h3>
                            <p>${movie.Plot}</p>
                        </div>
                        <div class="details-ratings">
                            <h3>Notes obtenues</h3>
                            <ul>${ratingsHTML}</ul>
                        </div>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        detailsBox.innerHTML = '<p>Impossible de charger les détails du film.</p>';
    }
}

// Affiche les films déjà regardés et génère des recommandations basées sur le dernier film vu
async function loadWatchedAndRecommendations() {
    const watchedContainer = document.getElementById('watched-movies');
    const recContainer = document.getElementById('recommended-movies');
    const watched = JSON.parse(localStorage.getItem('watchedMovies')) || [];

    if (watched.length === 0) {
        watchedContainer.innerHTML = '<p class="empty-msg">Vous n\'avez pas encore consulté de film.</p>';
        recContainer.innerHTML = '<p class="empty-msg">Consultez un premier film pour débloquer des recommandations personnalisées !</p>';
        return;
    }

    // 1. Afficher les films déjà regardés
    watchedContainer.innerHTML = '';
    watched.forEach(movie => watchedContainer.appendChild(createCard(movie)));

    // 2. Générer des recommandations à partir d'un mot-clé du dernier film regardé
    const lastWatched = watched[0];
    const searchKeyword = lastWatched.Title.split(' ')[0]; // Prend le premier mot significatif du titre

    try {
        const res = await fetch(`${'https://www.omdbapi.com/'}?apikey=${'9f68a076'}&s=${encodeURIComponent(searchKeyword)}`);
        const data = await res.json();

        recContainer.innerHTML = '';
        if (data.Response === 'True') {
            // Exclut le film lui-même des recommandations
            const suggestions = data.Search.filter(m => m.imdbID !== lastWatched.imdbID).slice(0, 6);
            for (const item of suggestions) {
                const detailRes = await fetch(`${'https://www.omdbapi.com/'}?apikey=${'9f68a076'}&i=${item.imdbID}`);
                const fullMovie = await detailRes.json();
                recContainer.appendChild(createCard(fullMovie));
            }
        }
    } catch (error) {
        console.error('Erreur recommandations :', error);
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const movieId = urlParams.get('id');

    if (movieId) {
        await loadMovieDetails(movieId);
    }
    await loadWatchedAndRecommendations();
});