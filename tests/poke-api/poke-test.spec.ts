import { test, expect } from '@playwright/test';
import { extractNames, sortPokemonByName } from '../../utils/poke-utils';
import { EvolutionChainResponse, PokemonResponse, PokemonWeightResponse, SpeciesResponse } from '../../models/poke-response.model';

test('Paso 1: Mapeo y consumo de endpoints de PokéAPI', async ({ request }) => {
    const BASE_URL = 'https://pokeapi.co/api/v2';

    //  datos de squirtle 
    const pokemonRes = await request.get(`${BASE_URL}/pokemon/squirtle`);
    expect(pokemonRes.status()).toBe(200);
    const pokemonData = (await pokemonRes.json()) as PokemonResponse;
    const speciesUrl = pokemonData.species.url;



    console.log('Species URL:', speciesUrl);

    // Obtener la especie para llegar a la cadena 
    const speciesRes = await request.get(speciesUrl);
    expect(speciesRes.status()).toBe(200);
    const speciesData = (await speciesRes.json()) as SpeciesResponse;
    const evolutionChainUrl = speciesData.evolution_chain.url;

    console.log('Evolution Chain URL:', evolutionChainUrl);


    //  cadena de evolucion 
    const evolutionRes = await request.get(evolutionChainUrl);
    expect(evolutionRes.status()).toBe(200);
    const evolutionData = (await evolutionRes.json()) as EvolutionChainResponse;

    // extrayendo los nombres
    const pokemonNames = extractNames(evolutionData.chain);
    console.log('Pokémon en la cadena:', pokemonNames);


    // peso de cada Pokémon ─────────────────
    const weightRequests = pokemonNames.map((name) =>
        request.get(`${BASE_URL}/pokemon/${name}`)
    );

    const weightResponses = await Promise.all(weightRequests);

    const pokemonWithWeights: PokemonWeightResponse[] = await Promise.all(
        weightResponses.map(async (res) => {
            expect(res.status()).toBe(200);
            const data = await res.json();
            return {
                name: data.name,
                weight: data.weight, // En hectogramos
            };
        })
    );

    const orderedPokemons = sortPokemonByName(pokemonWithWeights);

    console.log('Pokémon ordenados:', orderedPokemons);


    
    expect(pokemonNames).toHaveLength(3);
    expect(pokemonNames).toContain('squirtle');
    expect(orderedPokemons.every((p) => p.weight > 0)).toBe(true);
    expect(orderedPokemons[0].name).toBe('blastoise');
});



