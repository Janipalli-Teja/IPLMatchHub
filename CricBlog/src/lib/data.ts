export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // HTML string for SSR rendering
  category: string;
  date: string;
  author: string;
  imageUrl: string;
};

export const posts: Post[] = [
  {
    id: "1",
    slug: "virat-kohli-century",
    title: "The Masterclass: How Virat Kohli Bounced Back",
    excerpt: "A deep dive into the technical adjustments that led to Kohli's recent string of centuries across all formats.",
    content: "<p>When <strong>Virat Kohli</strong> steps onto the field, expectations soar. But even giants face challenges. Over the recent months, we've witnessed an incredible resurgence.</p><h2>The Technical Adjustments</h2><p>Experts suggest that minor tweaks in his stance and trigger movement have allowed him to handle the short ball effectively.</p><blockquote>Form is temporary, class is permanent.</blockquote><p>With an unwavering focus on fitness and extreme mental fortitude, Kohli has proven his critics wrong time and time again. The King is well and truly back.</p>",
    category: "Player Analysis",
    date: "2026-03-20T10:00:00Z",
    author: "Cricket Stats Guru",
    imageUrl: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
  },
  {
    id: "2",
    slug: "t20-world-cup-preview",
    title: "T20 World Cup 2026: Teams to Watch Out For",
    excerpt: "With the World Cup just around the corner, we analyze the top contenders and potential dark horses.",
    content: "<p>The T20 World Cup is the pinnacle of the shortest format of the game. Fast-paced action, massive hits, and nail-biting finishes.</p><h2>Top Contenders</h2><p>India, Australia, and England remain the top favorites given their immense squad depth. The conditions in the host country will naturally favor teams with strong spin departments.</p><h3>The Dark Horses</h3><p>Never count out teams like Afghanistan, whose spinners can dismantle any batting lineup on a turning track. New Zealand also thrives in tournament structures.</p>",
    category: "Tournament Preview",
    date: "2026-03-25T14:30:00Z",
    author: "Wicket Keeper",
    imageUrl: "https://images.unsplash.com/photo-1512719994953-eabf50895df7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
  },
  {
    id: "3",
    slug: "rise-of-fast-bowling",
    title: "The Golden Era of Fast Bowling in India",
    excerpt: "How the Indian cricket team transformed its pace battery into the most lethal attack in modern cricket.",
    content: "<p>Gone are the days when India heavily relied on rank turners and spin wizards. Today, the Indian fast bowling cartel is a force to reckon with globally.</p><h2>The Transition</h2><p>Spearheaded by the brilliance of Jasprit Bumrah and the relentless accuracy of Mohammed Shami, India has consistently taken 20 wickets overseas.</p><blockquote>Pace is pace, yaari! If you have it, you can destroy any batting lineup in the world.</blockquote><p>The domestic structure and India A tours have ensured a constant pipeline of young speedsters ready to take on the mantle.</p>",
    category: "Deep Dive",
    date: "2026-03-27T08:15:00Z",
    author: "Pitch Report",
    imageUrl: "https://images.unsplash.com/photo-1593341646782-e0bf70dfc4ac?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80"
  }
];
