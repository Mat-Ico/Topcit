import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import styles from '../assets/styles/CoursePreview.module.css';

const CoursePreview = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const user = JSON.parse(localStorage.getItem('user') || 'null');
            if (user) {
                setUserData(user);
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
        }
    };

    const courseData = {
        'it-fundamentals': {
            title: 'IT Fundamentals',
            level: 'Beginner',
            category: 'Fundamentals',
            description: 'Essential concepts of information technology, computer systems, and digital literacy. This comprehensive course covers the foundational knowledge needed for TOPCIT certification.',
            duration: '8 weeks',
            lessons: '24 lessons',
            questions: '120 practice questions'
        },
        'programming-logic': {
            title: 'Programming Logic & Design',
            level: 'Intermediate',
            category: 'Programming',
            description: 'Learn fundamental programming concepts, algorithms, and problem-solving techniques essential for software development.',
            duration: '10 weeks',
            lessons: '30 lessons',
            questions: '150 practice questions'
        },
        'database-management': {
            title: 'Database Management Systems',
            level: 'Intermediate',
            category: 'Systems',
            description: 'Master database design, SQL queries, and data management principles for modern applications.',
            duration: '12 weeks',
            lessons: '36 lessons',
            questions: '180 practice questions'
        },
        'network-security': {
            title: 'Network Security',
            level: 'Advanced',
            category: 'Systems',
            description: 'Comprehensive cybersecurity principles, threat analysis, and protection strategies for network infrastructure.',
            duration: '14 weeks',
            lessons: '42 lessons',
            questions: '200 practice questions'
        },
        'software-engineering': {
            title: 'Software Engineering',
            level: 'Advanced',
            category: 'Advanced',
            description: 'Advanced software development methodologies, project management, and quality assurance practices.',
            duration: '16 weeks',
            lessons: '48 lessons',
            questions: '250 practice questions'
        },
        'web-development': {
            title: 'Web Development',
            level: 'Intermediate',
            category: 'Programming',
            description: 'Full-stack web development including HTML, CSS, JavaScript, and server-side programming.',
            duration: '20 weeks',
            lessons: '60 lessons',
            questions: '180 practice questions'
        }
    };

    const course = courseData[courseId] || courseData['it-fundamentals'];

    useEffect(() => {
        document.title = 'Course Preview - TOPCIT Review Platform';
    }, []);

    const handleTabChange = (tab) => {
        setActiveTab(tab);
    };

    const handleStartCourse = () => {
        navigate(`/lesson/${courseId}`);
    };

    const handleBackToCourses = () => {
        navigate('/courses');
    };

    return (
        <div>
            <Navbar isLoggedIn={true} userData={userData} />
            
            <main className={styles['preview-main']}>
                <div className={styles['container']}>
                    <div className={styles['breadcrumb']}>
                        <Link to="/courses">Courses</Link>
                        <span className={styles['separator']}>›</span>
                        <span className={styles['current']}>Course Preview</span>
                    </div>

                    <div className={styles['course-header-section']}>
                        <div className={styles['course-hero']}>
                            <div className={styles['course-info']}>
                                <div className={styles['course-badges']}>
                                    <span className={`${styles['level-badge']} ${styles[course.level.toLowerCase()]}`}>
                                        {course.level}
                                    </span>
                                    <span className={styles['category-badge']}>{course.category}</span>
                                </div>
                                <h1 className={styles['course-title']}>{course.title}</h1>
                                <p className={styles['course-description']}>{course.description}</p>
                                
                                <div className={styles['course-stats']}>
                                    <div className={styles['stat-item']}>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                                            <polyline points="12,6 12,12 16,14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                        <span>{course.duration}</span>
                                    </div>
                                    <div className={styles['stat-item']}>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                        <span>{course.lessons}</span>
                                    </div>
                                    <div className={styles['stat-item']}>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <rect x="8" y="2" width="8" height="4" rx="1" ry="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                        <span>{course.questions}</span>
                                    </div>
                                </div>

                                <div className={styles['course-actions']}>
                                    <button className={styles['btn-primary']} onClick={handleStartCourse}>
                                        Start Course
                                    </button>
                                    <button className={styles['btn-secondary']} onClick={handleBackToCourses}>
                                        Back to Courses
                                    </button>
                                </div>
                            </div>
                            
                            <div className={styles['course-preview-video']}>
                                <div className={styles['video-placeholder']}>
                                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <polygon points="5,3 19,12 5,21" fill="currentColor"/>
                                    </svg>
                                    <p>Course Preview Video</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={styles['course-content-section']}>
                        <div className={styles['content-tabs']}>
                            <button 
                                className={`${styles['tab-btn']} ${activeTab === 'overview' ? styles['active'] : ''}`}
                                onClick={() => handleTabChange('overview')}
                            >
                                Overview
                            </button>
                            <button 
                                className={`${styles['tab-btn']} ${activeTab === 'curriculum' ? styles['active'] : ''}`}
                                onClick={() => handleTabChange('curriculum')}
                            >
                                Curriculum
                            </button>
                            <button 
                                className={`${styles['tab-btn']} ${activeTab === 'requirements' ? styles['active'] : ''}`}
                                onClick={() => handleTabChange('requirements')}
                            >
                                Requirements
                            </button>
                        </div>

                        <div className={styles['tab-content']}>
                            {activeTab === 'overview' && (
                                <div className={`${styles['tab-panel']} ${styles['active']}`}>
                                    <h3>What You'll Learn</h3>
                                    <div className={styles['learning-objectives']}>
                                        <div className={styles['objective-item']}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <polyline points="20,6 9,17 4,12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                            <span>Understanding computer hardware and software fundamentals</span>
                                        </div>
                                        <div className={styles['objective-item']}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <polyline points="20,6 9,17 4,12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                            <span>Network basics and internet technologies</span>
                                        </div>
                                        <div className={styles['objective-item']}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <polyline points="20,6 9,17 4,12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                            <span>Operating system concepts and file management</span>
                                        </div>
                                        <div className={styles['objective-item']}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <polyline points="20,6 9,17 4,12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                            <span>Digital literacy and information security basics</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'curriculum' && (
                                <div className={`${styles['tab-panel']} ${styles['active']}`}>
                                    <h3>Course Curriculum</h3>
                                    <div className={styles['curriculum-sections']}>
                                        <div className={styles['section-item']}>
                                            <div className={styles['section-header']}>
                                                <h4>Week 1-2: Computer Hardware Fundamentals</h4>
                                                <span className={styles['lesson-count']}>6 lessons</span>
                                            </div>
                                            <div className={styles['section-lessons']}>
                                                <div className={styles['lesson-item']}>
                                                    <span className={styles['lesson-icon']}>📖</span>
                                                    <span>Introduction to Computer Systems</span>
                                                    <span className={styles['lesson-duration']}>15 min</span>
                                                </div>
                                                <div className={styles['lesson-item']}>
                                                    <span className={styles['lesson-icon']}>📖</span>
                                                    <span>CPU, Memory, and Storage</span>
                                                    <span className={styles['lesson-duration']}>20 min</span>
                                                </div>
                                                <div className={styles['lesson-item']}>
                                                    <span className={styles['lesson-icon']}>🎯</span>
                                                    <span>Hardware Components Quiz</span>
                                                    <span className={styles['lesson-duration']}>10 min</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className={styles['section-item']}>
                                            <div className={styles['section-header']}>
                                                <h4>Week 3-4: Software and Operating Systems</h4>
                                                <span className={styles['lesson-count']}>6 lessons</span>
                                            </div>
                                            <div className={styles['section-lessons']}>
                                                <div className={styles['lesson-item']}>
                                                    <span className={styles['lesson-icon']}>📖</span>
                                                    <span>Types of Software</span>
                                                    <span className={styles['lesson-duration']}>18 min</span>
                                                </div>
                                                <div className={styles['lesson-item']}>
                                                    <span className={styles['lesson-icon']}>📖</span>
                                                    <span>Operating System Basics</span>
                                                    <span className={styles['lesson-duration']}>25 min</span>
                                                </div>
                                                <div className={styles['lesson-item']}>
                                                    <span className={styles['lesson-icon']}>🎯</span>
                                                    <span>OS Concepts Practice</span>
                                                    <span className={styles['lesson-duration']}>15 min</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className={styles['section-item']}>
                                            <div className={styles['section-header']}>
                                                <h4>Week 5-6: Networking and Internet</h4>
                                                <span className={styles['lesson-count']}>6 lessons</span>
                                            </div>
                                        </div>

                                        <div className={styles['section-item']}>
                                            <div className={styles['section-header']}>
                                                <h4>Week 7-8: Security and Best Practices</h4>
                                                <span className={styles['lesson-count']}>6 lessons</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'requirements' && (
                                <div className={`${styles['tab-panel']} ${styles['active']}`}>
                                    <h3>Course Requirements</h3>
                                    <div className={styles['requirements-content']}>
                                        <div className={styles['requirement-section']}>
                                            <h4>Prerequisites</h4>
                                            <ul>
                                                <li>Basic computer literacy</li>
                                                <li>No prior programming experience required</li>
                                                <li>Access to a computer with internet connection</li>
                                            </ul>
                                        </div>
                                        
                                        <div className={styles['requirement-section']}>
                                            <h4>Recommended</h4>
                                            <ul>
                                                <li>High school level mathematics</li>
                                                <li>English reading comprehension</li>
                                                <li>Commitment of 3-4 hours per week</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
            <Chatbot />
        </div>
    );
};

export default CoursePreview;
