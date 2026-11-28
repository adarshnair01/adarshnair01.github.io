import { motion } from 'framer-motion';
import { useState } from 'react';
import ProjectHUD from './ProjectHUD';
import { Crosshair, ArrowRight } from 'lucide-react';
import { MangaHeading } from './MangaUI';

const Projects = () => {
    const [selectedProject, setSelectedProject] = useState(null);

    const projects = [
        {
            id: 'REC-SYS-01',
            title: 'Recommendation Engine',
            desc: 'Built a scalable recommendation engine for a leading restaurant brand to personalize customer experience and increase revenue.',
            technicalDesc: 'Architected and deployed a hybrid recommendation system leveraging collaborative filtering and content-based filtering algorithms. Processed over 10TB of transaction data to generate real-time personalized menu suggestions for 5M+ daily active users. The system uses a two-tower neural network architecture for candidate retrieval and ranking.',
            tags: ['Python', 'TensorFlow', 'Redis', 'AWS SageMaker', 'Kubernetes'],
            latency: '< 50ms',
            accuracy: '95%',
            features: [
                'Real-time inference < 50ms latency',
                'Hybrid Two-Tower Neural Network Architecture',
                'A/B Testing Framework Integration',
                'Automated Model Retraining Pipeline (Airflow)',
                'Scalable to 10M+ users'
            ],
            challenge: 'Handling the "Cold Start" problem for new users while maintaining sub-50ms inference time during peak lunch hours.',
            solution: 'Implemented a fallback popularity-based heuristic for new users and used Redis caching for pre-computed embeddings of top items, reducing P99 latency by 40%.',
            metrics: [
                { value: '+15%', label: 'Revenue Lift' },
                { value: '50ms', label: 'Avg Latency' },
                { value: '5M+', label: 'Daily Users' }
            ],
            link: 'https://github.com/adarshnair01/Recommendation-Engine',
            image: '/recommendation-engine.webp'
        },
        {
            id: 'TS-FC-02',
            title: 'Sales Forecasting System',
            desc: 'End-to-end development of a sales forecasting system improving accuracy by 25% using time-series modeling.',
            technicalDesc: 'Developed a robust multi-variate time-series forecasting pipeline using Facebook Prophet and LSTM networks. The system predicts inventory requirements for 2,000+ store locations up to 4 weeks in advance, accounting for seasonality, holidays, and local events.',
            tags: ['Time Series', 'ARIMA', 'Prophet', 'Python', 'Azure Data Factory'],
            latency: '< 15ms',
            accuracy: '92%',
            features: [
                'Multi-horizon forecasting (Daily, Weekly)',
                'Automated Anomaly Detection',
                'Integration with Supply Chain ERP',
                'Event-based lift quantization',
                'Dashboard for Regional Managers'
            ],
            challenge: 'High variance in sales data due to localized events/promotions made standard ARIMA models inaccurate.',
            solution: 'Integrated external regressors (weather, promotions, holidays) into the Prophet model and ensemble techniques, boosting forecast accuracy (MAPE) from 78% to 92%.',
            metrics: [
                { value: '+25%', label: 'Accuracy' },
                { value: '$2M', label: 'Waste Saved' },
                { value: '2k+', label: 'Stores' }
            ],
            link: null,
            note: 'Internal project · Kvantum Inc.',
            image: '/sales-forecasting.webp'
        },
        {
            id: 'CHURN-PRED-03',
            title: 'Customer Churn Prediction',
            desc: 'Implemented predictive models to identify at-risk customers and developed segmentation strategies.',
            technicalDesc: 'Engineered a churn prediction classifier using XGBoost and Random Forest on a dataset of 2M+ customers. Identified key behavioral markers (e.g., reduced session frequency, support ticket volume) to trigger automated retention campaigns.',
            tags: ['Scikit-learn', 'XGBoost', 'Pandas', 'Tableau', 'SQL'],
            latency: '< 10ms',
            accuracy: '81%',
            features: [
                'Propensity Score Modeling',
                'Dynamic Customer Segmentation (RFM)',
                'Automated Email Trigger Integration',
                'Explainable AI (SHAP Values)',
                'Monthly Cohort Analysis'
            ],
            challenge: 'Imbalanced dataset (only 5% churn rate) causing models to bias towards the majority class.',
            solution: 'Applied SMOTE (Synthetic Minority Over-sampling Technique) and calibrated probability thresholds to optimize Recall without sacrificing Precision.',
            metrics: [
                { value: '85%', label: 'Recall' },
                { value: '-10%', label: 'Churn Rate' },
                { value: '1.2M', label: 'Retained' }
            ],
            link: null,
            note: 'Internal project · Yum! Brands',
            image: '/churn-prediction.webp'
        }
    ];

    return (
        <section id="projects" className="py-24 bg-transparent relative">
            <div className="container mx-auto px-2 sm:px-4">
                <MangaHeading
                    chapter="CHAPTER 03"
                    kana="ミッション記録"
                    title="Featured Projects"
                    subtitle="Select any mission panel to open the full technical dossier"
                />

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {projects.map((project, index) => {
                        const topBar = ['bg-crimson', 'bg-manga-gold', 'bg-ink'][index % 3];
                        const barText = index === 1 ? 'text-ink' : 'text-paper-card';
                        return (
                            <motion.button
                                type="button"
                                key={project.id}
                                initial={{ opacity: 0, y: 28 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.08 }}
                                onClick={() => setSelectedProject(project)}
                                className="group text-left manga-panel-hover flex flex-col overflow-hidden"
                            >
                                {/* Mission Header Ribbon */}
                                <div className={`w-full px-4 py-2 ${topBar} ${barText} border-b-[3px] border-ink flex items-center justify-between`}>
                                    <span className="font-mono text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                                        <Crosshair size={13} /> MISSION 0{index + 1}
                                    </span>
                                    <span className="font-mono text-[10px] font-bold opacity-85">
                                        {project.id}
                                    </span>
                                </div>

                                {/* Preview Artwork with Comic Halftone Overlay */}
                                <div className="h-52 w-full overflow-hidden relative border-b-[3px] border-ink bg-ink">
                                    <img
                                        src={project.image}
                                        alt={project.title}
                                        width="1024"
                                        height="1024"
                                        loading="lazy"
                                        decoding="async"
                                        className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 contrast-110 saturate-90 group-hover:saturate-110"
                                    />
                                    <div className="absolute inset-0 halftone-dots opacity-25 group-hover:opacity-0 transition-opacity pointer-events-none" aria-hidden="true" />
                                    <div className="absolute bottom-2 right-2 bg-manga-gold border-2 border-ink px-2 py-0.5 font-manga text-sm tracking-wider text-ink shadow-[2px_2px_0_#111115]">
                                        {project.metrics[0].value} {project.metrics[0].label}
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-6 flex-1 flex flex-col justify-between bg-paper-card">
                                    <div>
                                        <h3 className="text-2xl font-display font-bold text-ink mb-1.5 group-hover:text-crimson transition-colors">
                                            {project.title}
                                        </h3>
                                        {project.note && (
                                            <p className="text-[11px] font-mono font-bold uppercase text-crimson mb-2">
                                                {project.note}
                                            </p>
                                        )}
                                        <p className="text-text-muted mb-5 text-sm line-clamp-3 leading-relaxed font-medium">
                                            {project.desc}
                                        </p>
                                    </div>

                                    <div>
                                        <div className="flex flex-wrap gap-1.5 mb-5">
                                            {project.tags.slice(0, 3).map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="px-2 py-0.5 text-[10px] font-mono font-bold text-ink bg-paper border-2 border-ink group-hover:bg-manga-gold transition-colors"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                            {project.tags.length > 3 && (
                                                <span className="px-2 py-0.5 text-[10px] font-mono font-bold text-text-muted">
                                                    +{project.tags.length - 3}
                                                </span>
                                            )}
                                        </div>

                                        <div className="inline-flex items-center gap-1.5 font-display font-bold text-sm uppercase tracking-wider text-crimson group-hover:translate-x-1 transition-transform">
                                            Open Dossier <ArrowRight size={15} />
                                        </div>
                                    </div>
                                </div>
                            </motion.button>
                        );
                    })}
                </div>
            </div>

            {/* Manga Mission Dossier Modal */}
            <ProjectHUD
                isOpen={!!selectedProject}
                onClose={() => setSelectedProject(null)}
                project={selectedProject}
                onNext={() => {
                    const currentIndex = projects.findIndex((p) => p.id === selectedProject?.id);
                    if (currentIndex !== -1) {
                        setSelectedProject(projects[(currentIndex + 1) % projects.length]);
                    }
                }}
                onPrev={() => {
                    const currentIndex = projects.findIndex((p) => p.id === selectedProject?.id);
                    if (currentIndex !== -1) {
                        setSelectedProject(projects[(currentIndex - 1 + projects.length) % projects.length]);
                    }
                }}
            />
        </section>
    );
};

export default Projects;
