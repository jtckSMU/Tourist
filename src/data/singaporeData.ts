import { Attraction, HawkerDish, CuratedItinerary, GuidedTourPackage, SinglishPhrase } from '../types';

export const GUIDE_PROFILE = {
  name: 'Dawn Tan',
  chineseName: '陈晓晴',
  title: 'Senior STB-Licensed Tour Guide & Travel Concierge',
  licenseNo: 'STB-TG/2012/8892A',
  experienceYears: 12,
  languages: ['English (Fluent)', 'Mandarin (Native)', 'Hokkien', 'Conversational Malay'],
  specialties: ['Marina Bay Architecture', 'UNESCO Hawker Heritage', 'Colonial & Civic History', 'Peranakan Culture'],
  awards: ['STB Singapore Tourism Awards Gold', 'TripAdvisor Best Host 2024'],
  avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
  heroBannerBg: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1600&q=80',
  motto: '"Every street in Singapore whispers a story of reinvention and harmony."',
  greeting: "Hello and welcome to Singapore! I'm Dawn Tan. Whether you're standing in front of Marina Bay Sands, craving our famous Hainanese Chicken Rice, or planning an unforgettable 3-day itinerary, I'm here to ensure you experience our sunny island like a true insider."
};

export const ATTRACTIONS: Attraction[] = [
  {
    id: 'marina-bay-sands',
    name: 'Marina Bay Sands & SkyPark',
    subtitle: 'Architectural Icon & 57th Floor Observation Deck',
    district: 'Marina Bay & Civic',
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1000&q=80',
    rating: 4.9,
    reviewsCount: 14200,
    duration: '2.5 hours',
    ticketPrice: 32,
    openingHours: '11:00 AM – 9:00 PM daily',
    mrtStation: 'Bayfront (CE1/DT16)',
    mrtLine: 'Circle & Downtown Lines (Exit C or D)',
    dawnInsiderTip: 'Skip paying for the observation deck if you book drinks at CÉ LA VI or Spago Lounge instead! Best sunset views start at 7:05 PM right as the city lights turn on.',
    bestPhotoSpot: 'The observation cantilever overhang overlooking the Fullerton and Central Business District skyline.',
    crowdStatus: 'Peak',
    audioGuideTitle: 'The Engineering Triumph of Moshe Safdie’s Cantilever',
    audioGuideNarration: 'Look up at the world’s largest public cantilever platform spanning 340 meters. In 2010, architect Moshe Safdie designed these three towers with an intentional curved pitch resembling a deck of cards, engineered to withstand tropical wind shifts while cradling a 150-meter infinity pool.',
    highlights: ['57th Floor 360° SkyPark Panoramic Deck', 'Spectra Light & Water Fountain Show (8 PM & 9 PM)', 'The Shoppes luxury canal & Sampan boat rides', 'World-Class celebrity chef dining'],
    tags: ['Architecture', 'Skyline', 'Photography', 'Must-Visit']
  },
  {
    id: 'gardens-by-the-bay',
    name: 'Gardens by the Bay & Cloud Forest',
    subtitle: 'Futuristic Supertrees & 35-Meter Indoor Waterfall',
    district: 'Gardens & Nature',
    image: 'https://images.unsplash.com/photo-1506351421178-63b52a2d2562?auto=format&fit=crop&w=1000&q=80',
    rating: 4.9,
    reviewsCount: 19800,
    duration: '3 - 4 hours',
    ticketPrice: 53,
    openingHours: '9:00 AM – 9:00 PM (Supertree Grove 5 AM - 2 AM)',
    mrtStation: 'Gardens by the Bay (TE22) / Bayfront (DT16)',
    mrtLine: 'Thomson-East Coast Line or Downtown Line',
    dawnInsiderTip: 'Visit the Cloud Forest around 2:00 PM or 4:00 PM to catch the cooling mountain misting cycles. The outdoor Supertree Garden Rhapsody musical light show is 100% FREE at 7:45 PM and 8:45 PM nightly!',
    bestPhotoSpot: 'Directly below Supertree 5 looking upward into the canopy or from the OCBC Skyway bridge.',
    crowdStatus: 'Moderate',
    audioGuideTitle: 'Vertical Ecosystems & Carbon-Neutral Architecture',
    audioGuideNarration: 'These 18 Supertrees are not just sculptural art; they are living vertical power plants. Clad in over 162,900 bromeliads, orchids, and tropical ferns, they act as air exhaust funnels for the giant cooled conservatories below.',
    highlights: ['World’s Tallest Indoor Waterfall (35m)', 'Flower Dome Mediterranean climate floral exhibits', 'OCBC Skyway 22-meter high suspended walkway', 'Supertree Grove Garden Rhapsody sound & light spectacle'],
    tags: ['Nature', 'Futuristic', 'Eco-Tech', 'Family']
  },
  {
    id: 'artscience-museum',
    name: 'ArtScience Museum',
    subtitle: 'Lotus-Inspired Hub for Art, Science & Digital Immersion',
    district: 'Marina Bay & Civic',
    image: 'https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1000&q=80',
    rating: 4.8,
    reviewsCount: 9400,
    duration: '2 hours',
    ticketPrice: 25,
    openingHours: '10:00 AM – 7:00 PM daily',
    mrtStation: 'Bayfront (CE1/DT16)',
    mrtLine: 'Circle & Downtown Lines (Exit D)',
    dawnInsiderTip: 'Pre-book the "Future World: Where Art Meets Science" by teamLab at 10:00 AM opening slot to have the Crystal Universe LED light room all to yourself for cinematic photos.',
    bestPhotoSpot: 'Inside the Crystal Universe LED light installation and from the lily pond reflecting pool outside.',
    crowdStatus: 'Moderate',
    audioGuideTitle: 'The Welcoming Hand of Singapore',
    audioGuideNarration: 'Notice the iconic lotus shape consisting of 10 fingertips. Moshe Safdie envisioned it as the welcoming hand of Singapore to global visitors. Rainwater is harvested through the center of the roof, creating a 35-meter indoor waterfall cascading into a reflecting lily pond.',
    highlights: ['teamLab Future World interactive digital displays', 'Curated global blockbuster art & technology exhibitions', 'Iconic architecture with 10 petal fingers', 'Sustainable rainwater vortex atrium'],
    tags: ['Art', 'Interactive', 'Rainy Day Pick', 'Family']
  },
  {
    id: 'jewel-changi',
    name: 'Jewel Changi & HSBC Rain Vortex',
    subtitle: 'World’s Tallest Indoor Waterfall in a Lush Forest Valley',
    district: 'Modern & Nightlife',
    image: 'https://images.unsplash.com/photo-1579893540026-c22822a106bd?auto=format&fit=crop&w=1000&q=80',
    rating: 4.9,
    reviewsCount: 22000,
    duration: '2 - 3 hours',
    ticketPrice: 0,
    openingHours: 'Open 24 hours (Waterfall operates 10 AM - 10 PM)',
    mrtStation: 'Changi Airport (CG2)',
    mrtLine: 'East-West Line Changi Airport Branch',
    dawnInsiderTip: 'Connected seamlessly to Terminals 1, 2, and 3! If you have an evening flight, check your luggage early via Early Check-In on Level 1, then head up to Canopy Park on Level 5 for Shake Shack with waterfall views.',
    bestPhotoSpot: 'Level 2 viewing deck facing the Skytrain crossing bridge directly in front of the vortex.',
    crowdStatus: 'Calm',
    audioGuideTitle: 'Where City in Nature Meets Global Aviation',
    audioGuideNarration: 'Spanning 135,700 square meters beneath a toroidal glass and steel dome, Jewel pumps 37,850 liters of recirculated rainwater per minute down a 40-meter drop, cooling the interior naturally amid 2,000 tropical trees.',
    highlights: ['40-Meter HSBC Rain Vortex Centerpiece', 'Shiseido Forest Valley multi-tiered walking trails', 'Canopy Park Bouncing Nets & Foggy Bowls', 'Over 280 premier dining & lifestyle boutiques'],
    tags: ['Architecture', 'Airport', 'Shopping', 'Dining']
  },
  {
    id: 'chinatown-heritage',
    name: 'Chinatown & Buddha Tooth Relic Temple',
    subtitle: 'Tang Dynasty Sacred Architecture & Vibrant Street Heritage',
    district: 'Chinatown & Heritage',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1000&q=80',
    rating: 4.8,
    reviewsCount: 11500,
    duration: '2.5 hours',
    ticketPrice: 0,
    openingHours: '7:00 AM – 5:00 PM daily',
    mrtStation: 'Chinatown (NE4/DT19) or Maxwell (TE18)',
    mrtLine: 'Downtown / North East / Thomson-East Coast Line',
    dawnInsiderTip: 'Please wear attire covering shoulders and knees when entering the sacred temple (scarves are provided free at the door). Take the elevator to the 4th floor to view the 3,500kg solid gold Stupa.',
    bestPhotoSpot: 'Corner of South Bridge Road and Sago Street capturing the intricate multi-tiered Tang Dynasty pagoda eaves.',
    crowdStatus: 'Moderate',
    audioGuideTitle: 'The Melting Pot of South Bridge Road',
    audioGuideNarration: 'Nowhere else in the world will you find a Buddhist temple, the Hindu Sri Mariamman Temple, and the Jamae Mosque peacefully co-existing along a single 500-meter street. This harmony is the core DNA of Singapore.',
    highlights: ['4th Floor Sacred Buddha Tooth Relic Stupa', 'Rooftop Secret Orchid Pagoda Garden with prayer wheel', 'Heritage shophouse mural hunting along Mohammed Ali Lane', 'Famous traditional herbal tea and pastry houses'],
    tags: ['Culture', 'Heritage', 'Temples', 'History']
  },
  {
    id: 'lau-pa-sat',
    name: 'Lau Pa Sat & Satay Street',
    subtitle: 'Victorian Cast-Iron Hawker Landmark & Open-Air Satay Feast',
    district: 'Hawker & Culinary',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80',
    rating: 4.8,
    reviewsCount: 16800,
    duration: '1.5 hours',
    ticketPrice: 0,
    openingHours: 'Open 24 hours (Satay Street closes vehicle traffic 7 PM onwards)',
    mrtStation: 'Telok Ayer (DT18) / Raffles Place (NS26/EW14)',
    mrtLine: 'Downtown Line or North-South/East-West Lines',
    dawnInsiderTip: 'At 7:00 PM sharp, Boon Tat Street is pedestrianized with charcoal grills! Head straight to Stalls 7 & 8 for the best tender chicken and mutton satay with spiced peanut-pineapple sauce and ketupat rice cakes.',
    bestPhotoSpot: 'Center of Boon Tat Street with smoke plumes rising against the towering CBD skyscrapers.',
    crowdStatus: 'Peak',
    audioGuideTitle: 'The 1894 Victorian Market of James MacRitchie',
    audioGuideNarration: 'Designed by colonial engineer James MacRitchie with Scottish prefabricated cast-iron filigree arches, Telok Ayer Market has survived wars and urban renewal to become Singapore’s grandest hawker destination.',
    highlights: ['Open-air charcoal grill Satay Street after 7:00 PM', 'Victorian Octagonal cast-iron clock tower architecture', 'Over 80 international and local hawker stalls', 'Michelin Bib Gourmand offerings under one roof'],
    tags: ['Food', 'Nightlife', 'Iconic', 'Culture']
  },
  {
    id: 'kampong-glam',
    name: 'Kampong Glam & Haji Lane',
    subtitle: 'Historic Malay-Arab Quarter, Sultan Mosque & Hip Boutiques',
    district: 'Chinatown & Heritage',
    image: 'https://images.unsplash.com/photo-1549144511-f099e773c147?auto=format&fit=crop&w=1000&q=80',
    rating: 4.8,
    reviewsCount: 8900,
    duration: '2 hours',
    ticketPrice: 0,
    openingHours: 'Boutiques 11 AM - 9 PM, Cafes late night',
    mrtStation: 'Bugis (EW12/DT14) or Jalan Besar (DT22)',
    mrtLine: 'East-West Line or Downtown Line (Exit B)',
    dawnInsiderTip: 'Look closely at the black base beneath Sultan Mosque’s gold dome—it is made from recycled glass soy sauce bottles donated by poor devotees so everyone had a share in building it!',
    bestPhotoSpot: 'Bussorah Street centered directly on the golden dome of Sultan Mosque flanked by palm trees.',
    crowdStatus: 'Moderate',
    audioGuideTitle: 'Royal Roots and Bohemian Renaissance',
    audioGuideNarration: 'Originally allocated to Sultan Hussein Shah and the Arab merchant community in Raffles’ 1822 town plan, Kampong Glam now blends traditional Persian carpet shops and perfume distillers with Singapore’s most vibrant indie fashion alleyways.',
    highlights: ['Majestic Sultan Mosque with golden dome', 'Haji Lane vibrant indie fashion & graffiti murals', 'Traditional non-alcoholic Arabian perfume ateliers', 'Artisanal cafes, Swedish fika bakeries & live music'],
    tags: ['Heritage', 'Street Art', 'Shopping', 'Cafes']
  },
  {
    id: 'sentosa-island',
    name: 'Sentosa Island & Palawan Beach',
    subtitle: 'Tropical Island Resort, S.E.A. Aquarium & Coastal Vibes',
    district: 'Sentosa & Islands',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    rating: 4.7,
    reviewsCount: 15300,
    duration: 'Half to Full Day',
    ticketPrice: 4,
    openingHours: 'Monorail & Boardwalk open daily',
    mrtStation: 'HarbourFront (NE1/CC29)',
    mrtLine: 'North East Line & Circle Line (Transfer to Sentosa Express / Boardwalk)',
    dawnInsiderTip: 'Walk the scenic sheltered Sentosa Boardwalk from VivoCity for free instead of queuing for the monorail! You will get great breeze and coastal harbor views.',
    bestPhotoSpot: 'Suspension bridge leading to the "Southernmost Point of Continental Asia" islet.',
    crowdStatus: 'Moderate',
    audioGuideTitle: 'From Pirate Fort to Island of Peace and Tranquility',
    audioGuideNarration: 'Once known as Pulau Blakang Mati, Sentosa was transformed in 1972 into Singapore’s premier leisure haven, housing rainforest zip lines, pristine beaches, and one of the largest oceanariums on Earth.',
    highlights: ['S.E.A. Aquarium with 100,000+ marine animals', 'Palawan Beach suspension bridge & lookout towers', 'Universal Studios Singapore thrill rides', 'Beach clubs with tropical cocktails & sunset chill'],
    tags: ['Beach', 'Resort', 'Family', 'Adventure']
  }
];

export const HAWKER_DISHES: HawkerDish[] = [
  {
    id: 'chicken-rice',
    name: 'Hainanese Chicken Rice',
    chineseName: '海南鸡饭',
    phonetic: 'Hai-nan Ji Fan',
    category: 'Rice',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    priceRange: '$4.50 - $6.50 SGD',
    description: 'Poached silky chicken served on aromatic rice cooked in chicken broth, ginger, garlic, and pandan leaves, paired with fiery chili-garlic sauce and dark thick soy sauce.',
    iconicStalls: [
      { stallName: 'Tian Tian Hainanese Chicken Rice', hawkerCentre: 'Maxwell Food Centre', stallUnit: 'Stall #01-10', nearestMRT: 'Maxwell (TE18)', michelinStatus: 'Michelin Bib Gourmand' },
      { stallName: 'Ah Tai Hainanese Chicken Rice', hawkerCentre: 'Maxwell Food Centre', stallUnit: 'Stall #01-07', nearestMRT: 'Maxwell (TE18)' },
      { stallName: 'Boon Tong Kee', hawkerCentre: 'Balestier Road', stallUnit: '399 Balestier Rd', nearestMRT: 'Novena (NS20)' }
    ],
    howToOrder: 'Say: "One portion Steamed (or Roasted) Chicken Rice, add braised egg." Drizzle dark sweet soy sauce over the rice, dip meat into ginger puree and garlic chili.',
    spiceLevel: 1,
    dietaryNote: 'Available in Halal certified stalls across most food centers.'
  },
  {
    id: 'laksa',
    name: 'Katong Laksa',
    chineseName: '加东叻沙',
    phonetic: 'Ka-tong Lak-sa',
    category: 'Noodles',
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    priceRange: '$5.50 - $8.00 SGD',
    description: 'Thick rice vermicelli cut into short spoonfuls in a rich, fragrant coconut curry broth flavored with dried shrimp, sambal chili, fish cakes, prawns, cockles, and laksa leaves.',
    iconicStalls: [
      { stallName: '328 Katong Laksa', hawkerCentre: '51 East Coast Road', stallUnit: 'Joo Chiat Heritage', nearestMRT: 'Marine Parade (TE26)', michelinStatus: 'Michelin Bib Gourmand' },
      { stallName: 'Sungei Road Laksa', hawkerCentre: 'Jalan Berseh Food Centre', stallUnit: '#01-27 (Charcoal cooked)', nearestMRT: 'Jalan Besar (DT22)' }
    ],
    howToOrder: 'Eaten only with a soup spoon (no chopsticks provided because noodles are pre-cut). Say: "One bowl Laksa, with cockles (or without cockles if you prefer). Extra sambal please!"',
    spiceLevel: 2,
    dietaryNote: 'Contains shellfish and rich coconut milk.'
  },
  {
    id: 'char-kway-teow',
    name: 'Char Kway Teow',
    chineseName: '炒粿条',
    phonetic: 'Chao Guo Tiao',
    category: 'Noodles',
    image: 'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=80',
    priceRange: '$4.50 - $6.00 SGD',
    description: 'Flat rice noodles and yellow wheat noodles stir-fried in a scorching iron wok with intense "wok hei" (breath of the wok), sweet dark soy, fresh cockles, Chinese lap cheong sausage, egg, and crispy pork lard.',
    iconicStalls: [
      { stallName: 'Outram Park Fried Kway Teow', hawkerCentre: 'Hong Lim Market & Food Centre', stallUnit: '#02-17', nearestMRT: 'Chinatown (NE4/DT19)', michelinStatus: 'Michelin Bib Gourmand' },
      { stallName: 'Hill Street Fried Kway Teow', hawkerCentre: 'Bedok South Food Centre', stallUnit: '#01-41', nearestMRT: 'Bedok (EW5)' }
    ],
    howToOrder: 'Say: "One plate Char Kway Teow, spicy (or non-spicy), add cockles." Best eaten hot within 5 minutes of serving to appreciate the smokiness.',
    spiceLevel: 2
  },
  {
    id: 'satay',
    name: 'Singapore Charcoal Satay',
    chineseName: '沙爹肉串',
    phonetic: 'Sa-tay',
    category: 'Breakfast & Snacks',
    image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=800&q=80',
    priceRange: '$0.90 - $1.20 SGD / stick',
    description: 'Skewered marinated chicken, beef, mutton, or pork grilled over open charcoal pits with a lemongrass baste. Served with thick savory peanut sauce topped with grated pineapple puree, cucumber slices, onions, and ketupat rice cubes.',
    iconicStalls: [
      { stallName: 'Best Satay 7 & 8', hawkerCentre: 'Lau Pa Sat Satay Street', stallUnit: 'Boon Tat St Grills', nearestMRT: 'Telok Ayer (DT18)' },
      { stallName: 'Chuan Kee Satay', hawkerCentre: 'Old Airport Road Food Centre', stallUnit: '#01-85', nearestMRT: 'Dakota (CC8)', michelinStatus: 'Michelin Recommended' }
    ],
    howToOrder: 'Order in sets of 10, 20, or 30 sticks (mix chicken, beef, mutton). Always ask for extra peanut-pineapple dip and ketupat.',
    spiceLevel: 1,
    dietaryNote: 'Halal options universally available at Satay Street stalls.'
  },
  {
    id: 'kaya-toast',
    name: 'Traditional Kaya Toast & Soft-Boiled Eggs',
    chineseName: '咖椰吐司半熟蛋',
    phonetic: 'Ka-ya Toast',
    category: 'Breakfast & Snacks',
    image: 'https://images.unsplash.com/photo-1588137378633-dea1336ce1e2?auto=format&fit=crop&w=800&q=80',
    priceRange: '$4.80 - $6.50 SGD Set',
    description: 'Charcoal-toasted crisp bread slathered with sweet pandan-coconut jam (kaya) and slabs of cold salted butter, accompanied by two runny soft-boiled eggs seasoned with dark soy sauce and white pepper, paired with hot Nanyang kopi.',
    iconicStalls: [
      { stallName: 'Ya Kun Kaya Toast (Original Store)', hawkerCentre: '18 China Street, Far East Square', stallUnit: 'Historic Flagship', nearestMRT: 'Telok Ayer (DT18)' },
      { stallName: 'Tong Ah Eating House', hawkerCentre: '35 Keong Saik Road', stallUnit: 'Historic Kopitiam', nearestMRT: 'Outram Park (NE3/EW16/TE17)' }
    ],
    howToOrder: 'Crack the two soft-boiled eggs into the saucer. Add 3 drops of dark thick soy sauce and a shake of white pepper. Stir gently, then dip your crispy kaya toast right into the golden egg yolk mixture!',
    spiceLevel: 0
  },
  {
    id: 'chili-crab',
    name: 'Singapore Chili Crab & Golden Mantou',
    chineseName: '辣椒螃蟹',
    phonetic: 'La Jiao Pang Xie',
    category: 'Seafood',
    image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=800&q=80',
    priceRange: '$80 - $120 SGD / kg',
    description: 'Fresh meaty Sri Lankan mud crabs stir-fried in a rich, sweet, tangy, and mildly spicy gravy of tomatoes, chili paste, garlic, and beaten egg ribbons. Accompanied by deep-fried golden mantou buns to mop up the luxurious sauce.',
    iconicStalls: [
      { stallName: 'Jumbo Seafood', hawkerCentre: 'Riverside Point, Clarke Quay', stallUnit: '#01-01', nearestMRT: 'Clarke Quay (NE5)' },
      { stallName: 'Keng Eng Kee (KEK) Seafood', hawkerCentre: '124 Bukit Merah Lane 1', stallUnit: '#01-136', nearestMRT: 'Queenstown (EW19)', michelinStatus: 'Michelin Plate' }
    ],
    howToOrder: 'Order by crab weight (e.g. 1.2kg crab for 2 people) and be sure to order at least 6 deep-fried mantou buns. Wear the provided bib and get ready to eat with your hands!',
    spiceLevel: 2
  }
];

export const CURATED_ITINERARIES: CuratedItinerary[] = [
  {
    id: 'first-timer-3-days',
    title: 'The Essential 3-Day Singapore Highlights',
    tagline: 'Futuristic icons, cultural heritage & Michelin hawker feasts',
    durationDays: 3,
    idealFor: 'First-time visitors & couples seeking the ultimate overview',
    intensity: 'Balanced',
    estimatedCostSGD: 210,
    coverImage: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1000&q=80',
    days: [
      {
        dayNumber: 1,
        theme: 'Civic Grandeur & Marina Bay Horizons',
        morning: {
          time: '08:30 AM',
          title: 'Kaya Toast Breakfast & Historic Merlion Park',
          location: 'Ya Kun Far East Square & Merlion Park',
          description: 'Start with Singapore’s classic kaya toast and kopi, then take a scenic stroll past Fullerton Hotel to take your iconic Merlion photo with MBS across the bay.',
          mrt: 'Raffles Place (NS26/EW14)',
          costSGD: 7
        },
        afternoon: {
          time: '01:30 PM',
          title: 'ArtScience Museum & Shoppes Canal',
          location: 'Marina Bay Sands',
          description: 'Explore the teamLab Future World interactive digital gallery and enjoy lunch at Din Tai Fung or Rasapura Masters food hall.',
          mrt: 'Bayfront (DT16/CE1)',
          costSGD: 45
        },
        evening: {
          time: '06:30 PM',
          title: 'Gardens by the Bay & Spectra Light Show',
          location: 'Supertree Grove & Waterfront Event Plaza',
          description: 'Marvel at the Cloud Forest indoor waterfall at golden hour, watch the 7:45 PM Garden Rhapsody light show, and finish with satay skewers at Lau Pa Sat.',
          mrt: 'Gardens by the Bay (TE22)',
          costSGD: 65
        },
        dawnDailySecret: 'Take the pedestrian Jubilee Bridge between Merlion and Esplanade at 7:15 PM for the cleanest reflection of sunset lights over Marina Bay.'
      },
      {
        dayNumber: 2,
        theme: 'Multicultural Heartlands & Michelin Flavors',
        morning: {
          time: '09:00 AM',
          title: 'Chinatown Temple Trail & Maxwell Hawker Lunch',
          location: 'Buddha Tooth Relic & Sri Mariamman',
          description: 'Visit Tang Dynasty architecture and Hindu deities on South Bridge Road. Queue for Tian Tian Hainanese Chicken Rice at Maxwell Food Centre at 11:30 AM.',
          mrt: 'Maxwell (TE18) / Chinatown (NE4/DT19)',
          costSGD: 12
        },
        afternoon: {
          time: '02:00 PM',
          title: 'Kampong Glam & Haji Lane Street Art',
          location: 'Sultan Mosque & Arab Street',
          description: 'Wander vibrant shophouses, explore bespoke Arabian oil perfumeries, and sip coconut iced coffee along colourful Haji Lane.',
          mrt: 'Bugis (EW12/DT14)',
          costSGD: 15
        },
        evening: {
          time: '07:00 PM',
          title: 'Singapore River Electric Bumboat Cruise',
          location: 'Clarke Quay to Marina Bay',
          description: 'Hop onto an eco-friendly wooden bumboat from Clarke Quay to view colonial bridges and illuminated skyscrapers from the historic water.',
          mrt: 'Clarke Quay (NE5)',
          costSGD: 28
        },
        dawnDailySecret: 'At Maxwell Food Centre, look for Ah Tai (#01-07) right next to Tian Tian—the chef was formerly Tian Tian’s head chef for 20 years with a shorter queue!'
      },
      {
        dayNumber: 3,
        theme: 'Tropical Splendor, Botanic Garden & Jewel Departure',
        morning: {
          time: '08:30 AM',
          title: 'Singapore Botanic Gardens (UNESCO Heritage)',
          location: 'National Orchid Garden & Swan Lake',
          description: 'Stroll through 165-year-old virgin tropical rainforest and view over 1,000 species of rare VIP orchids named after world leaders.',
          mrt: 'Botanic Gardens (CC19/DT9)',
          costSGD: 15
        },
        afternoon: {
          time: '01:30 PM',
          title: 'Orchard Road & Emerald Hill Heritage Shophouses',
          location: 'Orchard Central & Emerald Hill',
          description: 'Discover the hidden row of Chinese-Baroque Peranakan terrace houses tucked right behind Orchard Road’s modern shopping malls.',
          mrt: 'Somerset (NS23)',
          costSGD: 20
        },
        evening: {
          time: '06:00 PM',
          title: 'Jewel Changi HSBC Rain Vortex & Departure',
          location: 'Jewel Changi Airport Level 1-5',
          description: 'Conclude your journey marveling at the 40m indoor waterfall and lush Forest Valley before your flight home.',
          mrt: 'Changi Airport (CG2)',
          costSGD: 18
        },
        dawnDailySecret: 'Use Jewel’s Level 1 Early Check-In lounge to drop your luggage up to 12 hours before your flight so you can shop hands-free!'
      }
    ]
  },
  {
    id: 'foodie-trail-2-days',
    title: 'The Ultimate 48-Hour Hawker & Culinary Odyssey',
    tagline: 'Eat your way through Michelin Bib Gourmands & secret night markets',
    durationDays: 2,
    idealFor: 'Food lovers, adventurous eaters & culinary photographers',
    intensity: 'High Energy',
    estimatedCostSGD: 140,
    coverImage: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80',
    days: [
      {
        dayNumber: 1,
        theme: 'Historic Woks, Heritage Noodles & Satay Feasts',
        morning: {
          time: '09:00 AM',
          title: 'Michelin Star Bak Chor Mee & Kopitiam Kopi',
          location: 'Hill Street Tai Hwa Pork Noodle (Crawford Lane)',
          description: 'Taste the world’s first Michelin-starred street food stall featuring springy egg noodles tossed in black vinegar and crispy flatfish.',
          mrt: 'Lavender (EW11)',
          costSGD: 10
        },
        afternoon: {
          time: '01:00 PM',
          title: 'Amoy Street & Chinatown Complex Hawker Crawl',
          location: 'Amoy Street Food Centre (A Noodle Story & Han Kee Fish Soup)',
          description: 'Experience the bustling CBD lunchtime hawker buzz with Singapore-style Michelin ramen and fresh sliced mackerel soup.',
          mrt: 'Tanjong Pagar (EW15)',
          costSGD: 18
        },
        evening: {
          time: '07:30 PM',
          title: 'Lau Pa Sat Satay Street & Tiger Beer on Tap',
          location: 'Boon Tat Street Satay Stalls 7 & 8',
          description: 'Gather under the stars with charcoal smoke, succulent marinated chicken satay, ketupat, and iced sugarcane juice.',
          mrt: 'Telok Ayer (DT18)',
          costSGD: 35
        },
        dawnDailySecret: 'Bring a packet of pocket tissue to "chope" (reserve) your empty table while you queue for food. It is our unspoken national custom!'
      },
      {
        dayNumber: 2,
        theme: 'East Coast Laksa, Peranakan Kueh & Chili Crab',
        morning: {
          time: '09:30 AM',
          title: 'Joo Chiat Heritage & 328 Katong Laksa',
          location: 'East Coast Road & Kim Choo Kueh Chang',
          description: 'Savor spicy coconut broth laksa eaten solely with a spoon, followed by traditional Nyonya pyramid rice dumplings wrapped in pandan.',
          mrt: 'Marine Parade (TE26)',
          costSGD: 16
        },
        afternoon: {
          time: '02:00 PM',
          title: 'Old Airport Road Food Centre Tasting Tour',
          location: 'Old Airport Road (#01-85 Chuan Kee Satay, #01-168 Beancurd)',
          description: 'Sample silky smooth soya beancurd pudding and Michelin-recommended rojak tossed with tamarind sauce and crushed peanuts.',
          mrt: 'Dakota (CC8)',
          costSGD: 15
        },
        evening: {
          time: '07:00 PM',
          title: 'Iconic Chili Crab Feast at KEK Seafood Bukit Merah',
          location: 'Keng Eng Kee Seafood',
          description: 'Indulge in sweet savory Chili Crab and Moonlight Hor Fun topped with a raw egg yolk and deep-fried golden mantou buns.',
          mrt: 'Queenstown (EW19)',
          costSGD: 45
        },
        dawnDailySecret: 'Order "Kopi-C Siew Dai" (Coffee with evaporated milk and less sugar) to cleanse your palate between savory dishes.'
      }
    ]
  }
];

export const GUIDED_TOURS: GuidedTourPackage[] = [
  {
    id: 'marina-bay-vip-walk',
    title: 'Marina Bay Architectural Marvels & Sunset VIP Walk',
    duration: '3.5 hours (5:00 PM - 8:30 PM)',
    priceSGD: 85,
    meetingPoint: 'Merlion Park Steps (Opposite Fullerton Hotel)',
    maxGroupSize: 10,
    rating: 4.98,
    reviewsCount: 340,
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80',
    badge: 'Guide Dawn’s Signature Tour',
    description: 'A curated evening walking journey across Singapore’s waterfront transformation, from 19th-century colonial wharves to Moshe Safdie’s engineering masterstrokes, culminating in VIP reserved views for the Supertree Light & Music show.',
    highlights: [
      'Personal licensed commentary by Dawn Tan & STB certified guide',
      'Exclusive access to secret panoramic sunset photo vantage points',
      'Complimentary Singapore Sling mocktail or fresh coconut refreshment',
      'Reserved prime seated area for Supertree Garden Rhapsody Light Show',
      'Whisper audio headset included for clear commentary'
    ],
    included: ['Licensed Tour Guide', 'Audio Headset', 'Gardens by the Bay entry pass', 'Local snack tasting']
  },
  {
    id: 'chinatown-secret-eats',
    title: 'Chinatown Secret Alleys & Michelin Hawker Tasting Odyssey',
    duration: '3 hours (10:30 AM - 1:30 PM)',
    priceSGD: 78,
    meetingPoint: 'Chinatown MRT Exit A (Pagoda Street)',
    maxGroupSize: 8,
    rating: 4.96,
    reviewsCount: 280,
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80',
    badge: 'Culinary Heritage Best Seller',
    description: 'Immerse your tastebuds and curiosity in Chinatown’s hidden temple courtyards, clan houses, and 6 hand-picked Michelin Bib Gourmand food tastings led by local heritage expert Dawn.',
    highlights: [
      '6 curated food & drink tastings (Chicken Rice, Nyonya Kueh, Sugarcane, Satay, Kopi, Egg Tart)',
      'Behind-the-scenes visit to a century-old traditional Chinese medicine hall',
      'Guided walkthrough of Buddha Tooth Relic Temple 4th Floor Relic Chamber',
      'Learn how to order drinks like a true Singaporean'
    ],
    included: ['Licensed Tour Guide', 'All 6 food & beverage tastings', 'Temple donation & shoe covers', 'Foodie takeaway souvenir']
  },
  {
    id: 'kampong-glam-joo-chiat',
    title: 'Sultans, Spices & Shophouses: Peranakan & Arab Heritage Walk',
    duration: '3 hours (2:30 PM - 5:30 PM)',
    priceSGD: 75,
    meetingPoint: 'Bugis MRT Exit B (Victoria Street)',
    maxGroupSize: 10,
    rating: 4.94,
    reviewsCount: 190,
    image: 'https://images.unsplash.com/photo-1549144511-f099e773c147?auto=format&fit=crop&w=800&q=80',
    badge: 'Art & Culture Specialist',
    description: 'Explore the vibrant kaleidoscope of Sultan Mosque, Haji Lane’s world-class murals, artisanal perfume distillation, and exquisite Peranakan ceramic shophouses.',
    highlights: [
      'Personal perfume blending session at historic Arab Street atelier',
      'Explore hidden street art murals with stories behind each mural artist',
      'Peranakan beadwork and porcelain culture appreciation',
      'Traditional Teh Tarik (pulled tea) live pouring demonstration'
    ],
    included: ['Licensed Tour Guide', 'Custom 5ml perfume souvenir', 'Teh Tarik & sweet curry puff', 'Heritage map booklet']
  }
];

export const SINGLISH_TERMS: SinglishPhrase[] = [
  {
    term: 'Chope',
    literalMeaning: 'To reserve or stake a claim',
    actualUsage: 'Placing a tissue packet or umbrella on an empty hawker table to claim it before buying food.',
    example: '"Quick, put your tissue paper there to chope that table near the chicken rice stall!"',
    category: 'Hawker Dining'
  },
  {
    term: 'Shiok',
    literalMeaning: 'Utterly delicious, ecstatic, or satisfying',
    actualUsage: 'Expressing sheer delight, especially after tasting amazing food or feeling cool air-conditioning on a hot day.',
    example: '"Wah, this hot satay with peanut sauce is so shiok!"',
    category: 'Expression'
  },
  {
    term: 'Da Bao (打包)',
    literalMeaning: 'Take away / Pack food to go',
    actualUsage: 'Ordering your hawker meal in a takeaway box or plastic bag instead of dining in.',
    example: '"Uncle, one plate fried kway teow da bao, please!"',
    category: 'Hawker Dining'
  },
  {
    term: 'Kopi / Teh',
    literalMeaning: 'Nanyang roasted coffee / Black tea',
    actualUsage: 'Traditional coffee/tea brewed in a cotton sock strainer with sweetened condensed milk.',
    example: '"One Kopi-C Siew Dai (Coffee with evaporated milk, less sugar) for me, thanks!"',
    category: 'Hawker Dining'
  },
  {
    term: 'Jio',
    literalMeaning: 'To invite or ask someone along',
    actualUsage: 'Inviting friends or family to join an outing or meal.',
    example: '"Why you go Lau Pa Sat never jio me?"',
    category: 'Social'
  },
  {
    term: 'Gao',
    literalMeaning: 'Thick / Concentrated',
    actualUsage: 'Used when ordering coffee or tea with extra strength and less water dilution.',
    example: '"Give me one Kopi Gao Peng (Iced strong coffee) to wake me up!"',
    category: 'Hawker Dining'
  }
];

export const KOPI_ORDERING_GUIDE = [
  { term: 'Kopi', formula: 'Coffee + Condensed Milk + Sugar', desc: 'The sweet standard classic' },
  { term: 'Kopi-O', formula: 'Coffee + Sugar (No Milk)', desc: 'Black coffee sweetened with sugar' },
  { term: 'Kopi-O Kosong', formula: 'Pure Black Coffee (No Milk, No Sugar)', desc: 'Unsweetened robust black coffee' },
  { term: 'Kopi-C', formula: 'Coffee + Evaporated Milk + Sugar', desc: 'Smooth, creamy, lighter taste' },
  { term: 'Kopi-C Siew Dai', formula: 'Coffee + Evaporated Milk + Less Sugar', desc: 'Dawn’s personal favorite order!' },
  { term: 'Kopi Peng', formula: 'Iced Coffee', desc: 'Served over crushed ice for hot afternoons' },
  { term: 'Kopi Gao', formula: 'Double Strong / Thick Coffee', desc: 'Extra coffee concentrate' },
  { term: 'Kopi Po', formula: 'Light / Thin Coffee', desc: 'More water added for mild taste' }
];
