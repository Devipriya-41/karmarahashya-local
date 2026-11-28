export type StateLocations = {
  name: string;
  cities: string[];
};

export type CountryLocations = {
  name: string;
  states: StateLocations[];
};

/**
 * Curated location options for the birth-detail forms.
 * The project does not ship a location dataset, so this list covers the
 * regions most often used for Vedic chart casting rather than every
 * administrative division worldwide.
 */
export const LOCATIONS: CountryLocations[] = [
  {
    name: "India",
    states: [
      {
        name: "Tamil Nadu",
        cities: [
          "Chennai",
          "Tiruvannamalai",
          "Tiruppur",
          "Coimbatore",
          "Madurai",
          "Tiruchirappalli",
          "Salem",
          "Tirunelveli",
          "Vellore",
          "Erode",
          "Thanjavur",
          "Kumbakonam",
          "Kanchipuram",
        ],
      },
      {
        name: "Kerala",
        cities: [
          "Thiruvananthapuram",
          "Kochi",
          "Kozhikode",
          "Thrissur",
          "Kollam",
          "Kannur",
        ],
      },
      {
        name: "Karnataka",
        cities: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi"],
      },
      {
        name: "Andhra Pradesh",
        cities: ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Nellore"],
      },
      {
        name: "Telangana",
        cities: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar"],
      },
      {
        name: "Maharashtra",
        cities: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane"],
      },
      { name: "Delhi", cities: ["New Delhi", "Delhi"] },
      {
        name: "Gujarat",
        cities: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
      },
      {
        name: "Rajasthan",
        cities: ["Jaipur", "Jodhpur", "Udaipur", "Kota"],
      },
      {
        name: "Uttar Pradesh",
        cities: ["Lucknow", "Varanasi", "Kanpur", "Agra", "Prayagraj"],
      },
      {
        name: "West Bengal",
        cities: ["Kolkata", "Howrah", "Siliguri", "Durgapur"],
      },
      {
        name: "Madhya Pradesh",
        cities: ["Bhopal", "Indore", "Jabalpur", "Gwalior"],
      },
      {
        name: "Punjab",
        cities: ["Amritsar", "Ludhiana", "Jalandhar", "Patiala"],
      },
      {
        name: "Haryana",
        cities: ["Gurugram", "Faridabad", "Panipat", "Hisar"],
      },
      {
        name: "Odisha",
        cities: ["Bhubaneswar", "Cuttack", "Rourkela", "Puri"],
      },
      {
        name: "Bihar",
        cities: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur"],
      },
      {
        name: "Assam",
        cities: ["Guwahati", "Dibrugarh", "Silchar", "Jorhat"],
      },
      { name: "Goa", cities: ["Panaji", "Margao", "Vasco da Gama"] },
    ],
  },
  {
    name: "Sri Lanka",
    states: [
      { name: "Western Province", cities: ["Colombo", "Negombo", "Sri Jayawardenepura Kotte"] },
      { name: "Central Province", cities: ["Kandy", "Matale", "Nuwara Eliya"] },
      { name: "Southern Province", cities: ["Galle", "Matara", "Hambantota"] },
      { name: "Northern Province", cities: ["Jaffna", "Vavuniya"] },
    ],
  },
  {
    name: "United States",
    states: [
      { name: "California", cities: ["Los Angeles", "San Francisco", "San Diego", "San Jose"] },
      { name: "New York", cities: ["New York City", "Buffalo", "Rochester", "Albany"] },
      { name: "Texas", cities: ["Houston", "Dallas", "Austin", "San Antonio"] },
      { name: "Illinois", cities: ["Chicago", "Springfield", "Naperville"] },
      { name: "New Jersey", cities: ["Newark", "Jersey City", "Edison"] },
      { name: "Washington", cities: ["Seattle", "Spokane", "Tacoma"] },
      { name: "Massachusetts", cities: ["Boston", "Cambridge", "Worcester"] },
      { name: "Florida", cities: ["Miami", "Orlando", "Tampa", "Jacksonville"] },
    ],
  },
  {
    name: "United Kingdom",
    states: [
      { name: "England", cities: ["London", "Manchester", "Birmingham", "Leeds", "Bristol"] },
      { name: "Scotland", cities: ["Edinburgh", "Glasgow", "Aberdeen", "Dundee"] },
      { name: "Wales", cities: ["Cardiff", "Swansea", "Newport"] },
      { name: "Northern Ireland", cities: ["Belfast", "Londonderry"] },
    ],
  },
  {
    name: "Canada",
    states: [
      { name: "Ontario", cities: ["Toronto", "Ottawa", "Mississauga", "Hamilton"] },
      { name: "British Columbia", cities: ["Vancouver", "Victoria", "Surrey"] },
      { name: "Quebec", cities: ["Montreal", "Quebec City", "Laval"] },
      { name: "Alberta", cities: ["Calgary", "Edmonton"] },
    ],
  },
  {
    name: "Australia",
    states: [
      { name: "New South Wales", cities: ["Sydney", "Newcastle", "Wollongong"] },
      { name: "Victoria", cities: ["Melbourne", "Geelong", "Ballarat"] },
      { name: "Queensland", cities: ["Brisbane", "Gold Coast", "Cairns"] },
      { name: "Western Australia", cities: ["Perth", "Fremantle"] },
    ],
  },
  {
    name: "Singapore",
    states: [{ name: "Singapore", cities: ["Singapore"] }],
  },
  {
    name: "Malaysia",
    states: [
      { name: "Kuala Lumpur", cities: ["Kuala Lumpur"] },
      { name: "Selangor", cities: ["Shah Alam", "Petaling Jaya", "Klang"] },
      { name: "Penang", cities: ["George Town", "Bayan Lepas"] },
      { name: "Johor", cities: ["Johor Bahru", "Batu Pahat"] },
    ],
  },
  {
    name: "United Arab Emirates",
    states: [
      { name: "Dubai", cities: ["Dubai"] },
      { name: "Abu Dhabi", cities: ["Abu Dhabi", "Al Ain"] },
      { name: "Sharjah", cities: ["Sharjah"] },
    ],
  },
  {
    name: "Nepal",
    states: [
      { name: "Bagmati Province", cities: ["Kathmandu", "Lalitpur", "Bhaktapur"] },
      { name: "Gandaki Province", cities: ["Pokhara", "Gorkha"] },
      { name: "Province No. 1", cities: ["Biratnagar", "Dharan"] },
    ],
  },
];

export function getStates(country: string): StateLocations[] {
  return LOCATIONS.find((entry) => entry.name === country)?.states ?? [];
}

export function getCities(country: string, state: string): string[] {
  return getStates(country).find((entry) => entry.name === state)?.cities ?? [];
}
