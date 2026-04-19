/**
 * Placeholder service to fetch IPL match data.
 * In a real scenario, this would call an external sports API like CricAPI or Sportmonks.
 */
const fetchUpcomingMatches = async () => {
  // Mock data simulating upcoming matches
  return [
    {
      id: 'match_101',
      team1: 'MI',
      team2: 'CSK',
      date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      venue: 'Wankhede Stadium, Mumbai',
      season: '2026',
    },
    {
      id: 'match_102',
      team1: 'RCB',
      team2: 'KKR',
      date: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // Day after tomorrow
      venue: 'M. Chinnaswamy Stadium, Bengaluru',
      season: '2026',
    }
  ];
};

module.exports = {
  fetchUpcomingMatches,
};
