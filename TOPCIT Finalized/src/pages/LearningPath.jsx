import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import styles from '../assets/styles/LearningPath.module.css';

const LearningPath = () => {
    const { pathId } = useParams();
    const navigate = useNavigate();
    const [pathData, setPathData] = useState(null);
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

    const learningPaths = {
        foundation: {
            title: 'TOPCIT Foundation Path',
            description: 'Build essential IT fundamentals and prepare for TOPCIT certification with comprehensive coverage of basic concepts.',
            stats: {
                courses: '3',
                duration: '16 weeks',
                difficulty: 'Beginner',
                certification: 'TOPCIT Level 1'
            },
            overview: 'The TOPCIT Foundation Path is designed for beginners who want to establish a solid foundation in information technology. This comprehensive program covers essential IT concepts, basic programming principles, and database fundamentals. Perfect for those starting their IT career or preparing for TOPCIT Level 1 certification.',
            timeline: [
                {
                    number: 1,
                    title: 'IT Fundamentals',
                    description: 'Master computer systems, hardware, software, and basic networking concepts essential for TOPCIT success.',
                    duration: '6 weeks',
                    lessons: '24 lessons',
                    difficulty: 'Beginner'
                },
                {
                    number: 2,
                    title: 'Programming Logic & Design',
                    description: 'Learn fundamental programming concepts, algorithms, flowcharts, and problem-solving techniques.',
                    duration: '5 weeks',
                    lessons: '30 lessons',
                    difficulty: 'Beginner'
                },
                {
                    number: 3,
                    title: 'Database Management',
                    description: 'Understand database concepts, SQL fundamentals, and data management principles for TOPCIT.',
                    duration: '5 weeks',
                    lessons: '20 lessons',
                    difficulty: 'Intermediate'
                }
            ],
            skills: [
                {
                    category: 'Technical Foundation',
                    skills: [
                        'Computer hardware and software concepts',
                        'Operating systems fundamentals',
                        'Basic networking principles',
                        'File systems and data storage',
                        'System troubleshooting basics'
                    ]
                },
                {
                    category: 'Programming Concepts',
                    skills: [
                        'Algorithm design and analysis',
                        'Programming logic and flowcharts',
                        'Problem-solving methodologies',
                        'Basic data structures',
                        'Code documentation practices'
                    ]
                },
                {
                    category: 'Data Management',
                    skills: [
                        'Database design principles',
                        'SQL query fundamentals',
                        'Data modeling concepts',
                        'Basic data analysis',
                        'Information security basics'
                    ]
                }
            ],
            careers: [
                {
                    title: 'IT Support Specialist',
                    description: 'Provide technical support and troubleshooting for computer systems and software.',
                    salary: '$35,000 - $55,000',
                    requirements: 'TOPCIT Foundation + 1 year experience'
                },
                {
                    title: 'Junior Database Administrator',
                    description: 'Assist in database maintenance, backup, and basic administration tasks.',
                    salary: '$40,000 - $60,000',
                    requirements: 'TOPCIT Foundation + Database certification'
                },
                {
                    title: 'Systems Analyst Trainee',
                    description: 'Entry-level position analyzing business requirements and system specifications.',
                    salary: '$42,000 - $65,000',
                    requirements: 'TOPCIT Foundation + Analytical skills'
                }
            ],
            prerequisites: {
                required: [
                    'High school diploma or equivalent',
                    'Basic computer literacy',
                    'English reading comprehension',
                    'Basic mathematical skills'
                ],
                recommended: [
                    'Familiarity with Microsoft Office',
                    'Basic internet navigation skills',
                    'Logical thinking and problem-solving aptitude',
                    'Commitment of 8-10 hours per week for studies'
                ]
            }
        },
        developer: {
            title: 'Advanced Developer Path',
            description: 'Master advanced programming, web development, and software engineering practices for senior TOPCIT certification.',
            stats: {
                courses: '3',
                duration: '24 weeks',
                difficulty: 'Advanced',
                certification: 'TOPCIT Level 2-3'
            },
            overview: 'The Advanced Developer Path is designed for experienced programmers and IT professionals seeking to advance their careers. This program covers advanced programming concepts, full-stack web development, and comprehensive software engineering practices. Ideal for achieving TOPCIT Level 2-3 certification and pursuing senior development roles.',
            timeline: [
                {
                    number: 1,
                    title: 'Programming Logic & Design',
                    description: 'Advanced programming concepts, design patterns, and complex algorithm implementation.',
                    duration: '6 weeks',
                    lessons: '30 lessons',
                    difficulty: 'Intermediate'
                },
                {
                    number: 2,
                    title: 'Web Development',
                    description: 'Full-stack web development covering frontend, backend, and modern development frameworks.',
                    duration: '10 weeks',
                    lessons: '60 lessons',
                    difficulty: 'Advanced'
                },
                {
                    number: 3,
                    title: 'Software Engineering',
                    description: 'Professional software development methodologies, project management, and quality assurance.',
                    duration: '8 weeks',
                    lessons: '48 lessons',
                    difficulty: 'Advanced'
                }
            ],
            skills: [
                {
                    category: 'Advanced Programming',
                    skills: [
                        'Object-oriented programming mastery',
                        'Design patterns and architectures',
                        'Algorithm optimization techniques',
                        'Advanced data structures',
                        'Code review and refactoring'
                    ]
                },
                {
                    category: 'Web Technologies',
                    skills: [
                        'HTML5, CSS3, and JavaScript ES6+',
                        'Frontend frameworks (React, Vue, Angular)',
                        'Backend development (Node.js, APIs)',
                        'Database integration and optimization',
                        'Responsive design and accessibility'
                    ]
                },
                {
                    category: 'Software Engineering',
                    skills: [
                        'Agile and Scrum methodologies',
                        'Version control and Git workflows',
                        'Testing strategies and automation',
                        'CI/CD pipeline development',
                        'Performance monitoring and optimization'
                    ]
                }
            ],
            careers: [
                {
                    title: 'Senior Software Developer',
                    description: 'Lead development projects and mentor junior developers in complex software solutions.',
                    salary: '$75,000 - $120,000',
                    requirements: 'TOPCIT Advanced + 3-5 years experience'
                },
                {
                    title: 'Full-Stack Engineer',
                    description: 'Develop complete web applications from frontend user interfaces to backend systems.',
                    salary: '$80,000 - $130,000',
                    requirements: 'TOPCIT Advanced + Portfolio projects'
                },
                {
                    title: 'Technical Lead',
                    description: 'Guide technical decisions and coordinate development teams for large-scale projects.',
                    salary: '$90,000 - $150,000',
                    requirements: 'TOPCIT Advanced + Leadership experience'
                }
            ],
            prerequisites: {
                required: [
                    'Bachelor degree in Computer Science or related field',
                    'Solid programming experience (2+ years)',
                    'Understanding of software development lifecycle',
                    'Experience with at least one programming language'
                ],
                recommended: [
                    'Previous web development experience',
                    'Familiarity with version control systems',
                    'Basic understanding of databases',
                    'Commitment of 12-15 hours per week for studies'
                ]
            }
        },
        systems: {
            title: 'Systems & Security Path',
            description: 'Specialize in system administration, network management, and cybersecurity for enterprise-level TOPCIT certification.',
            stats: {
                courses: '3',
                duration: '20 weeks',
                difficulty: 'Intermediate',
                certification: 'TOPCIT Level 2'
            },
            overview: 'The Systems & Security Path focuses on enterprise-level system administration and cybersecurity practices. This program prepares students for roles in IT infrastructure, network management, and information security. Designed for TOPCIT Level 2 certification and specialized security roles.',
            timeline: [
                {
                    number: 1,
                    title: 'IT Fundamentals',
                    description: 'Comprehensive coverage of computer systems, networking, and enterprise IT infrastructure.',
                    duration: '6 weeks',
                    lessons: '24 lessons',
                    difficulty: 'Intermediate'
                },
                {
                    number: 2,
                    title: 'Database Management',
                    description: 'Advanced database administration, security, backup, and enterprise database systems.',
                    duration: '6 weeks',
                    lessons: '20 lessons',
                    difficulty: 'Intermediate'
                },
                {
                    number: 3,
                    title: 'Network Security',
                    description: 'Cybersecurity principles, network protection, threat analysis, and security implementation.',
                    duration: '8 weeks',
                    lessons: '32 lessons',
                    difficulty: 'Advanced'
                }
            ],
            skills: [
                {
                    category: 'System Administration',
                    skills: [
                        'Windows and Linux server administration',
                        'Network configuration and management',
                        'System monitoring and performance tuning',
                        'Backup and disaster recovery planning',
                        'User account and permission management'
                    ]
                },
                {
                    category: 'Database Systems',
                    skills: [
                        'Enterprise database administration',
                        'Database security and compliance',
                        'Performance optimization and indexing',
                        'Backup and recovery procedures',
                        'Database clustering and replication'
                    ]
                },
                {
                    category: 'Cybersecurity',
                    skills: [
                        'Network security protocols and firewalls',
                        'Threat detection and incident response',
                        'Security audit and vulnerability assessment',
                        'Encryption and data protection',
                        'Compliance and regulatory frameworks'
                    ]
                }
            ],
            careers: [
                {
                    title: 'Systems Administrator',
                    description: 'Manage and maintain enterprise IT infrastructure and server environments.',
                    salary: '$55,000 - $85,000',
                    requirements: 'TOPCIT Systems + Server experience'
                },
                {
                    title: 'Database Administrator',
                    description: 'Oversee database systems, security, and performance in enterprise environments.',
                    salary: '$65,000 - $95,000',
                    requirements: 'TOPCIT Systems + Database certification'
                },
                {
                    title: 'Cybersecurity Analyst',
                    description: 'Monitor, analyze, and respond to security threats and vulnerabilities.',
                    salary: '$70,000 - $110,000',
                    requirements: 'TOPCIT Systems + Security+ certification'
                }
            ],
            prerequisites: {
                required: [
                    'Associate degree or equivalent experience',
                    'Basic networking knowledge',
                    'Understanding of operating systems',
                    'Problem-solving and analytical skills'
                ],
                recommended: [
                    'Experience with Windows/Linux systems',
                    'Basic command line proficiency',
                    'Understanding of TCP/IP networking',
                    'Commitment of 10-12 hours per week for studies'
                ]
            }
        }
    };

    useEffect(() => {
        document.title = 'Learning Path - TOPCIT Review Platform';
    }, []);

    useEffect(() => {
        const data = learningPaths[pathId];
        if (!data) {
            navigate('/courses');
            return;
        }
        setPathData(data);
    }, [pathId, navigate]);

    const handleStartPath = () => {
        const courseMap = {
            foundation: '/course/it-fundamentals',
            developer: '/course/programming-logic',
            systems: '/course/it-fundamentals'
        };
        navigate(courseMap[pathId] || '/courses');
    };

    const handleBackToCourses = () => {
        navigate('/courses');
    };

    if (!pathData) {
        return null;
    }

    return (
        <div>
            <Navbar isLoggedIn={true} userData={userData} />
            
            <main className={styles['learning-path-main']}>
                <div className={styles['learning-path-container']}>
                    <header className={styles['learning-path-header']}>
                        <button className={styles['learning-path-back-btn']} onClick={handleBackToCourses}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <polyline points="15,18 9,12 15,6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            Back to Courses
                        </button>
                        <div className={styles['learning-path-title']}>
                            <h1>{pathData.title}</h1>
                            <p>{pathData.description}</p>
                        </div>
                    </header>

                    <section className={styles['learning-path-overview']}>
                        <div className={styles['learning-path-stats']}>
                            <div className={styles['learning-path-stat-item']}>
                                <span className={styles['learning-path-stat-number']}>{pathData.stats.courses}</span>
                                <span className={styles['learning-path-stat-label']}>Courses</span>
                            </div>
                            <div className={styles['learning-path-stat-item']}>
                                <span className={styles['learning-path-stat-number']}>{pathData.stats.duration}</span>
                                <span className={styles['learning-path-stat-label']}>Duration</span>
                            </div>
                            <div className={styles['learning-path-stat-item']}>
                                <span className={styles['learning-path-stat-number']}>{pathData.stats.difficulty}</span>
                                <span className={styles['learning-path-stat-label']}>Difficulty</span>
                            </div>
                            <div className={styles['learning-path-stat-item']}>
                                <span className={styles['learning-path-stat-number']}>{pathData.stats.certification}</span>
                                <span className={styles['learning-path-stat-label']}>Certification</span>
                            </div>
                        </div>
                        <div className={styles['learning-path-overview-description']}>
                            <p>{pathData.overview}</p>
                        </div>
                    </section>

                    <section className={styles['learning-path-timeline-section']}>
                        <h2>Course Progression</h2>
                        <div className={styles['learning-path-timeline-container']}>
                            <div className={styles['learning-path-timeline-line']}></div>
                            {pathData.timeline.map((course, index) => (
                                <div key={index} className={`${styles['learning-path-timeline-item']} ${index % 2 === 0 ? styles['odd'] : styles['even']}`}>
                                    <div className={styles['learning-path-timeline-node']}>{course.number}</div>
                                    <div className={styles['learning-path-timeline-content']}>
                                        <h3 className={styles['learning-path-course-title']}>{course.title}</h3>
                                        <p className={styles['learning-path-course-description']}>{course.description}</p>
                                        <div className={styles['learning-path-course-meta']}>
                                            <div className={styles['learning-path-meta-item']}>
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                                                    <polyline points="12,6 12,12 16,14" stroke="currentColor" strokeWidth="2"/>
                                                </svg>
                                                {course.duration}
                                            </div>
                                            <div className={styles['learning-path-meta-item']}>
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" stroke="currentColor" strokeWidth="2"/>
                                                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" stroke="currentColor" strokeWidth="2"/>
                                                </svg>
                                                {course.lessons}
                                            </div>
                                            <div className={styles['learning-path-meta-item']}>
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" stroke="currentColor" strokeWidth="2"/>
                                                </svg>
                                                {course.difficulty}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className={styles['learning-path-skills-section']}>
                        <h2>Skills & Competencies</h2>
                        <div className={styles['learning-path-skills-grid']}>
                            {pathData.skills.map((category, index) => (
                                <div key={index} className={styles['learning-path-skill-category']}>
                                    <h3>
                                        <div className={styles['learning-path-skill-icon']}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <polyline points="20,6 9,17 4,12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                        </div>
                                        {category.category}
                                    </h3>
                                    <ul className={styles['learning-path-skill-list']}>
                                        {category.skills.map((skill, skillIndex) => (
                                            <li key={skillIndex}>{skill}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className={styles['learning-path-career-section']}>
                        <h2>Career Opportunities</h2>
                        <div className={styles['learning-path-career-grid']}>
                            {pathData.careers.map((career, index) => (
                                <div key={index} className={styles['learning-path-career-card']}>
                                    <div className={styles['learning-path-career-icon']}>
                                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                                            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" stroke="currentColor" strokeWidth="2"/>
                                        </svg>
                                    </div>
                                    <h3 className={styles['learning-path-career-title']}>{career.title}</h3>
                                    <p className={styles['learning-path-career-description']}>{career.description}</p>
                                    <div className={styles['learning-path-salary-range']}>{career.salary}</div>
                                    <div className={styles['learning-path-career-requirements']}>
                                        <strong>Requirements:</strong> {career.requirements}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className={styles['learning-path-prerequisites-section']}>
                        <h2>Prerequisites & Recommendations</h2>
                        <div className={styles['learning-path-prerequisites-content']}>
                            <div className={styles['learning-path-prerequisites-grid']}>
                                <div className={styles['learning-path-prerequisite-category']}>
                                    <h3>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                                        </svg>
                                        Required Prerequisites
                                    </h3>
                                    <ul>
                                        {pathData.prerequisites.required.map((item, index) => (
                                            <li key={index}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className={styles['learning-path-prerequisite-category']}>
                                    <h3>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="currentColor" strokeWidth="2"/>
                                        </svg>
                                        Recommended Background
                                    </h3>
                                    <ul>
                                        {pathData.prerequisites.recommended.map((item, index) => (
                                            <li key={index}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className={styles['learning-path-action-section']}>
                        <div className={styles['learning-path-action-card']}>
                            <h3>Ready to Start Your Journey?</h3>
                            <p>Begin your TOPCIT preparation with our structured learning approach and comprehensive study materials.</p>
                            <div className={styles['learning-path-action-buttons']}>
                                <button className={styles['learning-path-btn-primary']} onClick={handleStartPath}>
                                    Start Learning Path
                                </button>
                                <button className={styles['learning-path-btn-secondary']} onClick={handleBackToCourses}>
                                    Explore All Courses
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            </main>

            <Footer />
            <Chatbot />
        </div>
    );
};

export default LearningPath;
