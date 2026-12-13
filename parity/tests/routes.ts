// Logical page -> URL path. Update here if the upgraded app moves a route.
export const routes = {
  home: '/',
  featuredProducts: '/shop',
  leaders: '/users',
} as const;

export const featuredProducts = [
  { name: 'Capital IQ Pro', division: 'Market Intelligence', price: '24000' },
  { name: 'RatingsDirect', division: 'Ratings', price: '18500' },
  { name: 'S&P 500 Index Data', division: 'Dow Jones Indices', price: '9900' },
  { name: 'Platts Dated Brent', division: 'Commodity Insights', price: '32000' },
  { name: 'ESG Scores', division: 'Sustainable1', price: '4500' },
];
