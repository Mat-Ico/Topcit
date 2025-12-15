import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import styles from '../assets/styles/Home.module.css';

const Home = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        document.title = 'TOPCIT Review Platform - Master Your Certification';
    }, []);

    const handleStartPreparing = () => {
        navigate('/signup');
    };

    const handleViewCourses = () => {
        navigate('/courses');
    };

    const handleFeatureClick = (featureName, path) => {
        navigate(path);
    };

    return (
        <div className={styles['home-page']}>
            <Navbar isLoggedIn={false} />
            
            <main className={styles['main']}>
                <section className={styles['banner']}>
                    <div className={styles['banner-content']}>
                        <div className={styles['hero-text']}>
                            <h1>Master TOPCIT Certification</h1>
                            <p className={styles['hero-subtitle']}>
                                Comprehensive review platform designed to help you succeed in the Test of Practical Competency in ICT
                            </p>
                            
                            <div className={styles['hero-stats']}>
                                <div className={styles['stat-item']}>
                                    <span className={styles['stat-number']}>10,000+</span>
                                    <span className={styles['stat-label']}>Practice Questions</span>
                                </div>
                                <div className={styles['stat-item']}>
                                    <span className={styles['stat-number']}>95%</span>
                                    <span className={styles['stat-label']}>Success Rate</span>
                                </div>
                                <div className={styles['stat-item']}>
                                    <span className={styles['stat-number']}>50+</span>
                                    <span className={styles['stat-label']}>Mock Tests</span>
                                </div>
                            </div>
                            
                            <div className={styles['cta-buttons']}>
                                <button 
                                    className={`${styles['btn']} ${styles['btn-primary']}`}
                                    onClick={handleStartPreparing}
                                >
                                    Start Preparing
                                </button>
                                <button 
                                    className={`${styles['btn']} ${styles['btn-secondary']}`}
                                    onClick={handleViewCourses}
                                >
                                    View Courses
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className={styles['banner-overlay']}></div>
                </section>

                <section className={styles['features']}>
                    <div className={styles['container']}>
                        <div className={styles['section-header']}>
                            <h2>Everything You Need to Pass TOPCIT</h2>
                            <p>Comprehensive study resources and practice materials designed by TOPCIT experts</p>
                        </div>
                        
                        <div className={styles['features-grid']}>
                            <div 
                                className={styles['feature-card']}
                                onClick={() => handleFeatureClick('Study Materials', '/courses')}
                            >
                                <div className={styles['feature-icon']}>
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                                    </svg>
                                </div>
                                <h3>Study Materials</h3>
                                <p>Comprehensive study guides covering all TOPCIT domains including Programming, Database, Networking, and System Analysis & Design.</p>
                                <ul>
                                    <li>Topic-wise study notes</li>
                                    <li>Concept explanations</li>
                                    <li>Reference materials</li>
                                </ul>
                                <Link to="/courses" className={styles['feature-link']}>
                                    Explore Materials →
                                </Link>
                            </div>
                            
                            <div 
                                className={styles['feature-card']}
                                onClick={() => handleFeatureClick('Practice Tests', '/courses')}
                            >
                                <div className={styles['feature-icon']}>
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                        <polyline points="14,2 14,8 20,8"></polyline>
                                        <line x1="16" y1="13" x2="8" y2="13"></line>
                                        <line x1="16" y1="17" x2="8" y2="17"></line>
                                        <polyline points="10,9 9,9 8,9"></polyline>
                                    </svg>
                                </div>
                                <h3>Practice Tests</h3>
                                <p>Realistic mock tests that simulate the actual TOPCIT exam environment with detailed performance analytics and feedback.</p>
                                <ul>
                                    <li>Full-length mock tests</li>
                                    <li>Domain-wise practice</li>
                                    <li>Performance analytics</li>
                                </ul>
                                <Link to="/courses" className={styles['feature-link']}>
                                    Start Testing →
                                </Link>
                            </div>
                            
                            <div 
                                className={styles['feature-card']}
                                onClick={() => handleFeatureClick('Performance Tracking', '/dashboard')}
                            >
                                <div className={styles['feature-icon']}>
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="22,12 18,12 15,21 9,3 6,12 2,12"></polyline>
                                    </svg>
                                </div>
                                <h3>Performance Tracking</h3>
                                <p>Advanced analytics to track your preparation progress, identify weak areas, and optimize your study strategy for better results.</p>
                                <ul>
                                    <li>Progress dashboards</li>
                                    <li>Weakness analysis</li>
                                    <li>Study recommendations</li>
                                </ul>
                                <Link to="/dashboard" className={styles['feature-link']}>
                                    View Analytics →
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default Home;
