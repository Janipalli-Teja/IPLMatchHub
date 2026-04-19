const Keyword = require('../models/Keyword');

/**
 * Generate and store SEO keywords for a given match based on categories
 */
const generateAndStoreKeywords = async (team1, team2, season) => {
  const categories = {
    'prediction': [
      `${team1} vs ${team2} match prediction ${season}`,
      `who will win ${team1} vs ${team2} today`,
      `${team1} vs ${team2} astrology prediction`
    ],
    'dream11': [
      `${team1} vs ${team2} dream11 prediction`,
      `${team1} vs ${team2} fantasy team`,
      `${team1} vs ${team2} dream11 grand league team`
    ],
    'pitch-report': [
      `${team1} vs ${team2} pitch report`,
      `${team1} vs ${team2} weather report`,
      `ground toss factor ${team1} vs ${team2}`
    ],
    'playing-11': [
      `${team1} vs ${team2} playing 11`,
      `${team1} vs ${team2} probable 11`,
      `${team1} vs ${team2} injury updates`
    ]
  };

  const storedKeywords = {};

  for (const [category, terms] of Object.entries(categories)) {
    storedKeywords[category] = [];
    for (const term of terms) {
      try {
        let keyword = await Keyword.findOne({ term });
        if (!keyword) {
          keyword = new Keyword({ term, category });
          await keyword.save();
        }
        storedKeywords[category].push(keyword.term);
      } catch (err) {
        // Ignore duplicate key errors if concurrent inserts
        if (err.code !== 11000) {
          throw err;
        }
      }
    }
  }

  return storedKeywords;
};

/**
 * Increment usage count for keywords
 */
const incrementKeywordUsage = async (terms) => {
  await Keyword.updateMany(
    { term: { $in: terms } },
    { $inc: { usageCount: 1 } }
  );
};

module.exports = {
  generateAndStoreKeywords,
  incrementKeywordUsage
};
