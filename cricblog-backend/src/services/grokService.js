const OpenAI = require('openai');
const logger = require('../utils/logger');

const grokClient = new OpenAI({
  apiKey: process.env.GROK_API_KEY,
  baseURL: 'https://api.x.ai/v1',
});

/**
 * Generate SEO keywords for a given match
 */
const generateSEOKeywords = (team1, team2, season) => {
  return [
    `${team1} vs ${team2} match prediction ${season}`,
    `${team1} vs ${team2} playing 11`,
    `${team1} vs ${team2} pitch report`,
    `${team1} vs ${team2} head to head`,
    `${team1} vs ${team2} fantasy team`,
  ];
};

/**
 * Call Grok to generate blog content formatted as HTML
 */
const generateBlogContent = async (match, keywords) => {
  try {
    const prompt = `
      You are an expert sports journalist and SEO content writer. 
      Write a highly engaging and SEO-optimized blog post about the upcoming IPL match between ${match.team1} and ${match.team2} (${match.season}).
      Venue: ${match.venue}.
      
      Make sure to naturally include the following SEO keywords: ${keywords.join(', ')}.
      
      Format the output in proper structure:
      - Add an engaging H1 for the title (do not include it in the HTML, just output it as raw text at the very top, followed by a newline and '---' separator).
      - Use H2 and H3 tags for sections like 'Match Prediction', 'Probable Playing 11', 'Pitch Report'.
      - Return the rest of the content within appropriate HTML tags (<p>, <ul>, <li>, <strong>, etc.).
      - DO NOT include <html, <body, <!DOCTYPE> tags. Return clean HTML content string.
    `;

    const response = await grokClient.chat.completions.create({
      model: 'grok-2-latest',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1500,
    });

    const output = response.choices[0].message.content.trim();
    
    // Parse title and content
    const parts = output.split('---');
    let title = `${match.team1} vs ${match.team2} IPL ${match.season} Match Prediction & Preview`;
    let contentHtml = output;

    if (parts.length > 1) {
      title = parts[0].replace(/<h1>|<\/h1>|#/g, '').trim();
      contentHtml = parts[1].trim();
    } else {
      // Fallback removal of early H1 if they put it in the only text
      contentHtml = output.replace(/<h1>.*?<\/h1>/i, '').trim();
    }

    return { title, contentHtml };
  } catch (error) {
    logger.error(`Error generating content via Grok: ${error.message}`);
    throw error;
  }
};

module.exports = {
  generateSEOKeywords,
  generateBlogContent,
};
