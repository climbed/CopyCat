const { getJson } = require('serpapi');

const SERPAPI_KEY = process.env.SERPAPI_KEY; // Use your environment variable for the API key

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.status(405).send({ error: 'Method not allowed. Use GET.' });
    return;
  }

  const imageUrl = req.query.url;

  if (!imageUrl) {
    res.status(400).send({ error: 'Image URL is required.' });
    return;
  }

  console.log("Received request to fetch search results for URL:", imageUrl);

  try {
    getJson(
      {
        engine: "google_lens",
        url: imageUrl,
        api_key: SERPAPI_KEY,
      },
      (json) => {
        if (json.error) {
          console.error("Error fetching search results:", json.error);
          res.status(500).send({ error: json.error });
          return;
        }
        console.log("Visual matches received:", json.visual_matches);
        res.status(200).json({ visual_matches: json.visual_matches });
      }
    );
  } catch (error) {
    console.error("Error handling search request:", error);
    res.status(500).send({ error: 'An error occurred while processing your request.' });
  }
};
