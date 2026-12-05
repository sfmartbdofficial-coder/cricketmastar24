import { CricketNews } from '../types/cricket';

// Editable Admin News Array — update items here or add dynamically via Admin News Manager in the UI
export const newsData: CricketNews[] = [
  {
    id: 'news-1',
    title: 'High-Stakes Mirpur Chase: Shakib and Hridoy steady Bangladesh after middle-order wobble',
    summary:
      'With 18 needed from 32 balls, Shakib Al Hasan masterclass and Towhid Hridoy firepower push Bangladesh to the brink of a historic bilateral series win against Rohit-led India.',
    timeAgo: '14 mins ago',
    category: 'Match Reaction',
    imageUrl: '/src/assets/images/cricket_match_action_1792264262714.jpg',
    readTime: '4 min read',
    author: 'Mohammad Isam',
    relatedMatch: 'ban-ind-2nd-odi-2026'
  },
  {
    id: 'news-2',
    title: 'ICC confirms marquee venues and hybrid format schedule for upcoming Champions Trophy',
    summary:
      'The International Cricket Council has finalized fixtures for the premiere 8-team showdown, featuring a blockbuster India vs Pakistan Sunday clash in front of 80,000 spectators.',
    timeAgo: '1 hour ago',
    category: 'ICC Tournaments',
    imageUrl: '/src/assets/images/cricket_championship_trophy_1792264263095.jpg',
    readTime: '3 min read',
    author: 'Firdose Moonda'
  },
  {
    id: 'news-3',
    title: 'Captaincy under pressure: Rohit Sharma breaks down bowling choices in thrilling death overs',
    summary:
      'Speaking ahead of the post-match conference, the skipper noted that defending 245 was always going to require wickets in clusters rather than containment in Mirpur dew.',
    timeAgo: '2 hours ago',
    category: 'Analysis & Quotes',
    imageUrl: '/src/assets/images/cricket_captain_spotlight_1792264263316.jpg',
    readTime: '5 min read',
    author: 'Dinesh Karthik'
  },
  {
    id: 'news-4',
    title: 'Fantasy Master Insight: Why dual all-rounders are deciding top ranks on subcontinental tracks',
    summary:
      'Detailed statistical breakdown of points distribution shows players who bowl at least 8 overs and bat in top 6 produce 2.8x higher win equity in mega leagues.',
    timeAgo: '3 hours ago',
    category: 'Fantasy Master',
    imageUrl: '/src/assets/images/cricket_match_action_1792264262714.jpg',
    readTime: '3 min read',
    author: 'Stats Master Lab'
  }
];
