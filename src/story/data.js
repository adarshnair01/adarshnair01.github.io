// The story the site tells, in order. Every fact here is Adarsh's own (from his résumé
// and the previous version of the site); nothing is filler.
import { LINKS } from '../siteConfig';

export const COLORS = {
    ink: '#07080c',
    paper: '#f4efe6',
    soft: '#cfc9bf',
    muted: '#9c968c',
    dim: '#6f6a62',
    amber: '#ffb000',
    cyan: '#3fd7ff',
    card: '#12141b',
};

// Chapter rail (ids are the section anchors)
export const CHAPTERS = [
    { id: 'top', n: '00', label: 'Cold open' },
    { id: 'origin', n: '01', label: 'Origin' },
    { id: 'journey', n: '02', label: 'Journey' },
    { id: 'kvantum', n: '03', label: 'Kvantum' },
    { id: 'yum', n: '04', label: 'Yum! Brands' },
    { id: 'work', n: '05', label: 'Case studies' },
    { id: 'side-quests', n: '06', label: 'Side quests' },
    { id: 'contact', n: '07', label: 'Next' },
];

export const ORIGIN_WORDS = ['Mathematics.', 'Finding patterns.', 'A tech freak.', 'Research.'];

// Places on the map, in the order the trail visits them
export const CITIES = {
    bhavnagar: { name: 'Bhavnagar', lon: 72.15, lat: 21.76 },
    allahabad: { name: 'Allahabad', lon: 81.85, lat: 25.43 },
    hyderabad: { name: 'Hyderabad', lon: 78.49, lat: 17.39 },
    gurgaon: { name: 'Gurgaon', lon: 77.03, lat: 28.46 },
    bengaluru: { name: 'Bengaluru', lon: 77.59, lat: 12.97 },
};

export const JOURNEY = [
    { city: 'bhavnagar', years: '2009–13', title: 'B.Tech in Information Technology', place: 'Government Engineering College, Bhavnagar', line: 'Four years of engineering in information technology.' },
    { city: 'allahabad', years: '2014–16', title: "Master's in Information Technology", place: 'IIIT Allahabad', line: 'A master\'s at one of India\'s institutes of information technology.' },
    { city: 'hyderabad', years: '2016–17', title: 'Software Developer', place: 'MAQ Software, Hyderabad', line: 'Designing software architecture, building algorithms, keeping code quality high.' },
    { city: 'gurgaon', years: '2017–21', title: 'Data Scientist → Principal', place: 'Kvantum Inc., Gurgaon', line: 'Three titles in four years: Data Scientist, Senior, then Principal.' },
];

export const KVANTUM_ROLES = [
    { years: '2017–19', title: 'Data Scientist', note: 'Delivery across projects; new NLP components' },
    { years: '2019–20', title: 'Senior Data Scientist', note: 'Time-series models, designed to deployed' },
    { years: '2020–21', title: 'Principal Data Scientist', note: 'A sales forecasting system with cross-functional teams' },
];

export const YUM_ROLES = [
    { years: '2021–22', title: 'Data Science Manager', note: 'Predictive models, segmentation and pricing optimisation' },
    { years: '2022–now', title: 'Senior Data Science Manager', note: 'Propensity, churn and a recommendation engine' },
];

export const STRENGTHS = [
    'Recommendation engines', 'Propensity & churn', 'Customer segmentation',
    'Time-series forecasting', 'Generative AI', 'Team leadership',
];

export const PROJECTS = [
    {
        id: 'reco',
        title: 'Recommendation Engine',
        org: 'Yum! Brands',
        metric: { value: 15, prefix: '+', suffix: '%', label: 'Revenue lift' },
        accent: COLORS.amber,
        image: '/recommendation-engine.webp',
        summary: 'A hybrid recommender that personalises the menu for a leading restaurant brand.',
        detail: 'Two-tower neural retrieval with collaborative and content-based ranking, trained on 10TB+ of transactions, serving real-time suggestions to 5M+ daily users.',
        stats: [['5M+', 'Daily users'], ['< 50 ms', 'Avg latency'], ['+15%', 'Revenue']],
        challenge: 'The cold start for new users, while keeping inference under 50 ms at the lunch-hour peak.',
        solution: 'A popularity fallback for new users and Redis-cached embeddings for top items cut P99 latency by 40%.',
        tags: ['Python', 'TensorFlow', 'Redis', 'AWS SageMaker', 'Kubernetes'],
        link: 'https://github.com/adarshnair01/Recommendation-Engine',
    },
    {
        id: 'forecast',
        title: 'Sales Forecasting System',
        org: 'Kvantum Inc.',
        metric: { value: 25, prefix: '+', suffix: '%', label: 'Forecast accuracy' },
        accent: COLORS.cyan,
        image: '/sales-forecasting.webp',
        summary: 'Inventory forecasts for 2,000+ stores, up to four weeks ahead.',
        detail: 'A multivariate time-series pipeline with Prophet and LSTM networks that accounts for seasonality, holidays and local events.',
        stats: [['2,000+', 'Stores'], ['+25%', 'Accuracy'], ['$2M', 'Waste saved']],
        challenge: 'Local events and promotions made sales too volatile for plain ARIMA models.',
        solution: 'External regressors (weather, promotions, holidays) and ensembles lifted forecast accuracy from 78% to 92%.',
        tags: ['Time series', 'Prophet', 'ARIMA', 'Python', 'Azure Data Factory'],
        link: null,
    },
    {
        id: 'churn',
        title: 'Customer Churn Prediction',
        org: 'Yum! Brands',
        metric: { value: 85, prefix: '', suffix: '%', label: 'Recall' },
        accent: COLORS.paper,
        image: '/churn-prediction.webp',
        summary: 'Finding at-risk customers early enough to keep them.',
        detail: 'XGBoost and random forest classifiers on 2M+ customers, using behaviour signals such as falling session frequency and support tickets to trigger retention campaigns.',
        stats: [['85%', 'Recall'], ['-10%', 'Churn rate'], ['1.2M', 'Retained']],
        challenge: 'Only 5% of customers churned, so models leaned towards the majority class.',
        solution: 'SMOTE oversampling and calibrated thresholds raised recall without losing precision.',
        tags: ['Scikit-learn', 'XGBoost', 'Pandas', 'Tableau', 'SQL'],
        link: null,
    },
];

export const SIDE_QUESTS = {
    tools: [
        { title: 'Travelator', line: 'Turn a trip into a reel on a map.', href: LINKS.travelator, image: '/tools/travelator.webp', source: 'https://github.com/adarshnair01/travelator' },
        { title: 'Lyric Studio', line: 'Painted lyric videos from a song.', href: LINKS.lyricsStudio, image: '/tools/lyrics-studio.webp', source: 'https://github.com/adarshnair01/lyrics-studio' },
    ],
    writing: [
        { title: 'Travel blog', kicker: 'Writing', href: LINKS.travel, tint: '#10343f' },
        { title: 'Data science blog', kicker: 'Writing', href: LINKS.blog, tint: '#1d1640' },
        { title: 'Books', kicker: 'Reading', href: LINKS.books, tint: '#3a2a08' },
    ],
    hobbies: ['Photography', 'Travel', 'Soccer', 'Reading'],
};

export const EDUCATION = [
    { degree: "Master's in Information Technology", school: 'IIIT Allahabad', years: '2014–16' },
    { degree: 'B.Tech in Information Technology', school: 'Government Engineering College, Bhavnagar', years: '2009–13' },
];
