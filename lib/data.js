// Real Bengaluru outlets (logos + photos from each outlet's own website — see public/brands/SOURCES.md).
// Rewards, slots and stats are illustrative for the prototype, not agreed offers.
export const CENTER = { lat: 12.9719, lng: 77.6412 };

const b = (id, f) => `${process.env.NEXT_PUBLIC_BASE_PATH}/brands/${id}/${f}`;

// icon = custom 3D icon name (falls back to Lucide when not generated yet)
export const CATS = [
  { id: 'All', icon: 'spark' },
  { id: 'Cafe', icon: 'cafe' },
  { id: 'Salon', icon: 'salon' },
  { id: 'Game zone', icon: 'gamezone' },
  { id: 'Restaurant', icon: 'restaurant' },
  { id: 'Gym', icon: 'gym' },
  { id: 'Bakery', icon: 'bakery' },
];

// reward: the offer's icon (public/icons/neon/r-<reward>.png). Green = free, violet = discount, orange = something extra;
// also cut and ready: gift (any free thing, the fallback), meal, coupon
// logoFill: true = logo artwork already has its own background (shown edge-to-edge)
export const CAMPAIGNS = [
  {
    id: 'friday', handle: 'friday.wldd', name: 'Friday', by: 'by WLDD', type: 'Cafe', area: 'Indiranagar', dist: '350 m',
    lat: 12.9735, lng: 77.6405, logo: b('friday', 'logo.png'), logoFill: true, cover: b('friday', 'cover.jpg'), gallery: [],
    story: 'Free cold brew', reward: 'coldbrew', reel: '₹300–1,500', minFollowers: 1000, slots: [12, 30], subs: 33, verified: false, hot: true, pilot: true,
  },
  {
    id: 'glens', handle: 'glensbakehouse', name: 'Glen’s Bakehouse', by: '', type: 'Cafe', area: 'Indiranagar', dist: '600 m',
    lat: 12.9707, lng: 77.6446, logo: b('glens', 'logo.png'), logoBg: '#F6EEE3', logoPad: 0.05, cover: b('glens', 'cover.jpg'),
    gallery: [b('glens', 'g1.jpg'), b('glens', 'g2.jpg'), b('glens', 'g3.jpg'), b('glens', 'g4.jpg')],
    story: 'Free macaron', reward: 'macaron', reel: '₹200–800', minFollowers: 500, slots: [28, 30], subs: 64, verified: true,
  },
  {
    id: 'smoor', handle: 'smoorchocolates', name: 'Smoor', by: '', type: 'Cafe', area: 'Indiranagar', dist: '800 m',
    lat: 12.9781, lng: 77.6409, logo: b('smoor', 'logo.png'), logoFill: true, cover: b('smoor', 'cover.jpg'),
    gallery: [b('smoor', 'g1.jpg'), b('smoor', 'g2.jpg')],
    story: '15% off desserts', reward: 'discount', reel: '₹300–1,200', minFollowers: 1000, slots: [9, 25], subs: 27, verified: false,
  },
  {
    id: 'bodycraft', handle: 'bodycraftsalon', name: 'Bodycraft', by: '', type: 'Salon', area: 'Indiranagar', dist: '900 m',
    lat: 12.9693, lng: 77.6379, logo: b('bodycraft', 'logo.png'), logoPad: 0.07, cover: b('bodycraft', 'cover.jpg'),
    gallery: [b('bodycraft', 'g1.jpg')],
    story: 'Free hair spa add-on', reward: 'spa', reel: '₹500–2,000', minFollowers: 2000, slots: [4, 20], subs: 12, verified: false,
  },
  {
    id: 'locobear', handle: 'locobear.blr', name: 'Loco Bear', by: '', type: 'Game zone', area: 'Koramangala', dist: '5.2 km',
    lat: 12.9352, lng: 77.6245, logo: b('locobear', 'logo.png'), cover: b('locobear', 'cover.jpg'),
    gallery: [b('locobear', 'g1.jpg'), b('locobear', 'g2.jpg'), b('locobear', 'g3.jpg'), b('locobear', 'g4.jpg')],
    story: '30 min extra play', reward: 'extra', reel: '₹300–1,000', minFollowers: 800, slots: [30, 30], subs: 51, verified: true,
  },
  {
    id: 'burmaburma', handle: 'burmaburmaindia', name: 'Burma Burma', by: '', type: 'Restaurant', area: 'Indiranagar', dist: '450 m',
    lat: 12.9701, lng: 77.6438, logo: b('burmaburma', 'logo.png'), logoFill: true, cover: b('burmaburma', 'cover.jpg'),
    gallery: [b('burmaburma', 'g1.jpg'), b('burmaburma', 'g2.jpg'), b('burmaburma', 'g3.jpg'), b('burmaburma', 'g4.jpg')],
    story: 'Free bubble tea', reward: 'bubbletea', reel: '₹500–2,000', minFollowers: 1500, slots: [14, 25], subs: 38, verified: true, hot: true,
  },
  {
    id: 'goldsgym', handle: 'goldsgymindia', name: 'Gold’s Gym', by: '', type: 'Gym', area: 'Indiranagar', dist: '1.1 km',
    lat: 12.9781, lng: 77.6352, logo: b('goldsgym', 'logo.png'), logoBg: '#111111', logoPad: 0.06, cover: b('goldsgym', 'cover.jpg'),
    gallery: [b('goldsgym', 'g1.jpg'), b('goldsgym', 'g2.jpg'), b('goldsgym', 'g3.jpg')],
    story: 'Free 3-day pass', reward: 'gym', reel: '₹500–1,500', minFollowers: 1000, slots: [6, 20], subs: 15, verified: false,
  },
  {
    id: 'theobroma', handle: 'theobromapatisserie', name: 'Theobroma', by: '', type: 'Bakery', area: 'Indiranagar', dist: '300 m',
    lat: 12.9731, lng: 77.6389, logo: b('theobroma', 'logo.png'), logoFill: true, cover: b('theobroma', 'cover.jpg'),
    gallery: [b('theobroma', 'cover.jpg'), b('theobroma', 'g1.jpg'), b('theobroma', 'g2.jpg')],
    story: 'Free brownie', reward: 'brownie', reel: '₹300–1,000', minFollowers: 800, slots: [19, 30], subs: 42, verified: true,
  },
];

// photos to show for an outlet (Friday has no public photos yet → its branded cover)
export const photosOf = (c) => (c.gallery.length ? c.gallery : [c.cover]);

// creators are shown as monogram avatars (no stock faces)
export const PEOPLE = ['Priya', 'Rahul', 'Meera', 'Raj', 'Arjun', 'Fatima'];
export const ME = { handle: 'priya.eats', name: 'Priya', avatar: `${process.env.NEXT_PUBLIC_BASE_PATH}/avatar-me.jpg`, followers: 2340, coins: 40, cash: 350, strikes: 0 };

// brand-side approval queue: `shot` = index into the outlet's photos
export const SUBMISSIONS = [
  { id: 1, handle: 'priya.eats', followers: '4.1k', name: 'Priya', shot: 0, kind: 'Story', ai: 78 },
  { id: 2, handle: 'blr_brews', followers: '1.2k', name: 'Rahul', shot: 1, kind: 'Story', ai: 64 },
  { id: 3, handle: 'meera.k', followers: '2.8k', name: 'Meera', shot: 2, kind: 'Story', ai: 71 },
  { id: 4, handle: 'raj.fits', followers: '9.8k', name: 'Raj', shot: 3, kind: 'Reel', ai: null },
];

// reels pay by views locked on day 7 after going live (one of the payout models on the board: views milestones)
// every approved, posted reel earns this at the outlet, whatever the views; milestones are a cash bonus on top
export const REEL_BASE = '₹200';
export const MILESTONES = [[5000, '₹300'], [20000, '₹800'], [50000, '₹1,500']];

// outlet budget: offer pauses on its own once the cap is spent
export const BUDGET = { cap: 15000, spent: 11250, daily: 2000, today: 1200 };

// reels past their 7-day window, waiting on the outlet to OK the payout
export const REEL_PAYOUTS = [
  { id: 'r1', handle: 'raj.fits', name: 'Raj', views: 21480, amount: '₹800' },
  { id: 'r2', handle: 'meera.k', name: 'Meera', views: 8230, amount: '₹300' },
];

// accounts the admin desk should look at before paying out
export const FRAUD = [
  { handle: 'quickpost99', name: 'Arjun', why: 'Followers +4k in 2 days' },
  { handle: 'foodie.blr', name: 'Fatima', why: 'Same story at 2 outlets' },
];

export const DEFAULT_SCENARIO = {
  loggedIn: false,     // creator already signed in?
  eligible: true,      // meets follower bar + public account?
  full: false,         // force campaign slots full
  format: 'story',     // story | reel  (creator's chosen format)
  approval: 'approved',// approved | rejected | feedback (reel draft sent back with notes)
  capHit: false,       // outlet budget cap reached → offer auto-paused
  firstBrand: true,    // brand has no campaigns yet
  tier: 'self-serve',  // self-serve (cafe staff approve) | managed (WLDD desk approves)
};
