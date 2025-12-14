"use client";
import { useQuery } from "@tanstack/react-query";

type ResponseValue = {
  name: string;
  url: string;
};

type PokemonListResponse = {
  results: {
    name: string;
    url: string;
  }[];
};

const Data = () => {
  const { data } = useQuery<PokemonListResponse>({
    queryKey: ["poket"],
    queryFn: async () => {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=10`, {});
      return res.json();
    },
    staleTime: 1000 * 8,
  });
  console.log(data);
  return (
    <div>
      {data?.results.map((mon) => (
        <div key={mon.name}>{mon.name}</div>
      ))}
    </div>
  );
};

export default Data;
