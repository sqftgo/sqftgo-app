export interface City {
  name: string;
  image: string;
}

export const CITIES: City[] = [
  {
    name: "Udaipur",
    image: "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Jaipur",
    image: "https://images.unsplash.com/photo-1477587458883-471a5ed94245?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Jodhpur",
    image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Kota",
    image: "https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Bikaner",
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Jaisalmer",
    image: "https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Rajsamand",
    image: "https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Pali",
    image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Pushkar",
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Alwar",
    image: "https://images.unsplash.com/photo-1608958416733-149b5cfa59d1?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Ahmedabad",
    image: "https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Surat",
    image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Gandhinagar",
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Kutch",
    image: "https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Anand",
    image: "https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Rajkot",
    image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Simla",
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Chandigarh",
    image: "https://images.unsplash.com/photo-1608958416733-149b5cfa59d1?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Dharamshala",
    image: "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Agra",
    image: "https://images.unsplash.com/photo-1477587458883-471a5ed94245?auto=format&fit=crop&w=400&q=80",
  },
];

/** State for each bundled city, used when the catalog API doesn't supply one. */
export const CITY_STATE: Record<string, string> = {
  Udaipur: "Rajasthan",
  Jaipur: "Rajasthan",
  Jodhpur: "Rajasthan",
  Kota: "Rajasthan",
  Bikaner: "Rajasthan",
  Jaisalmer: "Rajasthan",
  Rajsamand: "Rajasthan",
  Pali: "Rajasthan",
  Pushkar: "Rajasthan",
  Alwar: "Rajasthan",
  Ahmedabad: "Gujarat",
  Surat: "Gujarat",
  Gandhinagar: "Gujarat",
  Kutch: "Gujarat",
  Anand: "Gujarat",
  Rajkot: "Gujarat",
  Simla: "Himachal Pradesh",
  Chandigarh: "Chandigarh",
  Dharamshala: "Himachal Pradesh",
  Agra: "Uttar Pradesh",
};

/** Figma groups Himachal Pradesh and Chandigarh under one heading. */
export function cityGroupLabel(state: string | undefined): string {
  if (!state) return "Other cities";
  if (state === "Himachal Pradesh" || state === "Chandigarh") return "Himachal & Chandigarh";
  return state;
}
