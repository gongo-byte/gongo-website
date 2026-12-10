export const GONGO_PARTNER_APP_CONFIG = {
  packageName: 'com.rishabhsahu7462.gongopartner',
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.rishabhsahu7462.gongopartner',
};

export const GONGO_PARTNER_PLAY_STORE_URL =
  GONGO_PARTNER_APP_CONFIG.playStoreUrl;

import { LANDING_ASSETS } from './landingAssets';

export const NAV_LINKS = [
  { id: 'hero', label: 'Home', href: '#hero' },
  { id: 'how-it-works', label: 'How It Works', href: '#how-it-works' },
  { id: 'categories', label: 'Categories', href: '#categories' },
  { id: 'why-gongo', label: 'Why GONGO', href: '#why-gongo' },
  { id: 'partners', label: 'For Partners', href: '#partners' },
  { id: 'franchise', label: 'Franchise', href: '#franchise' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const VEHICLE_SEARCH_TYPES = [
  { value: 'all', label: 'All Categories' },
  { value: 'bikes', label: 'Motorcycles' },
  { value: 'scooters', label: 'Scooters & Mopeds' },
  { value: 'cars', label: 'Cars & SUVs' },
  { value: 'ev', label: 'Electric Vehicles' },
];

export const SEARCH_CITIES = [
  { value: 'bhopal', label: 'Bhopal, MP' },
  { value: 'indore', label: 'Indore, MP' },
  { value: 'delhi', label: 'Delhi NCR' },
  { value: 'pune', label: 'Pune, MH' },
];

export const DEFAULT_STATS = [
  { id: 'vehicles', value: '500+', label: 'Active Vehicles' },
  { id: 'partners', value: '100+', label: 'Rental Partners' },
  { id: 'cities', value: '10+', label: 'Active Cities' },
  { id: 'riders', value: '10,000+', label: 'Happy Riders' },
  { id: 'rating', value: '4.9', label: 'Partner Rating', hasStar: true },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Search',
    description: 'Find bikes and cars available near your location with genuine photos and transparent hourly or daily pricing.',
    icon: 'search',
  },
  {
    step: '02',
    title: 'Choose',
    description: 'Compare models, engine specs, partner store reviews, security deposit options, and safety certifications.',
    icon: 'compare_arrows',
  },
  {
    step: '03',
    title: 'Book',
    description: 'Select customized rental slots (hourly, weekend or monthly) and confirm with secure instant online checkout.',
    icon: 'credit_card',
  },
  {
    step: '04',
    title: 'Ride',
    description: 'Pick up your cleaned, pre-inspected ride from the verified hub with zero paperwork friction. Ride and easily return.',
    icon: 'sports_motorsports',
  },
];

export const CATEGORY_FILTERS = [
  { id: 'all', label: 'All Categories' },
  { id: 'bikes', label: 'Bikes' },
  { id: 'scooters', label: 'Scooters' },
  { id: 'cars', label: 'Cars' },
  { id: 'ev', label: 'Electric' },
];

export const VEHICLE_CATEGORIES = [
  {
    id: 'bikes',
    tag: 'Bikes',
    sub: 'Royal Enfield · KTM · Pulsar',
    price: 'from ₹499/day',
    title: 'Motorcycles & Cruisers',
    description: 'High-displacement tourers, city commuters, and adventure bikes for weekend escapes.',
    ctaText: 'View Available Bikes',
    image: LANDING_ASSETS.categories.bikes,
    altText: 'Royal Enfield motorcycle on an open road',
  },
  {
    id: 'scooters',
    tag: 'Scooters',
    sub: 'Activa · Jupiter · Access',
    price: 'from ₹299/day',
    title: 'City Gearless Scooters',
    description: 'Effortless mobility designed for tight city traffic, quick campus runs, and errands.',
    ctaText: 'View Available Scooters',
    image: LANDING_ASSETS.categories.scooters,
    altText: 'Modern city gearless scooters parked in city avenue',
  },
  {
    id: 'cars',
    tag: 'Cars',
    sub: 'Swift · Creta · Nexon',
    price: 'from ₹1,299/day',
    title: 'Cars & Compact SUVs',
    description: 'Spacious sedans, efficient hatchbacks, and rugged SUVs with unlimited kilometer packages.',
    ctaText: 'View Available Cars',
    image: LANDING_ASSETS.categories.cars,
    altText: 'Sleek compact SUV crossover in urban setting',
  },
  {
    id: 'ev',
    tag: 'EV Fleet',
    sub: 'Ather · Ola Electric · Tiago EV',
    price: 'from ₹349/day',
    title: 'Electric Vehicles',
    description: 'Silent, zero-emission electric mobility with complimentary charging station access.',
    ctaText: 'View Available EVs',
    image: LANDING_ASSETS.categories.ev,
    altText: 'Modern electric scooter and compact EV at charging station',
  },
];

export const WHY_GONGO_FEATURES = [
  {
    id: 'verified',
    title: 'Verified Partners',
    description: 'Book exclusively from rental hubs audited through our 7-point legal, vehicle maintenance, and customer-satisfaction standards.',
    icon: 'verified_user',
    highlightOrange: true,
  },
  {
    id: 'pricing',
    title: 'Transparent Pricing',
    description: 'Zero surprise charges at the desk. See your exact fuel policy, kilometer package, and refundable security deposit upfront.',
    icon: 'receipt_long',
    highlightOrange: false,
  },
  {
    id: 'security',
    title: 'Secure Payments',
    description: 'Bank-grade 256-bit encrypted checkout. Support for UPI, debit/credit cards, and automated instant deposit returns.',
    icon: 'security',
    highlightOrange: true,
  },
  {
    id: 'selection',
    title: 'Wide Selection',
    description: 'Access diverse mobility options: agile city mopeds, Royal Enfields for mountain trails, and premium 7-seater family SUVs.',
    icon: 'directions_car',
    highlightOrange: false,
  },
  {
    id: 'flexible',
    title: 'Flexible Rentals',
    description: 'Rent on your terms: convenient 4-hour slots, multi-day road trips, or flexible 30-day extended city subscription packages.',
    icon: 'calendar_month',
    highlightOrange: true,
  },
  {
    id: 'pass',
    title: 'Instant Booking Pass',
    description: 'Digital confirmation vouchers sent straight to WhatsApp and SMS with directions to your verified pickup hub.',
    icon: 'offline_pin',
    highlightOrange: false,
  },
];

export const MARKETPLACE_PIPELINE = [
  {
    step: 1,
    title: 'Verified Partner',
    description: 'Local fleet operator joins network',
    icon: 'storefront',
    badgeClass: 'bg-surface-container text-primary-container',
  },
  {
    step: 2,
    title: 'GONGO Tech Engine',
    description: 'Real-time availability & rates',
    icon: 'cloud_sync',
    badgeClass: 'bg-brand-orange-subtle text-primary-container',
  },
  {
    step: 3,
    title: 'Effortless Handover',
    description: 'Rider picks up vehicle & hits the road',
    icon: 'key',
    badgeClass: 'bg-emerald-100 text-emerald-700',
  },
];

export const PARTNER_BENEFITS = [
  {
    title: 'Set Your Own Rates:',
    description: 'Total autonomy over daily rates, peak holiday pricing, and minimum duration.',
  },
  {
    title: 'Automated Inventory:',
    description: 'Zero double-bookings. Manage pickups, returns, and service intervals seamlessly.',
  },
  {
    title: 'Rapid Payout Cycles:',
    description: 'Direct bank transfers with complete transparency on fees and bookings.',
  },
  {
    title: 'Verified Riders Only:',
    description: 'We verify Aadhaar & Driving Licenses before any customer reaches your shop.',
  },
];

export const FRANCHISE_OPPORTUNITIES = [
  {
    icon: 'location_city',
    title: 'Exclusive Territory Rights',
    description: 'Operate with regional exclusivity across tier-1, tier-2, or tourist hub districts.',
  },
  {
    icon: 'devices',
    title: 'Turnkey Technology Suite',
    description: 'Partner dashboard, automated rider KYC verification, and local dispatch tools.',
  },
  {
    icon: 'campaign',
    title: 'Brand Launch Playbook',
    description: 'National ad campaigns, partner acquisition blueprints, and ground support.',
  },
];

export const ABOUT_PILLARS = [
  {
    stat: '100%',
    label: 'KYC Verified',
    highlightOrange: true,
  },
  {
    stat: '24/7',
    label: 'Support Desk',
    highlightOrange: false,
  },
  {
    stat: '0₹',
    label: 'Hidden Fees',
    highlightOrange: true,
  },
];

export const CONTACT_INFO = {
  company: 'GONGO Mobility Technologies Pvt Ltd',
  address: 'Shop 01, Mandi Chouraha, Ashoka Garden, Bhopal, Madhya Pradesh, 462023, India',
  phone: '+91 755 457 0213',
  phoneRaw: '+917554570213',
  email: 'info@gongobike.com',
  coordinates: {
    lat: 23.2569959,
    lng: 77.4293446,
  },
  mapCoordinates: '23.2569959,77.4293446',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=23.2569959,77.4293446',
};

export const CONTACT_TOPICS = [
  { value: 'booking', label: 'Rider Booking & Payments Assistance' },
  { value: 'partner', label: 'Partner Listing Questions' },
  { value: 'corporate', label: 'Corporate & Bulk Bookings' },
  { value: 'other', label: 'General Feedback' },
];

export const FLEET_SIZE_OPTIONS = [
  { value: '1-5', label: '1 - 5 Vehicles' },
  { value: '6-15', label: '6 - 15 Vehicles' },
  { value: '16-30', label: '16 - 30 Vehicles' },
  { value: '30+', label: '30+ Vehicles (Fleet Operator)' },
];

export const PRIMARY_VEHICLE_CATEGORIES = [
  { value: 'both', label: 'Both Bikes & Cars' },
  { value: 'bikes', label: 'Motorcycles & Scooters Only' },
  { value: 'cars', label: 'Cars & SUVs Only' },
  { value: 'ev', label: 'Electric Vehicles Only' },
];

export const INVESTMENT_CAPACITIES = [
  { value: '10-25', label: '₹10 Lakh - ₹25 Lakh' },
  { value: '25-50', label: '₹25 Lakh - ₹50 Lakh' },
  { value: '50+', label: '₹50 Lakh+' },
];

export const MOBILITY_EXPERIENCES = [
  { value: 'none', label: 'New to the Industry' },
  { value: 'automotive', label: 'Automobile Sales / Services' },
  { value: 'travel', label: 'Travel & Hospitality' },
  { value: 'logistics', label: 'Fleet & Logistics Management' },
];
