const API_KEY = '9f68a076';
const BASE_URL = 'https://www.omdbapi.com/';

let currentQuery = '';
let currentPage = 1;
let debounceTimer;

const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const resultsContainer = document.getElementById('search-results');
const statusText = document.getElementById('search-status');
const loadMoreBtn = document.getElementById('load-more-search');

// Empêche strictement tout rechargement si l'utilisateur appuie sur Entrée
searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
});

async function performSearch(query, page = 1, append = false) {
    if (!query.trim()) {
        resultsContainer.innerHTML = '';
        statusText.textContent = 'Tapez le titre d\'un film pour lancer la recherche en temps réel.';
        loadMoreBtn.style.display = 'none';
        return;
    }

    try {
        statusText.textContent = 'Recherche en cours...';
        const res = await fetch(`${'https://www.omdbapi.com/'}?apikey=${'9f68a076'}&s=${encodeURIComponent(query)}&page=${page}`);
        const data = await res.json();

        if (!append) resultsContainer.innerHTML = '';

        if (data.Response === 'True') {
            statusText.textContent = `${data.totalResults} résultat(s) trouvé(s) pour "${query}"`;

            for (const item of data.Search) {
                // Récupère la durée pour garder la cohérence visuelle de tes cartes
                const detailRes = await fetch(`${'https://www.omdbapi.com/'}?apikey=${'9f68a076'}&i=${item.imdbID}`);
                const movie = await detailRes.json();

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
                resultsContainer.appendChild(card);
            }

            // Affiche le bouton "Charger plus" s'il reste des pages de résultats (10 par page sur OMDb)
            const totalResults = parseInt(data.totalResults, 10);
            loadMoreBtn.style.display = (page * 10 < totalResults) ? 'inline-block' : 'none';
        } else {
            if (!append) statusText.textContent = `Aucun film trouvé pour "${query}".`;
            loadMoreBtn.style.display = 'none';
        }
    } catch (error) {
        statusText.textContent = 'Erreur de connexion avec le serveur.';
    }
}

// Recherche en temps réel à chaque frappe (avec un léger délai de 400ms pour éviter de saturer l'API)
searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    currentQuery = e.target.value;
    currentPage = 1;

    debounceTimer = setTimeout(() => {
        performSearch(currentQuery, currentPage, false);
    }, 400);
});

// Bouton pour charger plus de résultats
loadMoreBtn.addEventListener('click', () => {
    currentPage++;
    performSearch(currentQuery, currentPage, true);
});