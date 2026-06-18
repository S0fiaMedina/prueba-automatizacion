export interface PokemonResponse {
  species: { url: string };
}

export interface SpeciesResponse {
  evolution_chain: { url: string };
}

export interface ChainLink {
  species: { name: string; url: string };
  evolves_to: ChainLink[]; 
}

export interface EvolutionChainResponse {
  chain: ChainLink;
}

export interface PokemonWeightResponse {
  name: string;
  weight: number; 
}