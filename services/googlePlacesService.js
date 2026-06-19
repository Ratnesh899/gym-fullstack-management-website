const axios = require("axios");

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY;

async function searchGyms(city, area, pincode) {
  if (!GOOGLE_PLACES_API_KEY) {
    return null;
  }

  const queryParts = ["gyms", "fitness center"];
  if (area) queryParts.push(area);
  if (city) queryParts.push(city);
  if (pincode) queryParts.push(pincode);
  const query = queryParts.join(" ");

  try {
    const { data } = await axios.get(
      "https://maps.googleapis.com/maps/api/place/textsearch/json",
      {
        params: {
          query,
          key: GOOGLE_PLACES_API_KEY,
          type: "gym",
        },
        timeout: 10000,
      }
    );

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      console.error("Google Places API error:", data.status, data.error_message);
      return [];
    }

    return (data.results || []).map((place) => ({
      name: place.name,
      address: place.formatted_address,
      rating: place.rating || null,
      latitude: place.geometry?.location?.lat || null,
      longitude: place.geometry?.location?.lng || null,
      source: "google_places",
    }));
  } catch (err) {
    console.error("Google Places API request failed:", err.message);
    return [];
  }
}

module.exports = { searchGyms };
