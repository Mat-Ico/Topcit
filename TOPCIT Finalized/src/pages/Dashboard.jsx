import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import styles from '../assets/styles/Dashboard.module.css';
import API_BASE_URL from '../config/api';

const Dashboard = () => {
    const navigate = useNavigate();
    const [elapsedTime, setElapsedTime] = useState(0);
    const [monthOffset, setMonthOffset] = useState(0); 
    const [userData, setUserData] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState(null); 

    useEffect(() => {
        document.title = 'Dashboard - TOPCIT Review Platform';
        fetchUserData();
    }, []);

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
                fetchDashboardData(user.id);
            } else {
                localStorage.removeItem('token');
                navigate('/login');
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
            navigate('/login');
        }
    };

    const fetchDashboardData = async (userId) => {
        try {
            const token = localStorage.getItem('token');
            
            const response = await fetch(`${API_BASE_URL}/user/${userId}/dashboard`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (data.success) {
                setDashboardData(data.data);
                setElapsedTime(data.data.user.studyTime || 0);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGetStarted = () => {
        navigate('/courses');
    };

    const handleViewLeaderboards = () => {
        navigate('/leaderboards');
    };

    const progressPercentage = Math.min((elapsedTime / 60) * 100, 100);

    if (loading) {
        return (
            <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '100vh',
                fontSize: '18px',
                color: '#64748b'
            }}>
                Loading dashboard...
            </div>
        );
    }

    const firstName = userData?.firstName || 'User';
    const fullName = `${userData?.firstName || ''} ${userData?.lastName || ''}`.trim() || 'User';
    const userRank = dashboardData?.rank ?? null;
    const userPoints = dashboardData?.user?.points ?? 0;
    const userStreak = dashboardData?.user?.streak ?? 0;
    const coursesCompleted = dashboardData?.user?.coursesCompleted ?? 0;
    const inProgressCourses = dashboardData?.inProgressCourses || [];
    const dailyStudy = dashboardData?.dailyStudy || [];

    const rankDisplay = userRank && userRank > 0 ? `#${userRank}` : 'Unranked';
    const pointsDisplay = `${userPoints.toLocaleString()} pts`;
    const streakDisplay = userStreak > 0 ? `${userStreak} days` : 'No streak yet';
    const completedDisplay = coursesCompleted > 0 ? `${coursesCompleted} courses` : 'No courses yet';

    const baseDate = new Date();
    const displayDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + monthOffset, 1);
    const currentMonthLabel = `${displayDate
        .toLocaleString('en-US', { month: 'short' })
        .toUpperCase()} ${displayDate.getFullYear()}`;

    return (
        <div>
            <Navbar isLoggedIn={true} userData={userData} />
            
            <main className={styles['dashboard-main']}>
                <div className={styles['container']}>
                    <section className={styles['welcome-banner']}>
                        <div className={styles['welcome-text']}>
                            <h1>Hello, {firstName}!</h1>
                            <p>Welcome to your TOPCIT dashboard. Master your IT skills, one step at a time!</p>
                        </div>
                        <img src="/src/assets/images/welcome-banner.png" alt="TOPCIT Learning" className={styles['welcome-illustration']} />
                    </section>

                    <div className={styles['dashboard-grid']}>
                        <section className={styles['progress-section']}>
                            <div className={styles['progress-card']}>
                                <div className={styles['progress-header']}>
                                    <span className={styles['progress-label']}>Learned today</span>
                                </div>
                                <div className={styles['progress-time']}>
                                    <span className={styles['time-value']}>{elapsedTime}</span>
                                    <span className={styles['time-unit']}>min</span>
                                </div>
                                <div className={styles['progress-bar']}>
                                    <div className={styles['progress-fill']} style={{ width: `${progressPercentage}%` }}></div>
                                </div>
                            </div>
                        </section>

                        <section className={styles['streaks-section']}>
                            <div className={styles['streaks-card']}>
                                <div className={styles['streaks-header']}>
                                        <h3>{userStreak > 0 ? `${userStreak} Day Streak` : 'No Active Streak'}</h3>
                                    <div className={styles['month-nav']}>
                                        <button
                                            className={styles['nav-btn'] + ' ' + styles['prev']}
                                            onClick={() => setMonthOffset((prev) => prev - 1)}
                                        >
                                            ‹
                                        </button>
                                        <span className={styles['month-year']}>{currentMonthLabel}</span>
                                        <button
                                            className={styles['nav-btn'] + ' ' + styles['next']}
                                            onClick={() => setMonthOffset((prev) => (prev < 0 ? prev + 1 : prev))}
                                            disabled={monthOffset >= 0}
                                        >
                                            ›
                                        </button>
                                    </div>
                                </div>
                                <div className={styles['calendar-grid']}>
                                    <div className={styles['day-labels']}>
                                        <span>MON</span>
                                        <span>TUE</span>
                                        <span>WED</span>
                                        <span>THU</span>
                                        <span>FRI</span>
                                        <span>SAT</span>
                                        <span>SUN</span>
                                    </div>
                                        <div className={styles['calendar-days']}>
                                            {(() => {
                                                const studyMap = new Map(
                                                    dailyStudy.map(entry => [entry.date, entry.minutes])
                                                );

                                                const today = new Date();
                                                const todayYear = today.getFullYear();
                                                const todayMonth = today.getMonth();
                                                const todayDay = today.getDate();

                                                const baseDate = new Date();
                                                const displayDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + monthOffset, 1);
                                                const displayYear = displayDate.getFullYear();
                                                const displayMonth = displayDate.getMonth();
                                                const daysInMonth = new Date(displayYear, displayMonth + 1, 0).getDate();

                                                return Array.from({ length: daysInMonth }).map((_, i) => {
                                                    const dayNumber = i + 1;
                                                    const cellDate = new Date(displayYear, displayMonth, dayNumber);
                                                    const year = cellDate.getFullYear();
                                                    const month = String(cellDate.getMonth() + 1).padStart(2, '0');
                                                    const day = String(cellDate.getDate()).padStart(2, '0');
                                                    const dateKey = `${year}-${month}-${day}`;

                                                    const minutesForDay = studyMap.get(dateKey) || 0;
                                                    const isToday =
                                                        displayYear === todayYear &&
                                                        displayMonth === todayMonth &&
                                                        dayNumber === todayDay;
                                                    const isActive = minutesForDay > 0;

                                                    const tooltip = minutesForDay > 0
                                                        ? `${minutesForDay} min learned`
                                                        : 'No learning time recorded';

                                                    const dateLabel = cellDate.toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    });

                                                    return (
                                                        <div
                                                            key={dayNumber}
                                                            className={`${styles['day']} ${isActive ? styles['active'] : ''} ${isToday ? styles['today'] : ''}`}
                                                            data-tooltip={tooltip}
                                                            onClick={() => setSelectedDay({ dateLabel, minutes: minutesForDay })}
                                                        >
                                                            {dayNumber}
                                                        </div>
                                                    );
                                                });
                                            })()}
                                        </div>
                                </div>
                            </div>
                        </section>

                        <section className={styles['learning-section']}>
                            <div className={styles['learning-cards-row']}>
                                <Link to="/courses" style={{ textDecoration: 'none' }}>
                                    <div className={styles['learning-card'] + ' ' + styles['main-card']}>
                                        <div className={styles['learning-content']}>
                                            <h2>What do you want to learn today?</h2>
                                            <button className={styles['get-started-btn']}>Get Started</button>
                                        </div>
                                        <div className={styles['learning-illustration']}>
                                            <img src="/src/assets/images/today-image.png" alt="Learning illustration" className={styles['learning-image']} />
                                        </div>
                                    </div>
                                </Link>

                                <Link to="/courses" style={{ textDecoration: 'none' }}>
                                    <div className={styles['learning-card'] + ' ' + styles['practice-card']}>
                                        <div className={styles['learning-content']}>
                                            <h3>TOPCIT Practice Tests</h3>
                                            <p>Take mock exams to prepare</p>
                                            <button className={styles['get-started-btn']}>Start Practice</button>
                                        </div>
                                        <div className={styles['learning-illustration']}>
                                            <img src="/src/assets/images/today-image.png" alt="Practice tests" className={styles['learning-image']} />
                                        </div>
                                    </div>
                                </Link>

                                <Link to="/courses" style={{ textDecoration: 'none' }}>
                                    <div className={styles['learning-card'] + ' ' + styles['study-card']}>
                                        <div className={styles['learning-content']}>
                                            <h3>Study Materials</h3>
                                            <p>Access comprehensive guides</p>
                                            <button className={styles['get-started-btn']}>Browse Materials</button>
                                        </div>
                                        <div className={styles['learning-illustration']}>
                                            <img src="/src/assets/images/today-image.png" alt="Study materials" className={styles['learning-image']} />
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        </section>

                        <section className={styles['test-section']}>
                            <div className={styles['test-header']}>
                                <h2>Test your knowledge</h2>
                                <Link to="/courses" className={styles['see-all']}>See all →</Link>
                            </div>
                            <div className={styles['test-grid']}>
                                <div className={styles['test-card'] + ' ' + styles['blue']}>
                                    <svg className={styles['test-icon']} width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2"/>
                                    </svg>
                                    <h4>All Quiz Types</h4>
                                </div>
                                <div className={styles['test-card'] + ' ' + styles['orange']}>
                                    <svg className={styles['test-icon']} width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M9 9L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M15 9L9 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                                    </svg>
                                    <h4>Multiple Choice</h4>
                                </div>
                                <div className={styles['test-card'] + ' ' + styles['light-blue']}>
                                    <svg className={styles['test-icon']} width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                                    </svg>
                                    <h4>True or False</h4>
                                </div>
                                <div className={styles['test-card'] + ' ' + styles['yellow']}>
                                    <svg className={styles['test-icon']} width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                    <h4>Practice Tests</h4>
                                </div>
                            </div>
                        </section>

                        <section className={styles['points-section']}>
                            <div className={styles['points-card']}>
                                <div className={styles['points-header']}>
                                    <h3>Your Rank</h3>
                                </div>
                                <div className={styles['points-content']}>
                                    <div className={styles['rank-display']}>
                                        <span className={styles['rank-number']}>{rankDisplay}</span>
                                        <span className={styles['rank-points']}>{pointsDisplay}</span>
                                    </div>
                                    <div className={styles['stats-row']}>
                                        <div className={styles['stat-item']}>
                                            <span className={styles['stat-label']}>Streak</span>
                                            <span className={styles['stat-value']}>{streakDisplay}</span>
                                        </div>
                                        <div className={styles['stat-item']}>
                                            <span className={styles['stat-label']}>Completed</span>
                                            <span className={styles['stat-value']}>{completedDisplay}</span>
                                        </div>
                                    </div>
                                </div>
                                <Link to="/leaderboards" className={styles['view-leaderboards-link']}>
                                    View Leaderboards
                                </Link>
                            </div>
                        </section>
                    </div>
                </div>
            </main>
            {selectedDay && (
                <div className={styles['modal-overlay']} onClick={() => setSelectedDay(null)}>
                    <div
                        className={styles['modal-content']}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className={styles['modal-title']}>{selectedDay.minutes > 0 ? 'Learning time' : 'No learning time recorded'}</h3>
                        <p className={styles['modal-text']}>
                            {selectedDay.minutes > 0
                                ? `${selectedDay.minutes} min learned on ${selectedDay.dateLabel}`
                                : `No learning time recorded on ${selectedDay.dateLabel}`}
                        </p>
                        <button
                            className={styles['modal-close-btn']}
                            onClick={() => setSelectedDay(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            <Footer />
            <Chatbot />
        </div>
    );
};

export default Dashboard;