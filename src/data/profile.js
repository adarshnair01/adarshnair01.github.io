// Everything the site says about Adarsh, in one place. Sources: the CV data and project
// write-ups in the blog repo (_data/cv.yml, _projects/, _bibliography/papers.bib), the
// GitHub profile README and the project repos. Nothing here should be invented.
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
        'Senior data science leader with 10 years of experience delivering ML-driven marketing analytics and personalisation at scale. I lead teams that build recommender systems, customer segmentation, forecasting and LLM-powered customer support, from the first model to the production API.',
    languages: [
        { name: 'Hindi', level: 'Native' },
        { name: 'Malayalam', level: 'Native' },
        { name: 'Gujarati', level: 'Fluent' },
        { name: 'English', level: 'Fluent' },
    ],
};

export const METRICS = [
    { value: '10', suffix: ' yrs', label: 'building ML in production' },
    { value: '5M+', label: 'daily users served by my recommender' },
    { value: '65%', label: 'of L1 support queries automated by an LLM agent' },
    { value: '9', label: 'data scientists and analysts led' },
];

// ---- GenAI & agents --------------------------------------------------------------------

export const AI_CAPABILITIES = [
    {
        id: 'rag',
        title: 'Retrieval-augmented generation',
        body: 'Grounded answers from company knowledge: hybrid BM25 and dense retrieval over a vector database, with prompts that refuse to answer outside the retrieved context.',
        proof: 'WhatsApp support assistant over 5,000+ pages of policies and manuals',
        tags: ['LangChain', 'Weaviate', 'Embeddings', 'Hybrid search'],
    },
    {
        id: 'agents',
        title: 'Agentic workflows',
        body: 'LLMs that decide the next step and call tools: checking an order, verifying a customer by OTP, or handing over to a human, with conversation memory across turns.',
        proof: '65% of L1 queries automated; first response from 45 min to under 5 s',
        tags: ['Function calling', 'LangSmith tracing', 'FastAPI', 'Celery', 'Redis'],
    },
    {
        id: 'finetune',
        title: 'Fine-tuning open models',
        body: 'LoRA and QLoRA fine-tuning of Llama 3 and Mistral 7B for strict, schema-bound outputs, served with vLLM and 4-bit AWQ quantisation.',
        proof: '150+ intents at 94.2% F1, 70% cheaper than an API model',
        tags: ['Llama 3', 'Mistral', 'QLoRA', 'vLLM', 'Unsloth'],
    },
    {
        id: 'eval',
        title: 'Evaluation and guardrails',
        body: 'Tracing, held-out test sets, grounding prompts, PII redaction and LLM self-scored confidence, so a model\'s answer comes with a reason to trust it, or a hand-off.',
        proof: 'Gemini document extractor that scores its own confidence per row',
        tags: ['Grounding', 'PII redaction', 'Confidence scoring', 'A/B tests'],
    },
];

export const GENAI_STACK = ['LLMs', 'LangChain', 'RAG', 'Vector databases', 'Fine-tuning', 'Prompt engineering', 'Ollama', 'Transformers', 'Gemini API', 'Whisper', 'vLLM'];

// ---- Case studies (each one drawn as the steps the system takes) ---------------------

export const CASES = [
    {
        id: 'whatsapp',
        kicker: 'GenAI · Agent',
        title: 'LLM support agent on WhatsApp',
        org: 'Yum! Digital & Technology',
        summary: 'Replaced a rigid rule-based bot with an LLM agent that understands free text, keeps context across a conversation and looks things up before it answers.',
        results: [
            { value: '65%', label: 'L1 queries automated' },
            { value: '4.6/5', label: 'CSAT, up from 3.8' },
            { value: '<5 s', label: 'first response, from 45 min' },
        ],
        steps: [
            { name: 'Receive', detail: 'A FastAPI webhook takes the WhatsApp message (Twilio) and queues it on Celery.' },
            { name: 'Remember', detail: 'A Redis session store brings back the last turns, so "the second one" makes sense.' },
            { name: 'Retrieve', detail: 'Hybrid search (BM25 + embeddings) over 5,000+ pages of policies and manuals in Weaviate.' },
            { name: 'Act', detail: 'The model calls tools: order status, OTP identity check, or escalation to a human.' },
            { name: 'Answer', detail: 'A grounded reply, or "let me connect you with a human" when the context has no answer.' },
        ],
        stack: ['LangChain', 'LangSmith', 'FastAPI', 'Celery', 'Redis', 'Weaviate', 'PostgreSQL', 'Twilio'],
        href: `${BLOG}/projects/2_whatsapp_chatbot/`,
    },
    {
        id: 'intents',
        kicker: 'GenAI · Fine-tuning',
        title: 'Fine-tuned LLM for intent routing',
        org: 'Yum! Digital & Technology',
        summary: 'A small open model, fine-tuned to route customer messages into a fixed taxonomy: faster and cheaper than a general API model, and it never invents a category.',
        results: [
            { value: '94.2%', label: 'F1 across 150+ intents' },
            { value: '~150 ms', label: 'per request on an A10G' },
            { value: '−70%', label: 'cost vs an API model' },
        ],
        steps: [
            { name: 'Curate', detail: '500,000+ labelled chats, deduplicated and PII-redacted; rare intents balanced with synthetic examples.' },
            { name: 'Format', detail: 'Instruction tuples where the system prompt carries the taxonomy and the answer is JSON.' },
            { name: 'Fine-tune', detail: 'QLoRA on Llama 3 8B and Mistral 7B with Axolotl and Unsloth, early-stopped on validation loss.' },
            { name: 'Serve', detail: 'vLLM with 4-bit AWQ weights, containerised on Kubernetes (EKS).' },
            { name: 'Route', detail: 'Each message goes to the right queue; 12 points better than the BERT baseline.' },
        ],
        stack: ['Llama 3', 'Mistral 7B', 'QLoRA', 'Axolotl', 'Unsloth', 'vLLM', 'AWQ', 'EKS'],
        href: `${BLOG}/projects/1_finetuning_llm/`,
    },
    {
        id: 'reco',
        kicker: 'Personalisation',
        title: 'Two-tower recommendation engine',
        org: 'Yum! Digital & Technology',
        summary: 'Personalised menu recommendations for a leading restaurant brand, built and rolled out by a team of eight. The rollout was recognised company-wide at a town hall.',
        results: [
            { value: '5M+', label: 'daily users' },
            { value: '+15%', label: 'revenue' },
            { value: '<50 ms', label: 'inference' },
        ],
        steps: [
            { name: 'Embed', detail: 'User and item towers (TensorFlow Recommenders); sequential models and LSTMs capture behaviour over time.' },
            { name: 'Retrieve', detail: 'Candidate items found by nearest neighbours in the shared embedding space.' },
            { name: 'Rank', detail: 'A ranking model orders the candidates; new users fall back to popularity to solve cold start.' },
            { name: 'Serve', detail: 'Pre-computed embeddings cached in Redis; Docker and Kafka keep inference under 50 ms.' },
            { name: 'Learn', detail: 'A/B tests, KPIs and monitoring, with automated retraining.' },
        ],
        stack: ['TensorFlow Recommenders', 'Two-tower', 'LSTM', 'Redis', 'Kafka', 'Docker', 'AWS SageMaker'],
        href: `${BLOG}/projects/3_recommendation_engine/`,
        code: 'https://github.com/adarshnair01/Recommendation-Engine',
        image: '/recommendation-engine.webp',
    },
    {
        id: 'propensity',
        kicker: 'Marketing ML',
        title: 'Propensity, segmentation and churn',
        org: 'Yum! Digital & Technology',
        summary: 'Who is likely to buy, who is about to leave, and which group each customer belongs to, served to marketing as an API. The way segments stay stable over time became an IEEE paper.',
        results: [
            { value: '+10%', label: 'conversion (propensity)' },
            { value: '+10%', label: 'marketing effectiveness' },
            { value: 'IEEE', label: 'TENCON 2025 paper' },
        ],
        steps: [
            { name: 'Features', detail: 'Behaviour, recency, frequency and value features for millions of customers.' },
            { name: 'Score', detail: 'Propensity and churn classifiers (XGBoost, random forests) with calibrated thresholds for imbalanced data.' },
            { name: 'Segment', detail: 'Behavioural clusters, kept consistent across months with an incremental cosine-similarity method.' },
            { name: 'Explain', detail: 'SHAP values show why a customer scored as they did.' },
            { name: 'Activate', detail: 'A segmentation API feeds campaign targeting and dashboards.' },
        ],
        stack: ['XGBoost', 'scikit-learn', 'SHAP', 'Clustering', 'FastAPI', 'Tableau'],
        href: `${BLOG}/projects/4_propensity_score/`,
        image: '/churn-prediction.webp',
    },
    {
        id: 'forecast',
        kicker: 'Forecasting',
        title: 'Sales forecasting for inventory planning',
        org: 'Kvantum Inc.',
        summary: 'SKU-level forecasts for inventory planning, including a pharmaceutical client, with dashboards that track accuracy so planners can trust the numbers.',
        results: [
            { value: '+25%', label: 'forecast accuracy' },
            { value: '2,000+', label: 'stores forecast' },
            { value: '4 wks', label: 'ahead' },
        ],
        steps: [
            { name: 'Ingest', detail: 'Sales history joined with promotions, holidays, weather and local events.' },
            { name: 'Model', detail: 'ARIMAX, Prophet and LSTM models with external regressors, combined in an ensemble.' },
            { name: 'Check', detail: 'Automated anomaly detection flags odd weeks before they skew the forecast.' },
            { name: 'Publish', detail: 'Forecasts flow to the supply-chain ERP, with KPI dashboards for regional managers.' },
        ],
        stack: ['ARIMAX', 'Prophet', 'LSTM', 'Python', 'Azure Data Factory'],
        href: `${BLOG}/projects/7_forecasting/`,
        image: '/sales-forecasting.webp',
    },
    {
        id: 'mmm',
        kicker: 'Marketing science',
        title: 'Market mix modelling and media optimisation',
        org: 'Kvantum Inc. · now Kawkit',
        summary: 'How much each channel really drives sales, and how to split the next budget. Led a team of three at Kvantum; Kawkit is my open, Bayesian take on the same problem.',
        results: [
            { value: '3', label: 'person team led' },
            { value: '200%', label: 'more scalable pipeline' },
            { value: 'Bayesian', label: 'ranges, not point guesses' },
        ],
        steps: [
            { name: 'Model', detail: 'Spend and revenue by channel, with carry-over and saturation.' },
            { name: 'Estimate', detail: 'Kawkit fits a Bayesian model in PyMC and shows every estimate as a probability range.' },
            { name: 'Optimise', detail: 'BFGS optimisation finds the budget split with the best return.' },
            { name: 'Recommend', detail: 'A recommended allocation, with parallel processing and API standards behind it.' },
        ],
        stack: ['PyMC', 'BFGS', 'Python', 'Supabase', 'React'],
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
            { title: 'Senior Data Science Manager', period: '2022 – Present', note: 'Now titled Lead Data Scientist' },
            { title: 'Data Science Manager', period: '2021 – 2022' },
        ],
        highlights: [
            'Led the integration of large language models with LangChain into AI-driven customer support.',
            'Built and deployed NLP models that understand and generate human-like text.',
            'Manage a team of 9 data scientists and analysts delivering predictive modelling, segmentation and pricing.',
            'Led a team of 8 to design and build the recommendation engine; recognised company-wide at a town hall for the ML platform rollout.',
            'Propensity model lifted conversion by 10%; segmentation lifted marketing effectiveness by 10%.',
            'Built and deployed a segmentation API powering marketing workflows and dashboards.',
            'Scaled production services with Docker and Kafka to 50 ms responses at high reliability; improved pipeline and evaluation reliability by 15%.',
            'Set KPIs and model monitoring; present strategy and results to executives across markets.',
        ],
    },
    {
        company: 'Kvantum Inc.',
        note: 'Acquired by Yum! Brands · Gurgaon, then remote',
        period: 'Aug 2017 – Mar 2021',
        roles: [
            { title: 'Principal Data Scientist', period: '2020 – 2021' },
            { title: 'Senior Data Scientist', period: '2019 – 2020' },
            { title: 'Data Scientist', period: '2017 – 2019' },
        ],
        highlights: [
            'Directed the end-to-end sales forecasting system for inventory planning, improving accuracy by 25%.',
            'Led a team of 3 building market mix modelling and media optimisation (BFGS) to maximise ROI across channels.',
            'Introduced parallel processing and API standards that made the pipelines 200% more scalable.',
            'Led integration work during the Yum! Brands acquisition while keeping delivery on schedule.',
            'Built the Voice of Consumer NLP APIs (sentiment, topics, Word2Vec themes); cut inference latency 62%, from 320 ms to 120 ms.',
            'Architected auto-scaling pipelines handling up to 3M requests a day at 99.95% uptime; cut production incidents by 40%.',
            'Recognised with the Wave of Happiness and Most Reliable Employee awards.',
        ],
    },
    {
        company: 'MAQ Software',
        note: 'Hyderabad',
        period: 'Aug 2016 – Jul 2017',
        roles: [{ title: 'Software Engineer', period: '2016 – 2017' }],
        highlights: [
            'Built web features on AWS S3, Lambda and Elasticsearch for fast retrieval; query tuning cut page load by 45 ms.',
            'Automated document generation and built user-support chatbot capabilities.',
        ],
    },
];

export const EDUCATION = [
    { degree: 'M.Tech, Robotics and Automation', school: 'Indian Institute of Information Technology, Allahabad', years: '2014 – 2016' },
    { degree: 'B.E., Information Technology', school: 'Government Engineering College, Bhavnagar', years: '2009 – 2013' },
];

export const PUBLICATIONS = [
    {
        title: 'Preserving Cluster Identity Across Time: an Incremental Cosine Similarity Approach',
        authors: 'Adarsh Nair, Aishwariya K. K.',
        venue: 'TENCON 2025, IEEE Region 10 Conference · pp. 1053–1057',
        href: 'https://doi.org/10.1109/TENCON66050.2025.11375049',
        line: 'Keeps customer segments recognisable from one month to the next, so cluster drift in streaming data doesn\'t scramble them.',
    },
    {
        title: 'Voronoi Heuristic-Driven Multi-Objective Optimization in Motion Planning',
        authors: 'Adarsh Nair, Dr. Rahul Kala',
        venue: 'REACS 2025 · IEEE Xplore',
        href: 'https://reacs2025.iiitm.ac.in/',
        line: 'Finds good paths through complex environments by combining Voronoi heuristics with multi-objective optimisation.',
    },
];

export const CERTIFICATIONS = [
    { name: 'Professional Machine Learning Engineer', issuer: 'Google Cloud', year: '2025' },
    { name: 'Generative AI with Large Language Models', issuer: 'DeepLearning.AI', year: '2024' },
];

export const AWARDS = [
    { name: 'Recommendation engine rollout', by: 'Yum! Digital & Technology', note: 'Recognised company-wide at a town hall' },
    { name: 'Wave of Happiness Award', by: 'Kvantum Inc.', note: 'For a collaborative, high-engagement culture' },
    { name: 'Most Reliable Employee', by: 'Kvantum Inc.', note: 'For consistent delivery and client satisfaction' },
];

export const SKILLS = [
    { group: 'GenAI', items: ['LLMs', 'LangChain', 'RAG', 'Vector databases', 'Fine-tuning (LoRA/QLoRA)', 'Prompt engineering', 'Ollama', 'vLLM', 'Transformers'] },
    { group: 'Machine learning', items: ['Recommender systems', 'Time series (ARIMAX, Prophet)', 'NLP', 'XGBoost', 'Random forests', 'Neural networks', 'Word2Vec', 'SHAP', 'LIME', 'Bayesian modelling', 'Kalman filters', 'BFGS optimisation'] },
    { group: 'Frameworks', items: ['TensorFlow', 'Keras', 'scikit-learn', 'PyMC', 'pandas', 'NumPy', 'SciPy', 'statsmodels', 'spaCy', 'NLTK', 'Gensim'] },
    { group: 'Data and MLOps', items: ['Docker', 'Kubernetes', 'Kafka', 'Spark', 'Redis', 'Elasticsearch', 'FastAPI', 'Airflow', 'SQL', 'DuckDB'] },
    { group: 'Cloud', items: ['AWS SageMaker', 'Lambda', 'S3', 'EC2', 'Glue', 'CloudWatch', 'Azure Data Factory'] },
    { group: 'Languages and BI', items: ['Python', 'R', 'SQL', 'JavaScript', 'Java', 'C++', 'Tableau', 'Power BI', 'Streamlit'] },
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
