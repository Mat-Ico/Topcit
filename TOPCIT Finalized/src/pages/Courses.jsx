import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import styles from '../assets/styles/Courses.module.css';
import API_BASE_URL from '../config/api';

const Courses = () => {
    const navigate = useNavigate();
    const [activeFilter, setActiveFilter] = useState('all');
    const [activeTab, setActiveTab] = useState('available');
    const [userData, setUserData] = useState(null);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        document.title = 'Courses - TOPCIT Review Platform';
        fetchUserData();
    }, []);

    useEffect(() => {
        if (userData) {
            fetchCourses();
        }
    }, [activeFilter, activeTab, userData]);

    const fetchUserData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            const user = JSON.parse(localStorage.getItem('user') || 'null');
            if (user) {
                setUserData(user);
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
        }
    };

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            
            const url = `${API_BASE_URL}/user/${userData.id}/courses`;
            
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const data = await response.json();

            if (data.success) {
                let filteredCourses = data.courses;
                
                if (activeTab === 'available') {
                    filteredCourses = filteredCourses.filter(course => !course.completed);
                } else if (activeTab === 'completed') {
                    filteredCourses = filteredCourses.filter(course => course.completed);
                }
                
                if (activeFilter !== 'all') {
                    filteredCourses = filteredCourses.filter(course => course.category === activeFilter);
                }
                
                setCourses(filteredCourses);
            }
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const getIconSvg = (iconType) => {
        const icons = {
            computer: (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                    <line x1="8" y1="21" x2="16" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    <line x1="12" y1="17" x2="12" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
            ),
            code: (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7 8L3 12L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M17 8L21 12L17 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 4L10 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
            ),
            database: (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <ellipse cx="12" cy="5" rx="9" ry="3" stroke="currentColor" strokeWidth="2"/>
                    <path d="M21 12C21 13.66 16.97 15 12 15S3 13.66 3 12" stroke="currentColor" strokeWidth="2"/>
                    <path d="M3 5V19C3 20.66 7.03 22 12 22S21 20.66 21 19V5" stroke="currentColor" strokeWidth="2"/>
                </svg>
            ),
            shield: (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 22S8 18 8 12V7L12 5L16 7V12C16 18 12 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
            ),
            engineering: (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 19C-2 19 -2 5 9 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M15 5C26 5 26 19 15 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="12" y1="1" x2="12" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
            ),
            globe: (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                    <line x1="2" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="2"/>
                    <path d="M12 2C13.5 4.5 14 7.5 14 12S13.5 19.5 12 22C10.5 19.5 10 16.5 10 12S10.5 4.5 12 2Z" stroke="currentColor" strokeWidth="2"/>
                </svg>
            ),
            default: (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                </svg>
            )
        };
        return icons[iconType] || icons.default;
    };

    const learningPaths = [
        {
            id: 'foundation',
            title: 'TOPCIT Foundation Path',
            description: 'Start your TOPCIT journey with essential IT fundamentals',
            courses: ['IT Fundamentals', 'Programming Logic', 'Database Management']
        },
        {
            id: 'developer',
            title: 'Advanced Developer Path',
            description: 'Master advanced programming and software engineering',
            courses: ['Programming Logic', 'Web Development', 'Software Engineering']
        },
        {
            id: 'systems',
            title: 'Systems & Security Path',
            description: 'Specialize in system administration and cybersecurity',
            courses: ['IT Fundamentals', 'Database Management', 'Network Security']
        }
    ];

    const handleFilterCourses = (category) => {
        setActiveFilter(category);
    };

    const handleStartCourse = (courseId) => {
        navigate(`/lesson/${courseId}`);
    };

    const handlePreviewCourse = (courseId) => {
        navigate(`/course/${courseId}`);
    };

    const handleViewPath = (pathId) => {
        navigate(`/learning-path/${pathId}`);
    };

    return (
        <div className={styles['courses-page']}>
            <Navbar isLoggedIn={true} userData={userData} />
            
            <main className={styles['courses-main']}>
                <div className={styles['container']}>
                    <section className={styles['page-header']}>
                        <h1>TOPCIT Courses</h1>
                        <p>Comprehensive learning paths designed to prepare you for TOPCIT certification</p>
                    </section>

                    <section className={styles['course-tabs']}>
                        <div className={styles['tab-buttons']}>
                            <button 
                                className={`${styles['tab-btn']} ${activeTab === 'available' ? styles['active'] : ''}`}
                                onClick={() => setActiveTab('available')}
                            >
                                Available Courses
                            </button>
                            <button 
                                className={`${styles['tab-btn']} ${activeTab === 'completed' ? styles['active'] : ''}`}
                                onClick={() => setActiveTab('completed')}
                            >
                                Completed
                            </button>
                        </div>
                    </section>

                    <section className={styles['course-categories']}>
                        <div className={styles['category-filters']}>
                            <button 
                                className={`${styles['filter-btn']} ${activeFilter === 'all' ? styles['active'] : ''}`}
                                onClick={() => handleFilterCourses('all')}
                            >
                                All Courses
                            </button>
                            <button 
                                className={`${styles['filter-btn']} ${activeFilter === 'fundamentals' ? styles['active'] : ''}`}
                                onClick={() => handleFilterCourses('fundamentals')}
                            >
                                Fundamentals
                            </button>
                            <button 
                                className={`${styles['filter-btn']} ${activeFilter === 'programming' ? styles['active'] : ''}`}
                                onClick={() => handleFilterCourses('programming')}
                            >
                                Programming
                            </button>
                            <button 
                                className={`${styles['filter-btn']} ${activeFilter === 'systems' ? styles['active'] : ''}`}
                                onClick={() => handleFilterCourses('systems')}
                            >
                                Systems
                            </button>
                            <button 
                                className={`${styles['filter-btn']} ${activeFilter === 'advanced' ? styles['active'] : ''}`}
                                onClick={() => handleFilterCourses('advanced')}
                            >
                                Advanced
                            </button>
                        </div>
                    </section>

                    <section className={styles['courses-section']}>
                        <div className={styles['courses-grid']}>
                            {loading ? (
                                <div style={{ textAlign: 'center', padding: '40px', gridColumn: '1 / -1' }}>
                                    Loading courses...
                                </div>
                            ) : courses.length > 0 ? (
                                courses.map(course => (
                                    <div key={course.id} className={styles['course-item-card']} data-category={course.category}>
                                        <div className={styles['course-item-header']}>
                                            <div className={styles['course-item-icon']}>
                                                {getIconSvg(course.iconType)}
                                            </div>
                                            <div className={styles['course-item-level']}>{course.level}</div>
                                        </div>
                                        <div className={styles['course-item-body']}>
                                            <h3 className={styles['course-item-title']}>{course.title}</h3>
                                            <p className={styles['course-item-description']}>{course.description}</p>
                                            <div className={styles['course-item-stats']}>
                                                <span className={styles['stat-duration']}>{course.duration}</span>
                                                <span className={styles['stat-lessons']}>{course.lessons}</span>
                                            </div>
                                        </div>
                                        <div className={styles['course-item-actions']}>
                                            {course.completed ? (
                                                <>
                                                    <div className={styles['course-completed-badge']}>
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                            <circle cx="12" cy="12" r="10" fill="#10b981"/>
                                                            <path d="M8 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                        </svg>
                                                        Completed
                                                    </div>
                                                    <button className={styles['course-btn-review']} onClick={() => handleStartCourse(course.id)}>
                                                        Review Course
                                                    </button>
                                                </>
                                            ) : course.progress > 0 ? (
                                                <>
                                                    <div className={styles['course-progress-indicator']}>
                                                        <div className={styles['progress-bar-mini']}>
                                                            <div className={styles['progress-fill-mini']} style={{ width: `${course.progress}%` }}></div>
                                                        </div>
                                                        <span>{course.progress}% Complete</span>
                                                    </div>
                                                    <button className={styles['course-btn-continue']} onClick={() => handleStartCourse(course.id)}>
                                                        Continue
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button className={styles['course-btn-start']} onClick={() => handleStartCourse(course.id)}>
                                                        Start Course
                                                    </button>
                                                    <button className={styles['course-btn-preview']} onClick={() => handlePreviewCourse(course.id)}>
                                                        Preview
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', padding: '40px', gridColumn: '1 / -1' }}>
                                    No courses found for this category.
                                </div>
                            )}
                        </div>
                    </section>

                    <section className={styles['learning-paths']}>
                        <h2>Recommended Learning Paths</h2>
                        <div className={styles['learning-paths-grid']}>
                            {learningPaths.map((path, index) => (
                                <div key={index} className={styles['learning-path-card']}>
                                    <h3 className={styles['learning-path-title']}>{path.title}</h3>
                                    <p className={styles['learning-path-description']}>{path.description}</p>
                                    <div className={styles['learning-path-courses']}>
                                        {path.courses.map((courseName, idx) => (
                                            <span key={idx} className={styles['learning-path-course-tag']}>{courseName}</span>
                                        ))}
                                    </div>
                                    <button className={styles['learning-path-btn']} onClick={() => handleViewPath(path.id)}>View Path</button>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </main>

            <Footer />
            <Chatbot />
        </div>
    );
};

export default Courses;
