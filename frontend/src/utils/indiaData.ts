// Registry of all 36 Indian States and Union Territories with districts and cities

export const INDIA_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  // Union Territories
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry"
];

export const STATE_DISTRICTS: Record<string, string[]> = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Chittoor"],
  "Arunachal Pradesh": ["Itanagar", "Tawang", "East Siang", "West Kameng", "Changlang"],
  "Assam": ["Kamrup", "Dibrugarh", "Jorhat", "Silchar", "Nagaon", "Tezpur"],
  "Bihar": ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Purnia"],
  "Chhattisgarh": ["Raipur", "Durg", "Bilaspur", "Korba", "Rajnandgaon", "Jagdalpur"],
  "Goa": ["North Goa", "South Goa"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar", "Bhavnagar", "Jamnagar"],
  "Haryana": ["Gurugram", "Faridabad", "Panipat", "Ambala", "Karnal", "Rohtak", "Hisar"],
  "Himachal Pradesh": ["Shimla", "Kangra", "Mandi", "Solan", "Kullu", "Chamba", "Hamirpur"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Hazaribagh", "Deoghar"],
  "Karnataka": ["Bengaluru Urban", "Bengaluru Rural", "Mysore", "Hubli-Dharwad", "Mangaluru", "Belagavi"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Alappuzha"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Dewas", "Ratlam", "Rewa"],
  "Maharashtra": ["Mumbai City", "Mumbai Suburban", "Pune", "Thane", "Nagpur", "Nashik", "Aurangabad", "Navi Mumbai"],
  "Manipur": ["Imphal East", "Imphal West", "Thoubal", "Bishnupur", "Churachandpur"],
  "Meghalaya": ["East Khasi Hills", "West Garo Hills", "Ribhoi", "West Jaintia Hills"],
  "Mizoram": ["Aizawl", "Lunglei", "Champhai", "Kolasib"],
  "Nagaland": ["Dimapur", "Kohima", "Mokokchung", "Tuensang"],
  "Odisha": ["Khurda", "Cuttack", "Ganjam", "Sundargarh", "Puri", "Sambalpur", "Balasore"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner", "Alwar"],
  "Sikkim": ["East Sikkim", "West Sikkim", "North Sikkim", "South Sikkim"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Trichy", "Salem", "Tirunelveli", "Vellore"],
  "Telangana": ["Hyderabad", "Medchal-Malkajgiri", "Ranga Reddy", "Warangal", "Nizamabad", "Khammam"],
  "Tripura": ["West Tripura", "South Tripura", "Gomati", "Dhalai"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Noida", "Ghaziabad", "Agra", "Varanasi", "Prayagraj", "Meerut"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Nainital", "Udham Singh Nagar", "Rishikesh"],
  "West Bengal": ["Kolkata", "North 24 Parganas", "South 24 Parganas", "Howrah", "Hooghly", "Darjeeling"],
  // UTs
  "Andaman and Nicobar Islands": ["South Andaman", "North and Middle Andaman", "Nicobar"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli", "Daman", "Diu"],
  "Delhi": ["New Delhi", "Central Delhi", "South Delhi", "West Delhi", "North Delhi", "East Delhi"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Kathua"],
  "Ladakh": ["Leh", "Kargil"],
  "Lakshadweep": ["Kavaratti", "Agatti", "Minicoy"],
  "Puducherry": ["Puducherry", "Karaikal", "Mahe", "Yanam"]
};

export const DISTRICT_CITIES: Record<string, string[]> = {
  // Madhya Pradesh
  "Indore": ["Vijay Nagar", "Palasia", "Rajwada", "Annapurna", "Mhow", "Depalpur", "Sanwer"],
  "Bhopal": ["Bhopal City", "Kolar", "Bairagarh", "MP Nagar", "Arera Colony", "Govindpura"],
  "Jabalpur": ["Jabalpur Cantt", "Gorakhpur", "Adhartal", "Madan Mahal"],
  "Gwalior": ["Lashkar", "Morar", "Gwalior Fort", "Hazira"],
  "Ujjain": ["Mahakal Area", "Madhav Nagar", "Freeganj", "Nanakheda"],
  // Maharashtra
  "Mumbai City": ["Colaba", "Marine Drive", "Malabar Hill", "Byculla", "Dadar"],
  "Mumbai Suburban": ["Andheri", "Bandra", "Borivali", "Kurla", "Ghatkopar", "Juhu"],
  "Pune": ["Pune City", "Kothrud", "Hinjawadi", "Chinchwad", "Hadapsar", "Viman Nagar", "Kalyani Nagar"],
  "Thane": ["Thane West", "Kalyan", "Dombivli", "Mira Road", "Navi Mumbai (Belapur)"],
  // Delhi
  "New Delhi": ["Connaught Place", "Chanakyapuri", "Dwarka", "Karol Bagh", "Saket", "Vasant Kunj"],
  "South Delhi": ["Lajpat Nagar", "Hauz Khas", "Greater Kailash", "Okhla"],
  // Karnataka
  "Bengaluru Urban": ["MG Road", "Koramangala", "Indiranagar", "Jayanagar", "Whitefield", "Electronic City", "Hebbal", "Yelahanka"],
  "Mysore": ["Gokulam", "Vidyaranyapuram", "Jayalakshmipuram", "Hebbal Mysore"],
  // Tamil Nadu
  "Chennai": ["George Town", "T Nagar", "Adyar", "Mylapore", "Anna Nagar", "Velachery", "Nungambakkam"],
  "Coimbatore": ["Gandhipuram", "Peelamedu", "RS Puram", "Singanallur"],
  // Gujarat
  "Ahmedabad": ["Lal Darwaja", "Satellite", "C G Road", "Maninagar", "Bapunagar"],
  "Surat": ["Varachha", "Athwa Lines", "Adajan", "Katargam"],
  // West Bengal
  "Kolkata": ["BBD Bagh", "Salt Lake", "New Town", "Alipore", "Ballygunge", "Howrah Bridge Area"],
  // Uttar Pradesh
  "Lucknow": ["Hazratganj", "Gomti Nagar", "Aliganj", "Indira Nagar", "Charbagh"],
  "Noida": ["Sector 15", "Sector 62", "Sector 18", "Greater Noida"],
  "Ghaziabad": ["Indirapuram", "Vasundhara", "Vaishali", "Raj Nagar"],
  // Telangana
  "Hyderabad": ["Gachibowli", "Madhapur", "Jubilee Hills", "Banjara Hills", "Secunderabad", "Begumpet"]
};

// Pincode lookup to auto-fill details
export interface PincodeDetails {
  state: string;
  district: string;
  city: string;
  town: string;
  lat: number;
  lng: number;
}

export const PINCODE_LOOKUP: Record<string, PincodeDetails> = {
  "452010": { state: "Madhya Pradesh", district: "Indore", city: "Indore", town: "Vijay Nagar", lat: 22.6328, lng: 75.7792 },
  "452001": { state: "Madhya Pradesh", district: "Indore", city: "Indore", town: "Rajwada", lat: 22.6138, lng: 75.8569 },
  "462001": { state: "Madhya Pradesh", district: "Bhopal", city: "Bhopal", town: "MP Nagar", lat: 23.2324, lng: 77.4294 },
  "400001": { state: "Maharashtra", district: "Mumbai City", city: "Mumbai City", town: "Colaba", lat: 18.9220, lng: 72.8347 },
  "400050": { state: "Maharashtra", district: "Mumbai Suburban", city: "Mumbai Suburban", town: "Bandra", lat: 19.0596, lng: 72.8295 },
  "411001": { state: "Maharashtra", district: "Pune", city: "Pune", town: "Pune City", lat: 18.5204, lng: 73.8567 },
  "411057": { state: "Maharashtra", district: "Pune", city: "Pune", town: "Hinjawadi", lat: 18.5913, lng: 73.7389 },
  "110001": { state: "Delhi", district: "New Delhi", city: "New Delhi", town: "Connaught Place", lat: 28.6304, lng: 77.2177 },
  "110075": { state: "Delhi", district: "New Delhi", city: "New Delhi", town: "Dwarka", lat: 28.5818, lng: 77.0589 },
  "560001": { state: "Karnataka", district: "Bengaluru Urban", city: "Bengaluru Urban", town: "MG Road", lat: 12.9716, lng: 77.5946 },
  "560066": { state: "Karnataka", district: "Bengaluru Urban", city: "Bengaluru Urban", town: "Whitefield", lat: 12.9698, lng: 77.7499 },
  "600001": { state: "Tamil Nadu", district: "Chennai", city: "Chennai", town: "George Town", lat: 13.0901, lng: 80.2878 },
  "700001": { state: "West Bengal", district: "Kolkata", city: "Kolkata", town: "BBD Bagh", lat: 22.5726, lng: 88.3639 },
  "380001": { state: "Gujarat", district: "Ahmedabad", city: "Ahmedabad", town: "Lal Darwaja", lat: 23.0225, lng: 72.5714 }
};
