// Everything the site says about Adarsh, in one place. Sources, in order of trust: his
// résumé (2025), the CV data and project write-ups in the blog repo (_data/cv.yml,
// _projects/, _bibliography/papers.bib), the GitHub profile README and the project repos.
// Where they disagree, the résumé wins. Nothing here should be invented.
import { LINKS } from '../siteConfig';

export const BLOG = 'https://adarshnair.in/blog';
export const CV_URL = `${BLOG}/cv/`;

export const PERSON = {
    name: 'Adarsh Nair',
    title: 'Senior Data Science Manager',
    company: 'Yum! Digital & Technology',
    location: 'Bengaluru, India',
    years: 10,
    summary:
        'Senior data science leader with 10 years of experience delivering ML-driven marketing analytics and personalisation at scale. I lead teams that build GenAI agents, recommender systems, customer segmentation and forecasting, from the first model to the production API.',
    languages: [
        { name: 'Hindi', level: 'Native' },
        { name: 'Malayalam', level: 'Native' },
        { name: 'Gujarati', level: 'Fluent' },
        { name: 'English', level: 'Fluent' },
    ],
};

export const METRICS = [
    { value: '10', suffix: ' yrs', label: 'building ML in production' },
    { value: '85%', label: 'of customer inquiries automated by a GenAI agent' },
    { value: '7M+', label: 'recommendation requests served a day' },
    { value: '9', label: 'data scientists and analysts led' },
];

// ---- GenAI & agents --------------------------------------------------------------------

export const AI_CAPABILITIES = [
    {
        id: 'rag',
        title: 'Retrieval-augmented generation',
        body: 'Grounded answers from company knowledge: documents and policies indexed in a vector database, retrieved for every question, with prompts that keep the model inside what was retrieved.',
        proof: 'KFC India WhatsApp assistant, answering from the brand\'s own knowledge base',
        tags: ['LangChain', 'ChromaDB', 'Milvus', 'Embeddings'],
    },
    {
        id: 'agents',
        title: 'Agentic workflows',
        body: 'LLM agents that plan the next step, call tools and hand over to a person when they should, orchestrated with LangChain and CrewAI.',
        proof: '85% of customer inquiries automated; response time from 45 s to 12 s',
        tags: ['CrewAI', 'LangChain', 'Tool calling', 'Ollama'],
    },
    {
        id: 'finetune',
        title: 'Fine-tuning and prompt engineering',
        body: 'Fine-tuning on a proprietary knowledge base, and prompt engineering for the complex queries that used to be escalated.',
        proof: 'First-response resolution up from 60% to 75%; 30% fewer escalations',
        tags: ['Fine-tuning', 'Transformers', 'Prompt engineering'],
    },
    {
        id: 'eval',
        title: 'Evaluation and A/B testing',
        body: 'A framework that continuously monitors response quality and tests every change against the current version, so improvements are measured, not assumed.',
        proof: '+5% CSAT on digital support from measured, A/B-tested changes',
        tags: ['A/B testing', 'LLM evaluation', 'Monitoring', 'CSAT'],
    },
];

export const GENAI_STACK = ['LLMs', 'LLM agents', 'CrewAI', 'LangChain', 'RAG', 'ChromaDB', 'Milvus', 'Vector databases', 'Fine-tuning', 'Prompt engineering', 'Ollama', 'Transformers', 'Gemini API', 'Whisper'];

// ---- Case studies (each one drawn as the steps the system takes) ---------------------

export const CASES = [
    {
        id: 'whatsapp',
        kicker: 'GenAI · Agents',
        title: 'GenAI WhatsApp agent for KFC India',
        org: 'Yum! Digital & Technology',
        summary: 'An LLM agent on WhatsApp that answers KFC India customers from the brand\'s own knowledge, acts through agentic workflows, and passes the hard cases to a person.',
        results: [
            { value: '85%', label: 'inquiries automated' },
            { value: '45→12 s', label: 'average response time' },
            { value: '−30%', label: 'escalated tickets' },
        ],
        steps: [
            { name: 'Receive', detail: 'A customer message arrives on WhatsApp and joins the conversation so far.' },
            { name: 'Retrieve', detail: 'The question is matched against the knowledge base in a vector database (RAG).' },
            { name: 'Plan and act', detail: 'Agents (LangChain, CrewAI) decide the next step and call the tools they need.' },
            { name: 'Answer', detail: 'A grounded reply in seconds, or a hand-over to a live agent when it should.' },
            { name: 'Evaluate', detail: 'Response quality is monitored continuously and every change is A/B tested; CSAT rose 5%.' },
        ],
        stack: ['LLMs', 'LangChain', 'CrewAI', 'RAG', 'ChromaDB', 'Milvus', 'Ollama', 'Transformers'],
    },
    {
        id: 'finetune',
        kicker: 'GenAI · Fine-tuning',
        title: 'Fine-tuning and evaluation for the support agent',
        org: 'Yum! Digital & Technology',
        summary: 'Making the agent right the first time: fine-tuning on a proprietary knowledge base, prompt engineering for complex queries, and an evaluation framework that proves each gain.',
        results: [
            { value: '60→75%', label: 'first-response resolution' },
            { value: '+5%', label: 'CSAT' },
            { value: '−30%', label: 'escalations' },
        ],
        steps: [
            { name: 'Curate', detail: 'Order-related questions and answers gathered from the proprietary knowledge base.' },
            { name: 'Fine-tune', detail: 'The model is fine-tuned on that knowledge, so order queries resolve on the first reply.' },
            { name: 'Prompt', detail: 'Prompt engineering for the complex queries that used to escalate to people.' },
            { name: 'A/B test', detail: 'Each version runs against the current one on live traffic before it ships.' },
            { name: 'Monitor', detail: 'Response quality and CSAT tracked continuously after release.' },
        ],
        stack: ['Fine-tuning', 'Transformers', 'Prompt engineering', 'A/B testing', 'LLM evaluation'],
        href: `${BLOG}/projects/1_finetuning_llm/`,
    },
    {
        id: 'sstg',
        kicker: 'Operations analytics',
        title: 'What drives KFC sales growth, market by market',
        org: 'Yum! Digital & Technology',
        summary: 'A multi-market initiative predicting Same Store Transaction Growth (SSTG) for KFC, to find the operational drivers behind it and decide which interventions come first.',
        results: [
            { value: '1', label: 'feature pipeline across markets' },
            { value: '5', label: 'data sources unified' },
            { value: 'SSTG', label: 'as the target' },
        ],
        steps: [
            { name: 'Unify', detail: 'One cross-market feature pipeline for customer experience (CX), employee experience (EX), cost control (ROCC), routines and drive-thru data.' },
            { name: 'Engineer', detail: 'Features built from each source, comparable across markets.' },
            { name: 'Model', detail: 'Same Store Transaction Growth predicted as the dependent variable.' },
            { name: 'Rank', detail: 'The operational drivers that move SSTG most are identified.' },
            { name: 'Prioritise', detail: 'Interventions ranked for operations teams across international markets.' },
        ],
        stack: ['Python', 'Feature pipelines', 'Snowflake', 'Machine learning'],
    },
    {
        id: 'reco',
        kicker: 'Personalisation',
        title: 'Recommendation engine across international markets',
        org: 'Yum! Digital & Technology',
        summary: 'A two-tower recommender deployed across multiple international markets, with A/B tests on conversion and average order value. Its rollout was recognised company-wide at a 2024 town hall.',
        results: [
            { value: '+70%', label: 'user engagement' },
            { value: '7M+', label: 'requests a day' },
            { value: '50 ms', label: 'responses' },
        ],
        steps: [
            { name: 'Embed', detail: 'User and item towers (TensorFlow Recommenders); LSTMs and market basket analysis capture behaviour.' },
            { name: 'Retrieve', detail: 'Candidate items found by nearest neighbours in the shared embedding space.' },
            { name: 'Rank', detail: 'A ranking model orders the candidates for each customer.' },
            { name: 'Serve', detail: 'FastAPI on Docker and Kubernetes handles 7M+ requests a day at 50 ms.' },
            { name: 'Measure', detail: 'A/B tests on conversion and average order value, with monitoring and alerting.' },
        ],
        stack: ['TensorFlow Recommenders', 'Keras', 'LSTM', 'FastAPI', 'Kubernetes', 'Docker', 'Snowflake', 'DuckDB', 'AWS S3'],
        href: `${BLOG}/projects/3_recommendation_engine/`,
        code: 'https://github.com/adarshnair01/Recommendation-Engine',
    },
    {
        id: 'propensity',
        kicker: 'Marketing ML',
        title: 'Propensity, segmentation and customer value',
        org: 'Yum! Digital & Technology',
        summary: 'Who is likely to buy, what each customer is worth and which group they belong to, served to marketing as an API. Keeping segments stable over time became an IEEE paper.',
        results: [
            { value: '+10%', label: 'conversion (propensity)' },
            { value: '+10%', label: 'marketing effectiveness' },
            { value: 'IEEE', label: 'TENCON 2025 paper' },
        ],
        steps: [
            { name: 'Features', detail: 'Recency, frequency, value and behaviour features for each customer.' },
            { name: 'Score', detail: 'Propensity models prioritise high-likelihood buyers for campaign targeting.' },
            { name: 'Value', detail: 'Customer lifetime value with RFM analysis and Pareto-NBD; response curves for spend.' },
            { name: 'Segment', detail: 'Behavioural clusters, kept consistent across months with an incremental cosine-similarity method.' },
            { name: 'Activate', detail: 'A segmentation API feeds marketing workflows and dashboards.' },
        ],
        stack: ['Pareto-NBD', 'RFM', 'KNN', 'FastAPI', 'Kafka', 'Spark', 'Redis', 'DuckDB'],
        href: `${BLOG}/projects/4_propensity_score/`,
    },
    {
        id: 'forecast',
        kicker: 'Forecasting',
        title: 'Sales forecasting for inventory planning',
        org: 'Kvantum Inc.',
        summary: 'End-to-end sales forecasting for inventory planning, including SKU-level forecasts for a pharmaceutical client, with dashboards that track accuracy.',
        results: [
            { value: '+25%', label: 'forecast accuracy' },
            { value: '2,000+', label: 'stores forecast' },
            { value: 'ARIMAX', label: 'and Kalman filters' },
        ],
        steps: [
            { name: 'Ingest', detail: 'Sales history joined with promotions, holidays and local events.' },
            { name: 'Model', detail: 'ARIMAX, cubature Kalman filters and machine-learning models with external regressors.' },
            { name: 'Track', detail: 'Dashboards follow forecast KPIs and accuracy so issues surface early.' },
            { name: 'Plan', detail: 'Forecasts feed inventory planning; results explained to non-technical stakeholders.' },
        ],
        stack: ['ARIMAX', 'Cubature Kalman Filter', 'XGBoost', 'Random forest', 'Python', 'R', 'Julia'],
        href: `${BLOG}/projects/7_forecasting/`,
    },
    {
        id: 'mmm',
        kicker: 'Marketing science',
        title: 'Market mix modelling and media optimisation',
        org: 'Kvantum Inc. · now Kawkit',
        summary: 'How much each channel really drives sales, and how to split the next budget. Led a team of three at Kvantum; Kawkit is my open, Bayesian take on the same problem.',
        results: [
            { value: '3', label: 'person team led' },
            { value: '200%', label: 'more scalable' },
            { value: 'Bayesian', label: 'ranges, not point guesses' },
        ],
        steps: [
            { name: 'Model', detail: 'Spend and revenue by channel, with carry-over and saturation.' },
            { name: 'Estimate', detail: 'Kawkit fits a Bayesian model in PyMC and shows every estimate as a probability range.' },
            { name: 'Optimise', detail: 'BFGS optimisation finds the budget split with the best return.' },
            { name: 'Scale', detail: 'Parallel processing and API standards made the pipeline 200% more scalable.' },
        ],
        stack: ['BFGS', 'PyMC', 'Python', 'RabbitMQ', 'Redis', 'Supabase'],
        href: `${BLOG}/projects/10_mmm/`,
        code: 'https://github.com/adarshnair01/kawkit',
        live: 'https://adarshnair.in/kawkit/',
    },
];

// ---- Experience -----------------------------------------------------------------------

export const EXPERIENCE = [
    {
        company: 'Yum! Digital & Technology',
        note: 'Yum! Brands · Remote, Bengaluru',
        period: 'Apr 2021 – Present',
        roles: [
            { title: 'Senior Data Science Manager', period: '2023 – Present' },
            { title: 'Data Science Manager', period: '2021 – 2023' },
        ],
        highlights: [
            'Built and deployed a GenAI WhatsApp bot for KFC India with LLMs and agentic workflows, automating 85% of customer inquiries.',
            'Fine-tuned on a proprietary knowledge base, raising first-response resolution for order queries from 60% to 75%.',
            'Cut average response time from 45 s to 12 s by optimising the agentic workflow; prompt engineering cut escalated tickets by 30%.',
            'Set up A/B testing and evaluation that continuously monitors response quality, lifting digital-support CSAT by 5%.',
            'Lead a multi-market KFC operations analytics initiative predicting Same Store Transaction Growth from CX, EX, ROCC, routines and drive-thru data, on one cross-market feature pipeline.',
            'Deployed a recommender across multiple international markets: +70% user engagement, 7M+ requests a day at 50 ms, with A/B tests on conversion and average order value.',
            'Managed a team of 9 data scientists delivering predictive modelling, segmentation and pricing; built and deployed a segmentation API for marketing.',
            'Led propensity modelling to prioritise high-likelihood buyers; improved pipeline and evaluation reliability by 15%.',
            'Present findings, strategy and roadmaps to executives and senior leadership across markets.',
        ],
    },
    {
        company: 'Kvantum Inc.',
        note: 'Acquired by Yum! · Gurgaon, then remote',
        period: 'Aug 2017 – Mar 2021',
        roles: [
            { title: 'Principal Data Scientist', period: '2019 – 2021', note: 'Promoted from Senior Data Scientist' },
            { title: 'Data Scientist', period: '2017 – 2019' },
        ],
        highlights: [
            'Led a team of 3 building market mix modelling and media optimisation, using BFGS to maximise ROI across channels.',
            'Directed end-to-end development and deployment of a sales forecasting system for inventory planning.',
            'Introduced parallel processing and API standards that made the pipelines 200% more scalable.',
            'Built the Voice of Consumer NLP APIs for sentiment, topics and trends; cut inference latency 62%, from 320 ms to 120 ms, lifting client satisfaction 12%.',
            'Architected auto-scaling pipelines for up to 3M requests a day at 99.95% uptime; monitoring cut production incidents by 40%.',
            'Designed forecast KPI dashboards and explained complex models to non-technical stakeholders.',
            'Improved documentation, cutting onboarding time by 3 days, and automated workflows to save 4 hours a week.',
        ],
    },
    {
        company: 'MAQ Software',
        note: 'Hyderabad',
        period: 'Aug 2016 – Jul 2017',
        roles: [{ title: 'Software Engineer I', period: '2016 – 2017' }],
        highlights: [
            'Developed web features on AWS S3, Lambda and Elasticsearch for fast retrieval.',
            'Improved search indexing and query tuning, cutting page load by 45 ms.',
        ],
    },
];

export const EDUCATION = [
    { degree: 'M.Tech, Robotics and Automation', school: 'Indian Institute of Information Technology, Allahabad', years: '2014 – 2016' },
    { degree: 'B.E., Information Technology', school: 'Government Engineering College, Bhavnagar', years: '2009 – 2013' },
];

export const PUBLICATIONS = [
    {
        title: 'Preserving Cluster Identity Across Time: An Incremental Cosine Similarity Approach',
        authors: 'A. Nair, K. K. Aishwariya',
        venue: 'TENCON 2025 · IEEE Region 10 · Kota Kinabalu · pp. 1053–1057',
        href: 'https://doi.org/10.1109/TENCON66050.2025.11375049',
        line: 'Keeps customer segments recognisable from one month to the next, so cluster drift in streaming data doesn\'t scramble them.',
    },
    {
        title: 'Voronoi Heuristic-Driven Multi-Objective Optimization in Motion Planning',
        authors: 'A. Nair, R. Kala',
        venue: 'IEEE REACS 2025 · Gwalior · pp. 1–6',
        href: 'https://doi.org/10.1109/REACS67479.2025.11413433',
        line: 'Finds good paths through complex environments by combining Voronoi heuristics with multi-objective optimisation.',
    },
];

export const CERTIFICATIONS = [
    { name: 'Professional Machine Learning Engineer', issuer: 'Google Cloud', year: '2025' },
    { name: 'Generative AI with Large Language Models', issuer: 'DeepLearning.AI', year: '2024' },
];

export const AWARDS = [
    { name: 'Recommendation engine rollout', by: 'Yum! · 2024', note: 'Recognised company-wide at a town hall' },
    { name: 'Achieving Breakthrough Results', by: 'Yum! · Oct 2023', note: 'For outstanding project delivery and impact' },
    { name: 'Wave of Happiness Award', by: '2023', note: 'For a collaborative, high-engagement culture' },
    { name: 'Most Reliable Employee', by: 'Kvantum Inc. · 2020', note: 'For consistent delivery and client satisfaction' },
];

export const SKILLS = [
    { group: 'GenAI', items: ['LLMs', 'LLM agents', 'CrewAI', 'LangChain', 'RAG', 'ChromaDB', 'Milvus', 'Vector databases', 'Fine-tuning', 'Prompt engineering', 'Ollama', 'Transformers'] },
    { group: 'Machine learning', items: ['Recommender systems', 'Time series', 'ARIMAX', 'Cubature Kalman filter', 'NLP', 'XGBoost', 'Random forests', 'SVM', 'KNN', 'Neural networks', 'Word2Vec', 'LDA', 'NER', 'PCA', 'SHAP', 'LIME', 'BFGS', 'Pareto-NBD', 'Market basket analysis'] },
    { group: 'Frameworks', items: ['TensorFlow', 'TensorFlow Recommenders', 'Keras', 'scikit-learn', 'PyMC', 'pandas', 'NumPy', 'SciPy', 'statsmodels', 'spaCy', 'NLTK', 'Gensim', 'SQLAlchemy'] },
    { group: 'Data and MLOps', items: ['Docker', 'Kubernetes', 'Kafka', 'Spark', 'Redis', 'RabbitMQ', 'Elasticsearch', 'FastAPI', 'Snowflake', 'DuckDB', 'MongoDB', 'SQL'] },
    { group: 'Cloud', items: ['AWS SageMaker', 'Lambda', 'S3', 'EC2', 'Glue', 'CloudWatch'] },
    { group: 'Languages and BI', items: ['Python', 'R', 'Julia', 'MATLAB', 'SQL', 'JavaScript', 'Java', 'C++', 'C#', 'Power BI', 'DOMO', 'Tableau'] },
];

// ---- Things I've built ------------------------------------------------------------------

export const BUILT = [
    { title: 'Travelator', line: 'Turn a trip into a reel on a map: photos are placed by GPS and named after the nearest landmark.', tags: ['React', 'Remotion', 'Maps'], href: LINKS.travelator, source: 'https://github.com/adarshnair01/travelator', image: '/tools/travelator.webp' },
    { title: 'Lyric Studio', line: 'Painted lyric videos from a song. Whisper transcribes the lyrics in the browser, on WebGPU where available.', tags: ['Whisper', 'WebGPU', 'WebGL'], href: LINKS.lyricsStudio, source: 'https://github.com/adarshnair01/lyrics-studio', image: '/tools/lyrics-studio.webp' },
    { title: 'Kawkit', line: 'Bayesian marketing mix modelling: upload spend and revenue, get a budget split with probability ranges.', tags: ['PyMC', 'Supabase', 'React'], href: 'https://adarshnair.in/kawkit/', source: 'https://github.com/adarshnair01/kawkit' },
    { title: 'DataCanvas', line: 'Drag-and-drop charts and dashboards from CSV and Excel, powered by DuckDB, in the browser or on the desktop.', tags: ['DuckDB-Wasm', 'Tauri', 'ECharts'], href: 'https://adarshnair.in/data_canvas/', source: 'https://github.com/adarshnair01/data_canvas' },
    { title: 'Shipping schedule extractor', line: 'Reads shipping schedules from PDFs with Gemini and OCR, and scores its own confidence for every row.', tags: ['Gemini', 'PaddleOCR', 'FastAPI'], source: 'https://github.com/adarshnair01/ship-detail-extractor' },
    { title: 'Voronoi path planning', line: 'The motion-planning research from my M.Tech, now an IEEE paper.', tags: ['Robotics', 'Optimisation'], source: 'https://github.com/adarshnair01/Voronoi-Path-Planning' },
];

export const WRITING = [
    { title: 'Data science blog', line: 'Hundreds of articles on LLMs, agents, MLOps and the maths behind models, plus project write-ups.', href: LINKS.blog },
    { title: 'Books', line: 'What I\'m reading and what stayed with me.', href: LINKS.books },
    { title: 'Travel stories', line: 'Wander Notes: trips across India and beyond, with history pieces.', href: LINKS.travel },
];

export const INTERESTS = ['Street and landscape photography', 'Travelling across India', 'Weekend football', 'Sci-fi novels', 'Quantum physics'];
