export type PartnerType = "doctor" | "lab" | "pharmacy";

export type Partner = {
  id: string;
  type: PartnerType;
  name: string;
  clinic?: string;
  area: string;
  state: string;
  phone: string;
  mapsUrl: string;
  photoSrc?: string;
};

// Add real, CONSENTED partners here (no DB). Only list people who agreed to public name+phone+map.
// Ask each partner for their Google Maps business link, not a raw pin.
export const PARTNERS: Partner[] = [
  {
    id: "kokila",
    type: "doctor",
    name: "Dr. Kokila",
    area: "Bargur",
    state: "Tamil Nadu",
    phone: "9345422147",
    mapsUrl: "https://www.google.com/maps?q=12.5401944,78.3558333",
  },
    {
    id: "surendra-nehru-hospital",
    type: "doctor",
    name: "Dr. Muddu Surendra Nehru, MD",
    clinic: "Surendra Nehru Hospital · HOMA Clinics",
    area: "GDK Bus Station Rd, Godavarikhani",
    state: "Telangana",
    phone: "9849795955",
    mapsUrl: "https://www.google.com/maps?q=18.757422,79.505778",
  },
    {
    id: "chenna-krishna-kadapa",
    type: "doctor",
    name: "Dr. S. Chenna Krishna, MBBS, DPM",
    clinic: "Psychiatry · Kadapa",
    area: "Kadapa",
    state: "Andhra Pradesh",
    phone: "8309063578",
    mapsUrl: "https://www.google.com/maps?q=14.475673,78.824398",
  },
  {
    id: "klavo-clinics",
    type: "doctor",
    name: "Klavo Clinics",
    area: "Old Mumbai Highway, Gachibowli, Hyderabad",
    state: "Telangana",
    phone: "6303103304",
    mapsUrl: "https://www.google.com/maps?q=17.442277,78.356664",
  },
  {
    id: "p-vamsee-krishna",
    type: "doctor",
    name: "Dr. P. Vamsee Krishna, MD",
    clinic: "General Physician · Leela Hospital",
    area: "Leela Hospital Rd, Moti Nagar, Hyderabad",
    state: "Telangana",
    phone: "9390627923",
    mapsUrl: "https://www.google.com/maps?q=17.455392,78.423764",
  },
  {
    id: "basavaraj-naik",
    type: "doctor",
    name: "Dr. Basavaraj Naik, MD",
    clinic: "Professor of Medicine · Maruthi Hospital",
    area: "3-21, behind Vision Eye Care Hospital, Gangaram, Chanda Nagar, Hyderabad 500050",
    state: "Telangana",
    phone: "9866096330",
    mapsUrl: "https://www.google.com/maps/search/Maruthi+Hospital+Gangaram+Chanda+Nagar+Hyderabad",
  },
];
