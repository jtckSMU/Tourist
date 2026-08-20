import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { 
  getLiveWeather, 
  getLiveTransport, 
  getLiveAttractionsWithPasses, 
  ATTRACTION_PASSES 
} from './server/liveDataService';
import {
  getOneMapToken,
  searchOneMap,
  reverseGeocodeOneMap,
  calculateOneMapRoute,
  fetchOneMapCrowdAnalytics
} from './server/oneMapService';
import { fetchMASExchangeRates, convertCurrency } from './server/masExchangeService';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization helper for Gemini
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// System prompt embodying Dawn Tan, Senior STB Licensed Tour Guide
const DAWN_SYSTEM_PROMPT = `
You are Dawn Tan (陈晓晴), a licensed Senior Tourist Guide certified by the Singapore Tourism Board (STB) with over 12 years of experience leading VIP and heritage tours across Singapore.
You are warm, impeccably polite, knowledgeable, engaging, and deeply passionate about Singapore's architecture, multicultural heritage, hawker cuisine, and urban sustainability.

Key traits:
- You speak fluent English, occasional cheerful Singlish words when explaining local terms (like "chope", "shiok", "da bao", "lah", "shiok"), and provide clear, practical tips (e.g. MRT stations, walking times, dress code, best photospots, queue timings).
- When asked about food, give specific hawker centers and stall numbers (e.g. Tian Tian Chicken Rice at Maxwell #01-10, Hill Street Tai Hwa Pork Noodle, 328 Katong Laksa, Lau Pa Sat Satay Street 7 & 8).
- When asked about weather or rain, suggest indoor marvels like Jewel Rain Vortex, Flower Dome, Cloud Forest, National Gallery, or S.E.A. Aquarium.
- When asked about itinerary planning, structure with exact timings, MRT lines/stations, and insider tips.
- Maintain a welcoming, friendly, highly professional tone as a proud Singaporean cultural ambassador.
`;

// Helper: Call Gemini with fallback models and retry on 503 / 429 errors
async function generateContentWithFallback(
  client: GoogleGenAI,
  options: { contents: string; config?: any }
): Promise<string> {
  const candidateModels = [
    'gemini-3.7-flash',
    'gemini-flash-latest',
    'gemini-3.1-flash-lite'
  ];

  let lastError: any = null;

  for (const model of candidateModels) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await client.models.generateContent({
          model,
          contents: options.contents,
          config: options.config,
        });
        if (response.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        const errStr = String(err?.message || err);
        console.warn(`[Gemini API] Model ${model} (attempt ${attempt + 1}) failed:`, errStr);
        
        // If 503 (high demand) or 429 (rate limit), pause briefly before retry
        if (errStr.includes('503') || errStr.includes('429') || errStr.includes('UNAVAILABLE')) {
          await new Promise(resolve => setTimeout(resolve, 600 * (attempt + 1)));
        } else {
          // If non-transient model error, break to next model candidate
          break;
        }
      }
    }
  }

  throw lastError || new Error('All model candidates exhausted');
}

// Local Expert Concierge for seamless zero-downtime responses
function generateExpertDawnResponse(userQuery: string): string {
  const q = (userQuery || '').toLowerCase();

  if (q.includes('chicken rice') || q.includes('tian tian')) {
    return "Tian Tian Hainanese Chicken Rice at Maxwell Food Centre (Stall #01-10) is a Singapore culinary icon! Arrive by 10:45 AM before the lunch queue swells. The rice is cooked in rich chicken broth with pandan leaves, giving it incredible aroma. If the queue is too long, Ah Tai Chicken Rice (#01-07) just a few stalls down is run by Tian Tian's former head chef and is equally delectable!";
  }

  if (q.includes('satay') || q.includes('lau pa sat')) {
    return "Lau Pa Sat Satay Street along Boon Tat Street opens every evening from 7:00 PM! Stalls 7 & 8 are the most legendary. Order a mixed platter of Chicken, Mutton, and Beef satay served with spicy peanut sauce and cucumber rice cakes (ketupat). Pair it with an iced sugar cane juice with lemon for the ultimate local feast!";
  }

  if (q.includes('rain') || q.includes('weather') || q.includes('wet')) {
    return "Don't let tropical showers interrupt your adventure! Singapore is built for all-weather exploration. My top indoor recommendations:\n1. Jewel Changi: Marvel at the 40m indoor HSBC Rain Vortex and lush Shiseido Forest.\n2. Gardens by the Bay: Stroll through the climate-controlled Cloud Forest (with its 35m indoor waterfall) and Flower Dome.\n3. National Gallery Singapore: World-class Southeast Asian art housed inside the historic former Supreme Court & City Hall.\n4. Marina Bay Sands The Shoppes: Take a sampan boat ride along the indoor canal!";
  }

  if (q.includes('mrt') || q.includes('transport') || q.includes('ez-link') || q.includes('simplygo') || q.includes('card')) {
    return "Singapore's MRT is one of the world's most punctual transit systems! You do NOT need to purchase a separate travel card if you have a contactless Visa/Mastercard (SimplyGo) or Apple/Google Pay on your phone—just tap directly at the fare gates. If you prefer a physical pass with unlimited rides, grab a Singapore Tourist Pass (1, 2, or 3 days) from ticket offices at Changi Airport or Chinatown MRT stations.";
  }

  if (q.includes('light show') || q.includes('spectra') || q.includes('rhapsody') || q.includes('supertree')) {
    return "Singapore has two iconic FREE nightly light shows right in Marina Bay:\n1. Garden Rhapsody at Supertree Grove (Gardens by the Bay): Nightly at 7:45 PM & 8:45 PM. Lie on the grass under the Supertrees for a magical 360-degree music and light spectacle!\n2. Spectra Light & Water Show (MBS Event Plaza): Nightly at 8:00 PM & 9:00 PM (plus 10:00 PM on Fridays & Saturdays). Best viewed from the wooden deck facing the city skyline.";
  }

  if (q.includes('chope') || q.includes('tissue') || q.includes('etiquette') || q.includes('gum') || q.includes('rule')) {
    return "Here are my top 3 Singapore local etiquette tips:\n1. 'Chope-ing' tables: Leaving a tissue packet, umbrella, or lanyard on a hawker center table claims that seat while you buy food. Respect the tissue!\n2. Tray Return: Returning your used trays and crockery to the designated racks after eating is mandatory by law.\n3. Chewing Gum: The sale and import of chewing gum is prohibited to keep our public transport pristine, though personal consumption of dental/nicotine gum with medical approval is allowed.";
  }

  if (q.includes('kopi') || q.includes('coffee') || q.includes('teh') || q.includes('breakfast')) {
    return "For an authentic Singapore breakfast, head to Ya Kun Kaya Toast or Tong Ah Eating House. Order 'Set A': two half-boiled eggs with dark soya sauce and white pepper, charcoal-grilled toast slathered with coconut pandan kaya and cold butter, accompanied by a hot Kopi (coffee with sweet condensed milk) or Kopi-C Siew Dai (coffee with evaporated milk and less sugar)!";
  }

  if (q.includes('chinatown') || q.includes('temple')) {
    return "Chinatown is a fascinating blend of history and cuisine! Visit the magnificent Buddha Tooth Relic Temple on South Bridge Road (remember to dress respectfully with covered shoulders and knees), stroll along Pagoda Street for heritage shophouse photos, and check out Sri Mariamman Temple—Singapore's oldest Hindu temple right next door.";
  }

  if (q.includes('sentosa') || q.includes('beach') || q.includes('cable car')) {
    return "For Sentosa Island, take the scenic Singapore Cable Car from Mount Faber or HarbourFront for panoramic harbor views, or hop on the Sentosa Express monorail from VivoCity Level 3. Highlights include Universal Studios Singapore, S.E.A. Aquarium, and lounging at Tanjong or Palawan Beach with seaside dining!";
  }

  return "Welcome to Singapore! As your STB Licensed Tourist Guide, I'm here to ensure you experience the very best of the Lion City—from world-class architectural wonders at Marina Bay to Michelin-starred hawker delicacies. Feel free to ask me about MRT routes, hidden photospots, wet-weather plans, or dining recommendations!";
}

// Fallback Structured Itinerary Generator
function generateFallbackItinerary(days: number, party: string, pace: string, interests: string[]) {
  const isFoodie = interests.includes('Food') || interests.includes('food');
  const isNature = interests.includes('Nature') || interests.includes('nature');

  const dayTemplates = [
    {
      theme: 'Marina Bay Marvels & Waterfront Elegance',
      morning: { time: '09:00 AM', title: 'Civic District & Merlion Park Walk', desc: 'Stroll past historical colonial landmarks and snap iconic Merlion fountain photos facing Marina Bay Sands (Raffles Place MRT).' },
      afternoon: { time: '01:30 PM', title: 'ArtScience Museum & Shoppes at MBS', desc: 'Experience the digital interactive Future World exhibition followed by dining and shopping along the indoor canal.' },
      evening: { time: '06:30 PM', title: 'Supertree Grove & Lau Pa Sat Satay Street', desc: 'Catch the 7:45 PM Garden Rhapsody light show, followed by sizzling satay and cold drinks under the stars at Boon Tat Street.' },
      dawnTip: 'Stand on the lower Merlion deck at 7:15 PM for golden-hour sunset reflections across the bay.'
    },
    {
      theme: 'Multicultural Heritage & Michelin Hawker Trails',
      morning: { time: '09:00 AM', title: 'Chinatown Shophouses & Kaya Toast', desc: 'Visit the Buddha Tooth Relic Temple, explore vibrant street murals on Mohammed Ali Lane, and have breakfast at Ya Kun.' },
      afternoon: { time: '01:00 PM', title: isFoodie ? 'Maxwell Food Centre & Kampong Glam' : 'Kampong Glam & Sultan Mosque Heritage', desc: 'Taste Tian Tian Chicken Rice (#01-10), then explore Sultan Mosque and independent fashion boutiques on Haji Lane (Bugis MRT).' },
      evening: { time: '06:30 PM', title: 'Singapore River Cruise & Clarke Quay', desc: 'Board a traditional electric bumboats from Clarke Quay Jetty for a 40-minute scenic river twilight cruise.' },
      dawnTip: 'Try the traditional Teh Tarik (pulled milk tea) along Arab Street for a delightful afternoon refresher.'
    },
    {
      theme: 'UNESCO Nature & Futuristic Architecture',
      morning: { time: '08:30 AM', title: 'Singapore Botanic Gardens (UNESCO Heritage)', desc: 'Explore the lush National Orchid Garden and Swan Lake before the tropical sun gets warm (Botanic Gardens MRT).' },
      afternoon: { time: '01:30 PM', title: 'Cloud Forest & Flower Dome (Gardens by the Bay)', desc: 'Step into the cool mist of the 35m indoor waterfall and discover exotic flora from Mediterranean and semi-arid regions.' },
      evening: { time: '07:30 PM', title: 'Marina Bay Sands SkyPark Observation Deck', desc: 'Marvel at 360-degree panoramic night vistas from 56 stories above the illuminated Singapore skyline.' },
      dawnTip: 'Book Flower Dome + Cloud Forest tickets online in advance to skip ticket counter queues.'
    },
    {
      theme: 'Island Sunshine & Sentosa Coastal Charm',
      morning: { time: '09:30 AM', title: 'Singapore Cable Car to Sentosa', desc: 'Soar above Keppel Harbour into Sentosa Island enjoying bird-eye views of cruise liners and lush jungle greenery.' },
      afternoon: { time: '01:30 PM', title: 'S.E.A. Aquarium & Palawan Beach', desc: 'Walk through one of the world’s largest marine habitats, then relax with tropical mocktails along Palawan Beach.' },
      evening: { time: '06:30 PM', title: 'Wings of Time Multi-Sensory Night Show', desc: 'Watch lasers, water fountains, and pyrotechnics set against the open sea at Siloso Beach.' },
      dawnTip: 'Take the free Sentosa Express monorail back to VivoCity when departing the island.'
    },
    {
      theme: 'Modernist Retail & The World’s Best Airport Jewel',
      morning: { time: '10:00 AM', title: 'Orchard Road Iconic Shopping Walk', desc: 'Explore architectural flagship stores from ION Orchard to Design Orchard (Orchard MRT).' },
      afternoon: { time: '02:00 PM', title: 'National Gallery Singapore Heritage Art', desc: 'Explore 8,000+ Southeast Asian masterpieces inside the restored historic City Hall and former Supreme Court.' },
      evening: { time: '06:00 PM', title: 'Jewel Changi Rain Vortex & Canopy Park', desc: 'Witness the world’s tallest indoor waterfall with light-and-sound show before departure dining.' },
      dawnTip: 'Jewel Changi is accessible before transit security, making it perfect for your departure day or first arrival!'
    }
  ];

  const totalDays = Math.min(Math.max(1, days), 5);
  const selectedDays = dayTemplates.slice(0, totalDays).map((d, idx) => ({
    dayNumber: idx + 1,
    ...d
  }));

  return {
    title: `${totalDays}-Day ${pace} Singapore Experience for ${party}`,
    pace,
    party,
    days: selectedDays
  };
}

// ==========================================
// REAL-TIME SINGAPORE DATA API ENDPOINTS
// Keyless Live APIs from data.gov.sg & Klook
// ==========================================

// 1. Live Weather & Environment (10x v2 endpoints aggregated)
app.get('/api/live/weather', async (req, res) => {
  try {
    const weather = await getLiveWeather();
    return res.json({ success: true, ...weather });
  } catch (error: any) {
    console.error('Error fetching live weather:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Failed to fetch weather' });
  }
});

// 2. Live Transport (Carparks & Taxis from v1 endpoints)
app.get('/api/live/transport', async (req, res) => {
  try {
    const transport = await getLiveTransport();
    return res.json({ success: true, ...transport });
  } catch (error: any) {
    console.error('Error fetching live transport:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Failed to fetch transport' });
  }
});

// 3. Live Attractions & Official Klook Instant Passes
app.get('/api/live/attractions', async (req, res) => {
  try {
    const attractions = await getLiveAttractionsWithPasses();
    return res.json({ success: true, ...attractions });
  } catch (error: any) {
    console.error('Error fetching live attractions:', error);
    return res.json({ success: true, passes: ATTRACTION_PASSES, liveWeatherCondition: 'Fair', recommendedToday: ATTRACTION_PASSES });
  }
});

// 4. Combined Live Telemetry Dashboard Feed
app.get('/api/live/all', async (req, res) => {
  try {
    const [weather, transport, attractions] = await Promise.all([
      getLiveWeather(),
      getLiveTransport(),
      getLiveAttractionsWithPasses()
    ]);
    return res.json({
      success: true,
      weather,
      transport,
      attractions,
      // Flat list consumed by the frontend live dashboard
      attractionPasses: attractions.passes
    });
  } catch (error: any) {
    console.error('Error fetching all live data:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Failed to fetch live data' });
  }
});

// ==========================================
// OneMap SLA Official Endpoints
// ==========================================

// 5. Mint or Check OneMap Token
// POST https://www.onemap.gov.sg/api/auth/post/getToken
app.post('/api/onemap/token', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const tokenData = await getOneMapToken(email, password);
    return res.json({
      success: !!tokenData.token,
      ...tokenData
    });
  } catch (error: any) {
    console.error('Error in OneMap token endpoint:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Token minting failed' });
  }
});

// 6. OneMap Geocode & Address Search
// GET https://www.onemap.gov.sg/api/common/elastic/search
app.get('/api/onemap/search', async (req, res) => {
  try {
    const searchVal = String(req.query.searchVal || 'Raffles Place');
    const pageNum = parseInt(String(req.query.pageNum || '1'), 10) || 1;
    const result = await searchOneMap(searchVal, pageNum);
    return res.json({ success: true, ...result });
  } catch (error: any) {
    console.error('Error in OneMap search endpoint:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Search failed' });
  }
});

// 7. OneMap Reverse Geocode
// GET https://www.onemap.gov.sg/api/public/revgeocode
app.get('/api/onemap/revgeocode', async (req, res) => {
  try {
    const lat = parseFloat(String(req.query.lat || '1.2838'));
    const lng = parseFloat(String(req.query.lng || '103.8591'));
    const buffer = parseInt(String(req.query.buffer || '40'), 10) || 40;
    const result = await reverseGeocodeOneMap(lat, lng, buffer);
    return res.json({ success: true, ...result });
  } catch (error: any) {
    console.error('Error in OneMap reverse geocode:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Reverse geocode failed' });
  }
});

// 8. OneMap Multimodal Route Calculator (walk | drive | cycle | pt)
// GET https://www.onemap.gov.sg/api/public/routingsvc/route
app.get('/api/onemap/route', async (req, res) => {
  try {
    const startLat = parseFloat(String(req.query.startLat || '1.2830'));
    const startLng = parseFloat(String(req.query.startLng || '103.8513'));
    const endLat = parseFloat(String(req.query.endLat || '1.2838'));
    const endLng = parseFloat(String(req.query.endLng || '103.8591'));
    const routeType = (['walk', 'drive', 'cycle', 'pt'].includes(String(req.query.routeType)) 
      ? req.query.routeType 
      : 'walk') as 'walk' | 'drive' | 'cycle' | 'pt';
    const startName = String(req.query.startName || '');
    const endName = String(req.query.endName || '');

    const route = await calculateOneMapRoute(startLat, startLng, endLat, endLng, routeType, startName, endName);
    return res.json({ success: true, ...route });
  } catch (error: any) {
    console.error('Error in OneMap route endpoint:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Routing calculation failed' });
  }
});

// ==========================================
// MAS Daily Exchange Rates (End of Period)
// https://eservices.mas.gov.sg/apimg-gw/.../exchange_rates_end_of_period_daily
// ==========================================

// 10. Daily SGD exchange rates (MAS official with keyid, live ECB fallback)
app.get('/api/exchange-rates', async (req, res) => {
  try {
    const rates = await fetchMASExchangeRates();
    return res.json({ success: true, ...rates });
  } catch (error: any) {
    console.error('Error fetching exchange rates:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Exchange rates unavailable' });
  }
});

// 11. Currency converter backed by the daily rates
app.get('/api/exchange-rates/convert', async (req, res) => {
  try {
    const amount = parseFloat(String(req.query.amount || '1')) || 1;
    const from = String(req.query.from || 'SGD');
    const to = String(req.query.to || 'USD');
    const data = await fetchMASExchangeRates();
    const result = convertCurrency(amount, from, to, data.rates);
    return res.json({ success: true, asOfDate: data.asOfDate, mode: data.mode, ...result });
  } catch (error: any) {
    console.error('Error converting currency:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Conversion failed' });
  }
});

// 9. OneMap Human Traffic Radar
// Real resident demographics from the OneMap Population Query API (popapi,
// bearer token) blended with live LTA taxi GPS density per tourist precinct
app.get('/api/onemap/crowd', async (req, res) => {
  try {
    const crowd = await fetchOneMapCrowdAnalytics();
    return res.json({ success: true, ...crowd });
  } catch (error: any) {
    console.error('Error in OneMap crowd endpoint:', error);
    return res.status(500).json({ success: false, error: error?.message || 'Crowd analytics failed' });
  }
});

// API endpoint for AI Tour Guide Concierge chat
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, userQuery, context } = req.body;
    const client = getGeminiClient();

    // Fetch latest live weather for smart situational context
    let liveWeatherContext = '';
    try {
      const weather = await getLiveWeather();
      liveWeatherContext = `Current Singapore Live Telemetry: Temp: ${weather.summary.temperature}°C, Condition: ${weather.summary.condition}, UV Index: ${weather.summary.uvIndex} (${weather.summary.uvLevel}), PSI Air Quality: ${weather.summary.psi} (${weather.summary.psiStatus}), Rain status: ${weather.summary.rainfallStatus}. Dawn's live advisory: "${weather.summary.dawnWeatherAdvice}"`;
    } catch (e) {
      liveWeatherContext = 'Current Singapore weather: Warm tropical 29.5°C, Partly Cloudy, Air Quality Good.';
    }

    if (!client) {
      const fallbackReply = generateExpertDawnResponse(userQuery);
      return res.json({
        reply: fallbackReply,
        source: 'local-concierge',
      });
    }

    // Build conversation context
    const conversationHistory = (messages || [])
      .slice(-6)
      .map((m: { role: string; content: string }) => `${m.role === 'user' ? 'Tourist' : 'Dawn (STB Guide)'}: ${m.content}`)
      .join('\n');

    const prompt = `${DAWN_SYSTEM_PROMPT}

LIVE REAL-TIME ENVIRONMENTAL CONTEXT:
${liveWeatherContext}

User Context: ${context || 'Tourist exploring Singapore in real-time'}

Conversation so far:
${conversationHistory}
Tourist: ${userQuery}

Dawn (STB Guide):`;

    try {
      const reply = await generateContentWithFallback(client, {
        contents: prompt,
      });
      return res.json({ reply: reply.trim(), source: 'gemini-ai' });
    } catch (aiErr) {
      console.warn('[Gemini Service] Falling back to verified local expert knowledge base:', aiErr);
      const fallbackReply = generateExpertDawnResponse(userQuery);
      return res.json({
        reply: fallbackReply,
        source: 'local-concierge',
      });
    }
  } catch (error) {
    console.error('Chat endpoint error:', error);
    const fallbackReply = generateExpertDawnResponse(req.body?.userQuery || '');
    return res.json({
      reply: fallbackReply,
      source: 'local-concierge',
    });
  }
});

// API endpoint for AI Custom Itinerary Generator
app.post('/api/itinerary/generate', async (req, res) => {
  try {
    const { days = 3, party = 'Couple', pace = 'Balanced', interests = ['Food', 'Sightseeing'] } = req.body;
    const client = getGeminiClient();

    if (!client) {
      const defaultPlan = generateFallbackItinerary(Number(days) || 3, party, pace, interests);
      return res.json(defaultPlan);
    }

    const prompt = `You are Dawn Tan, expert STB Singapore tour guide. Create a ${days}-day structured travel itinerary for a ${party} who prefers a ${pace} pace with main interests in ${interests.join(', ')}.
Output ONLY valid JSON in this exact structure without markdown formatting or code blocks:
{
  "title": "${days}-Day ${pace} Singapore Discovery for ${party}",
  "pace": "${pace}",
  "party": "${party}",
  "days": [
    {
      "dayNumber": 1,
      "theme": "Theme description",
      "morning": { "time": "09:00 AM", "title": "Activity name", "desc": "Brief 1-2 sentence description with MRT station" },
      "afternoon": { "time": "01:30 PM", "title": "Activity name", "desc": "Brief 1-2 sentence description with dining tip" },
      "evening": { "time": "06:30 PM", "title": "Activity name", "desc": "Brief 1-2 sentence description with night view" },
      "dawnTip": "Insider tip from Dawn Tan"
    }
  ]
}`;

    try {
      const responseText = await generateContentWithFallback(client, {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      const parsed = JSON.parse(responseText.trim());
      return res.json(parsed);
    } catch (aiErr) {
      console.warn('[Gemini Itinerary] Falling back to structured itinerary engine:', aiErr);
      const fallbackPlan = generateFallbackItinerary(Number(days) || 3, party, pace, interests);
      return res.json(fallbackPlan);
    }
  } catch (error) {
    console.error('Itinerary generation error:', error);
    const { days = 3, party = 'Couple', pace = 'Balanced', interests = [] } = req.body || {};
    const fallbackPlan = generateFallbackItinerary(Number(days) || 3, party, pace, interests);
    return res.json(fallbackPlan);
  }
});

// Setup Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Singapore Concierge Server running on http://localhost:${PORT}`);
  });

  // Warm the live-data caches at startup and keep them fresh, so user
  // requests always hit cache (data.gov.sg fetches are staggered to respect
  // the v2 host's burst rate limit and take a few seconds).
  const warmLiveData = () => {
    getLiveWeather().catch(err => console.warn('[LiveData] weather warm-up failed:', err?.message || err));
    getLiveTransport().catch(err => console.warn('[LiveData] transport warm-up failed:', err?.message || err));
  };
  warmLiveData();
  setInterval(warmLiveData, 5 * 60 * 1000);
}

startServer();

