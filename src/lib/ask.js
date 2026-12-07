// The "Ask about me" assistant. It is retrieval only: every answer is a passage taken
// from this site, found with BM25 over the profile data, in the browser. No model, no
// server, so it cannot make anything up. Each passage carries the section it came from.
import {
    AI_CAPABILITIES, AWARDS, BUILT, CASES, CERTIFICATIONS, EDUCATION, EXPERIENCE,
    INTERESTS, PERSON, PUBLICATIONS, SKILLS, WRITING,
} from '../data/profile';
import { LINKS } from '../siteConfig';

const email = LINKS.email.replace('mailto:', '');

// Hand-written passages for the questions people ask most, then everything else
// generated from the data so the assistant never drifts from the page.
const PASSAGES = [
    { id: 'who', section: 'about', title: 'Who Adarsh is', keys: 'who are you about adarsh introduce summary background profile role current job',
        text: `${PERSON.name} is a ${PERSON.title} at ${PERSON.company} (Yum! Brands), based in ${PERSON.location}. ${PERSON.summary}` },
    { id: 'genai', section: 'ai', title: 'Work with LLMs, GenAI and agents', keys: 'genai generative ai llm llms large language models agents agentic rag langchain crewai chatbot whatsapp kfc fine tuning experience',
        text: 'At Yum! he built and deployed a GenAI WhatsApp bot for KFC India using LLMs and agentic workflows (LangChain, CrewAI, RAG over ChromaDB and Milvus). It automates 85% of customer inquiries and cut average response time from 45 s to 12 s. Fine-tuning on a proprietary knowledge base raised first-response resolution from 60% to 75%, prompt engineering cut escalations by 30%, and an A/B evaluation framework lifted CSAT by 5%. He holds DeepLearning.AI\'s Generative AI with LLMs certificate.' },
    { id: 'contact', section: 'contact', title: 'How to reach Adarsh', keys: 'contact email reach hire talk connect linkedin message',
        text: `Email ${email}, or connect on LinkedIn (linkedin.com/in/adarshnair01). He is open to conversations about data science, GenAI and leadership roles.` },
    { id: 'team', section: 'experience', title: 'Leadership', keys: 'team lead leadership manage manager people size how many reports',
        text: 'He manages a team of 9 data scientists and analysts at Yum! Digital & Technology, and led a team of 8 to build the recommendation engine; his team also built the KFC India GenAI agent and KFC operations analytics. At Kvantum he led a team of 3 on market mix modelling. He presents strategy and results to executives and senior leadership.' },
    { id: 'years', section: 'experience', title: 'Experience in years', keys: 'years experience how long career since started',
        text: 'About 10 years: software engineering at MAQ Software (2016), data science at Kvantum Inc. from August 2017 (Principal Data Scientist from 2019), and data science leadership at Yum! since April 2021, as Senior Data Science Manager since 2023.' },
    { id: 'location', section: 'about', title: 'Where he is based', keys: 'where location based city live remote bangalore bengaluru india relocate',
        text: 'Bengaluru, India. His role at Yum! is remote.' },
    { id: 'langs', section: 'about', title: 'Languages he speaks', keys: 'languages speak hindi malayalam gujarati english',
        text: `He speaks ${PERSON.languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(', ')}.` },
    { id: 'interests', section: 'writing', title: 'Outside work', keys: 'hobbies interests outside work free time personal fun',
        text: `${INTERESTS.join(', ')}. He also writes a data science blog, a books blog and travel stories.` },
    { id: 'resume', section: 'contact', title: 'Résumé', keys: 'resume cv download pdf',
        text: 'His full CV is on the blog at adarshnair.in/blog/cv/, and the details are all on this page: experience, publications, certifications and skills.' },
    ...CASES.map((c) => ({
        id: `case-${c.id}`, section: 'work', title: c.title,
        keys: `${c.kicker} ${c.title} ${c.org} ${c.stack.join(' ')} project case study`,
        text: `${c.summary} Results: ${c.results.map((r) => `${r.value} ${r.label}`).join('; ')}. How it works: ${c.steps.map((s) => `${s.name}: ${s.detail}`).join(' ')}`,
    })),
    ...AI_CAPABILITIES.map((a) => ({
        id: `ai-${a.id}`, section: 'ai', title: a.title, keys: `${a.tags.join(' ')} genai llm`,
        text: `${a.body} Example: ${a.proof}.`,
    })),
    ...EXPERIENCE.map((e) => ({
        id: `exp-${e.company}`, section: 'experience', title: `${e.company} (${e.period})`,
        keys: `${e.company} ${e.roles.map((r) => r.title).join(' ')} job role work experience`,
        text: `${e.roles.map((r) => `${r.title}, ${r.period}`).join('; ')}. ${e.highlights.join(' ')}`,
    })),
    { id: 'edu', section: 'credentials', title: 'Education', keys: 'education degree university college study masters mtech bachelors iiit allahabad bhavnagar',
        text: EDUCATION.map((e) => `${e.degree}, ${e.school} (${e.years})`).join('. ') + '.' },
    { id: 'pubs', section: 'credentials', title: 'Publications', keys: 'papers publications research ieee tencon reacs published paper clustering voronoi',
        text: PUBLICATIONS.map((p) => `"${p.title}" (${p.venue}): ${p.line}`).join(' ') },
    { id: 'certs', section: 'credentials', title: 'Certifications', keys: 'certifications certificates certified google deeplearning course',
        text: CERTIFICATIONS.map((c) => `${c.name}, ${c.issuer} (${c.year})`).join('; ') + '.' },
    { id: 'awards', section: 'credentials', title: 'Awards', keys: 'awards recognition recognised prize',
        text: AWARDS.map((a) => `${a.name} (${a.by}): ${a.note}`).join('. ') + '.' },
    { id: 'skills', section: 'skills', title: 'Skills and tools', keys: 'skills stack tools technologies python tensorflow aws know',
        text: SKILLS.map((s) => `${s.group}: ${s.items.join(', ')}`).join('. ') + '.' },
    ...BUILT.map((b) => ({
        id: `built-${b.title}`, section: 'built', title: b.title, keys: `${b.tags.join(' ')} side project built tool app open source`,
        text: b.line,
    })),
    { id: 'writing', section: 'writing', title: 'Writing', keys: 'blog writing articles posts books travel',
        text: WRITING.map((w) => `${w.title}: ${w.line}`).join(' ') },
];

const STOP = new Set('a an and are as at be by can could did do does for from has have he his how i in is it its me my of on or our tell that the their them there this to was what when where which who why will with you your about adarsh nair'.split(' '));
const SYNONYMS = {
    gen: ['genai'], generative: ['genai', 'llm'], chatgpt: ['llm'], gpt: ['llm'], ai: ['genai', 'llm', 'ml'],
    ml: ['machine', 'learning'], recommender: ['recommendation'], recommend: ['recommendation'],
    job: ['experience', 'role'], work: ['experience', 'role', 'project'], worked: ['experience'],
    study: ['education'], studied: ['education'], degree: ['education'], college: ['education'],
    paper: ['publications'], research: ['publications'], hire: ['contact'], email: ['contact'],
    forecast: ['forecasting'], churn: ['propensity'], segment: ['segmentation'],
    agent: ['agents', 'agentic'], kfc: ['kfc', 'yum'], sstg: ['sstg', 'growth'], crewai: ['crewai', 'agents'], chatbot: ['whatsapp', 'agent'], bot: ['whatsapp', 'agent'], cv: ['resume'], manage: ['team', 'lead'],
};

const stem = (w) => w.replace(/(ing|ed|es|s)$/, '') || w;
const tokens = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9+ ]/g, ' ').split(/\s+/)
    .filter((w) => w && !STOP.has(w)).map(stem);

const DOCS = PASSAGES.map((p) => {
    const words = [...tokens(p.keys), ...tokens(p.keys), ...tokens(p.title), ...tokens(p.text)];
    const tf = new Map();
    words.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1));
    return { ...p, tf, len: words.length };
});
const AVG = DOCS.reduce((n, d) => n + d.len, 0) / DOCS.length;
const DF = new Map();
DOCS.forEach((d) => d.tf.forEach((_, w) => DF.set(w, (DF.get(w) || 0) + 1)));

export const PASSAGE_COUNT = DOCS.length;

/** The best passages for a question, best first, with their BM25 scores. */
export function search(question, k = 3) {
    const q = tokens(question);
    const terms = [...new Set(q.flatMap((w) => [w, ...(SYNONYMS[w] || []).map(stem)]))];
    if (!terms.length) return [];
    const k1 = 1.4, b = 0.75;
    return DOCS.map((d) => {
        let score = 0;
        for (const t of terms) {
            const f = d.tf.get(t);
            if (!f) continue;
            const idf = Math.log(1 + (DOCS.length - DF.get(t) + 0.5) / (DF.get(t) + 0.5));
            score += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / AVG));
        }
        return { ...d, score };
    }).filter((d) => d.score > 1.2).sort((x, y) => y.score - x.score).slice(0, k);
}

export const SUGGESTIONS = [
    'What has he built with LLMs and agents?',
    'What did he do for KFC?',
    'How big is the team he leads?',
    'Tell me about the recommendation engine',
    'Which papers has he published?',
    'What certifications does he have?',
    'How do I contact him?',
];
