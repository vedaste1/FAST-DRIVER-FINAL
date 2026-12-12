import land from "@/assets/land.jpg";
import water from "@/assets/water.jpg";
import air from "@/assets/air.jpg";
import event from "@/assets/event.jpg";
import d1 from "@/assets/driver1.jpg";
import d2 from "@/assets/driver2.jpg";
import d3 from "@/assets/driver3.jpg";
import d4 from "@/assets/driver4.jpg";

// Shared site content (sample text — replace with real details).
export const services = [
  { key: "land", title: "Land Way", image: land, text: "Personal drivers, cars, vans and buses for city trips, airport runs and long distances." },
  { key: "water", title: "Water Way", image: water, text: "Licensed boat captains and water transport for lake crossings and coastal trips." },
  { key: "air", title: "Air Way", image: air, text: "Certified pilots and charter flights for fast regional and business travel." },
  { key: "event", title: "Special & Events", image: event, text: "Weddings, conferences and group events — multiple vehicles and drivers in one booking." },
];

export const drivers = [
  { name: "Jean Claude N.", type: "Land driver", years: 8, rating: 4.9, photo: d1 },
  { name: "Aline M.", type: "Land driver", years: 5, rating: 4.8, photo: d2 },
  { name: "Eric H.", type: "Water driver", years: 10, rating: 4.9, photo: d3 },
  { name: "Grace U.", type: "Air driver (pilot)", years: 12, rating: 5.0, photo: d4 },
];
