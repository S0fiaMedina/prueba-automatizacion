import { ChainLink, PokemonWeightResponse } from "../models/poke-response.model";




export function extractNames(chain: ChainLink): string[] {
    const names: string[] = [];
    const stack: ChainLink[] = [chain];

    while (stack.length > 0) {
        const current = stack.pop()!;

        names.push(current.species.name);

        for (const evolution of current.evolves_to) {
            stack.push(evolution);
        }
    }

    return names;
}



export function sortPokemonByName(pokemons: PokemonWeightResponse[]): PokemonWeightResponse[] {
    const result = [...pokemons];

    for (let i = 1; i < result.length; i++) {
        const current = result[i];
        let j = i - 1;

        while (
            j >= 0 &&
            result[j].name > current.name
        ) {
            result[j + 1] = result[j];
            j--;
        }

        result[j + 1] = current;
    }

    return result;
}
