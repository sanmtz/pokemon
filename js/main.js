/*
1.- Mostrar la ficha del Pokémon con la información más representativa.
2.- Colocar un botón para desplegar más información detallada del Pokémon.
3.- Colocar un botón para añadir el Pokémon a una tabla.
   Se generará una fila dinámicamente por cada criatura añadida (máximo 6).
4.- Si el Pokémon que se desea añadir ya existe en la tabla, no se insertará.
*/


// =====================
// Declaración de variables
// =====================
const pokemonNameId = document.getElementById('pokemonNameId');
const searchButton = document.getElementById('searchButton');
const loading = document.getElementById('loading');
const addTableButton = document.getElementById('addTable');
const pokemonTableBody = document.getElementById('pokemonTableBody');
const pokemonModal = document.getElementById('pokemonModal');
const pokemonMessage = document.getElementById('pokemonMessage');

let selectedPokemon = null;


// =====================
// Buscar Pokémon
// =====================
const searchPokemon = async () => {
    try {
        const pokemon = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${pokemonNameId.value}`
        );

        if (pokemon.status === 404) {
            throw new Error(
                `No se encontró ningún Pokémon llamado o con ID "${pokemonNameId.value}".`
            );
        }

        if (!pokemon.ok) {
            throw new Error(`Error del servidor: ${pokemon.status}`);
        }

        const data = await pokemon.json();

        console.log(data);

        const pokemonId = data.id;
        const pokemonName = data.name;
        const pokemonImage = data.sprites.other.home.front_default;
        const pokemonTypes = data.types.map(typeInfo => typeInfo.type.name);
        const pokemonHeight = data.height;
        const pokemonWeight = data.weight;
        const pokemonBaseExperience = data.base_experience;

        const idPokemon = document.querySelector(
            '.pokemon-card .card-idPokemon'
        );
        const namePokemon = document.querySelector(
            '.pokemon-card .card-title'
        );
        const imagePokemon = document.querySelector(
            '.pokemon-card .card-img-top'
        );

        idPokemon.textContent = pokemonId;
        namePokemon.textContent = pokemonName;
        imagePokemon.setAttribute('src', pokemonImage);

        const containerCard = document.querySelector('.container-card');
        const containerTable = document.querySelector('.container-table');

        containerCard.classList.remove('hidden');
        containerTable.classList.remove('hidden');

        selectedPokemon = {
            id: pokemonId,
            name: pokemonName,
            image: pokemonImage,
            types: pokemonTypes,
            height: pokemonHeight,
            weight: pokemonWeight,
            baseExperience: pokemonBaseExperience
        };

    } catch (error) {
        console.error(error);
    } finally {
        loading.style.display = 'none';
    }
};


// =====================
// Modal del Pokémon
// =====================
function showPokemonModal() {
    if (!selectedPokemon) {
        return;
    }

    const modalTitle = pokemonModal.querySelector('.modal-title');
    const pokemonType = pokemonModal.querySelector('#pokemonType');
    const pokemonHeight = pokemonModal.querySelector('#pokemonHeight');
    const pokemonWeight = pokemonModal.querySelector('#pokemonWeight');
    const pokemonBaseExperience =
        pokemonModal.querySelector('#pokemonBaseExperience');

    modalTitle.textContent = selectedPokemon.name;
    pokemonType.textContent = selectedPokemon.types.join(', ');
    pokemonHeight.textContent = `${selectedPokemon.height} m`;
    pokemonWeight.textContent = `${selectedPokemon.weight} kg`;
    pokemonBaseExperience.textContent =
        `${selectedPokemon.baseExperience} puntos`;
}


// =====================
// Mensajes de la tabla
// =====================
function showPokemonMessage(message, type = 'warning') {
    pokemonMessage.textContent = message;
    pokemonMessage.className =
        `alert alert-${type} position-fixed top-0 start-50 translate-middle-x mt-3`;

    pokemonMessage.style.display = 'block';

    setTimeout(() => {
        pokemonMessage.style.display = 'none';
    }, 3000);
}


// =====================
// Eventos
// =====================
searchButton.addEventListener('click', () => {
    console.log(pokemonNameId.value);
    searchPokemon();
});

pokemonNameId.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        searchPokemon();
    }
});

addTableButton.addEventListener('click', () => {
    if (pokemonTableBody.children.length >= 6) {
        showPokemonMessage(
            'Solo puedes añadir un máximo de 6 Pokémon.',
            'warning'
        );
        return;
    }

    let pokemonAlreadyExists = false;

    for (let i = 0; i < pokemonTableBody.children.length; i++) {
        const row = pokemonTableBody.children[i];

        if (row.dataset.pokemonId === String(selectedPokemon.id)) {
            pokemonAlreadyExists = true;
            break;
        }
    }

    if (pokemonAlreadyExists) {
        showPokemonMessage('Este Pokémon ya fue añadido.', 'danger');
        return;
    }

    const row = document.createElement('tr');
    row.dataset.pokemonId = selectedPokemon.id;

    row.innerHTML = `
        <td>${selectedPokemon.id}</td>
        <td>
            <img
                src="${selectedPokemon.image}"
                alt="${selectedPokemon.name}"
                width="60"
            >
        </td>
        <td>${selectedPokemon.name}</td>
    `;

    pokemonTableBody.appendChild(row);
    showPokemonMessage('Pokémon añadido correctamente.', 'success');
});

pokemonModal.addEventListener(
    'show.bs.modal',
    showPokemonModal
);