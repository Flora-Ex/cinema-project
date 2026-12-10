const API_KEY = '9f68a076';
const BASE_URL = 'https://www.omdbapi.com/';

// Mots-clés pour alimenter les trois sections
const TRENDING_QUERIES = ['Guardians of the Galaxy', 'Dune', 'Spider-Man', 'Batman', 'Avatar', 'Avengers'];
const CLASSIC_QUERIES = ['The Godfather', 'Pulp Fiction', 'Star Wars', 'Jurassic Park', 'Titanic', 'Back to the Future'];
const KIDS_QUERIES = ['Toy Story', 'The Lion King', 'Frozen', 'Shrek', 'Finding Nemo', 'Cars'];

let trendingIndex = 0;
let classicIndex = 0;
let kidsIndex = 0;

// Récupère les détails complets d'un film (durée, résumé, poster, titre)
async function fetchMovieDetails(imdbID) {
    const res = await fetch(`${'https://www.omdbapi.com/'}?apikey=${'9f68a076'}&i=${imdbID}`);
    return await res.json();
}

// Crée la carte HTML d'un film (Image en haut, infos en bas)
function createMovieCard(movie) {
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
            <p class="card-plot">${movie.Plot && movie.Plot !== 'N/A' ? movie.Plot : 'Aucun résumé disponible.'}</p>
            <a href="movie.html?id=${movie.imdbID}" class="btn-details">En savoir plus</a>
        </div>
    `;
    return card;
}

// Charge un film par titre
async function loadMovieByTitle(title, container) {
    try {
        const searchRes = await fetch(`${'https://www.omdbapi.com/'}?apikey=${'9f68a076'}&s=${encodeURIComponent(title)}`);
        const searchData = await searchRes.json();

        if (searchData.Response === 'True' && searchData.Search.length > 0) {
            const firstMatch = searchData.Search[0];
            const fullDetails = await fetchMovieDetails(firstMatch.imdbID);
            container.appendChild(createMovieCard(fullDetails));
        }
    } catch (error) {
        console.error('Erreur lors du chargement du film :', title, error);
    }
}

// Charge 3 films tendances à la fois (au démarrage puis au clic sur le bouton)
async function loadMoreTrending() {
    const container = document.getElementById('trending-movies');
    const btn = document.getElementById('load-more-btn');
    btn.disabled = true;
    btn.textContent = 'Chargement...';

    const batch = TRENDING_QUERIES.slice(trendingIndex, trendingIndex + 3);
    for (const title of batch) {
        await loadMovieByTitle(title, container);
    }

    trendingIndex += 3;
    if (trendingIndex >= TRENDING_QUERIES.length) {
        btn.style.display = 'none'; // Cache le bouton s'il n'y a plus de films
    } else {
        btn.disabled = false;
        btn.textContent = 'Charger plus de tendances';
    }
}

// Charge 3 films classiques à la fois
    async function loadMoreClassic() {
    const container = document.getElementById('classic-movies');
    const btn = document.getElementById('load-more-classic-btn');
    btn.disabled = true;
    btn.textContent = 'Chargement...';

    const batch = CLASSIC_QUERIES.slice(classicIndex, classicIndex + 3);
    for (const title of batch) {
        await loadMovieByTitle(title, container);
    }

    classicIndex += 3;
    if (classicIndex >= CLASSIC_QUERIES.length) {
        btn.style.display = 'none';
    } else {
        btn.disabled = false;
        btn.textContent = 'Charger plus d\'anciens films';
    }
}
//Charger trois pour enfants
    async function loadMoreKids() {
    const container = document.getElementById('kids-movies');
    const btn = document.getElementById('load-more-kids-btn');
    btn.disabled = true;
    btn.textContent = 'Chargement...';

    const batch = KIDS_QUERIES.slice(kidsIndex, kidsIndex + 3);
    for (const title of batch) {
        await loadMovieByTitle(title, container);
    }

    kidsIndex += 3;
    if (kidsIndex >= KIDS_QUERIES.length) {
        btn.style.display = 'none';
    } else {
        btn.disabled = false;
        btn.textContent = 'Charger plus de films enfants';
    }
}
// Initialisation de la page d'accueil
document.addEventListener('DOMContentLoaded', () => {
    const classicContainer = document.getElementById('classic-movies');
    const kidsContainer = document.getElementById('kids-movies');

    // 1. Charger les 3 premiers films tendances
    loadMoreTrending();

    // 2. Charger les anciens films
    CLASSIC_QUERIES.forEach(title => loadMovieByTitle(title, classicContainer));

    // 3. Charger les films pour enfants
    KIDS_QUERIES.forEach(title => loadMovieByTitle(title, kidsContainer));

    // Écouteur sur le bouton "Charger plus"
    document.getElementById('load-more-btn').addEventListener('click', loadMoreTrending);
});