import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import styles from '../assets/styles/Leaderboards.module.css';
import API_BASE_URL from '../config/api';

const Leaderboards = () => {
    const [activeTab, setActiveTab] = useState('overall');
    const [searchTerm, setSearchTerm] = useState('');
    const [userData, setUserData] = useState(null);
    const [leaderboardData, setLeaderboardData] = useState([]);
    const [podiumData, setPodiumData] = useState(null);
    const [userStats, setUserStats] = useState({
        points: '0',
        rank: '#-',
        streak: '0',
        studyTime: '0 min'
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        document.title = 'Leaderboards - TOPCIT Review Platform';
        fetchUserData();
    }, []);

    useEffect(() => {
        if (userData) {
            fetchLeaderboards();
            fetchUserRank();
        }
    }, [activeTab, userData]);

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

    const fetchLeaderboards = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            
            const response = await fetch(`${API_BASE_URL}/leaderboards?type=${activeTab}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            const data = await response.json();

            if (data.success) {
                setLeaderboardData(data.rankings);
                setPodiumData(data.podium);
            }
        } catch (error) {
            console.error('Error fetching leaderboards:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserRank = async () => {
        try {
            if (!userData?.id) return;
            
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/user/rank/${userData.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            const data = await response.json();

            if (data.success) {
                const totalMinutes = data.stats.studyTime || 0;
                const hours = Math.floor(totalMinutes / 60);
                const minutes = totalMinutes % 60;

                let studyTimeLabel = '0 min';
                if (hours > 0 && minutes > 0) {
                    studyTimeLabel = `${hours}h ${minutes} min`;
                } else if (hours > 0) {
                    studyTimeLabel = `${hours}h`;
                } else {
                    studyTimeLabel = `${minutes} min`;
                }

                setUserStats({
                    points: data.stats.points.toLocaleString(),
                    rank: `#${data.rank}`,
                    streak: data.stats.streak.toString(),
                    studyTime: studyTimeLabel
                });
            }
        } catch (error) {
            console.error('Error fetching user rank:', error);
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const filteredRankings = leaderboardData.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const currentUserId = userData?.id;
    const userInRankings = filteredRankings.find(u => u.id === currentUserId);
    
    let displayRankings = filteredRankings;
    if (!userInRankings && userData) {
        const currentUserRanking = {
            rank: parseInt(userStats.rank.replace('#', '')) || 0,
            id: userData.id,
            name: `${userData.firstName} ${userData.lastName} (You)`,
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            points: userData.points || 0,
            streak: userData.streak || 0,
            coursesCompleted: userData.coursesCompleted || 0,
            studyTime: userData.studyTime || 0,
            progress: Math.min(Math.round(((userData.coursesCompleted || 0) / 10) * 100), 100),
            avatar: userData.firstName?.charAt(0).toUpperCase() || 'U',
            isCurrentUser: true
        };
        displayRankings = [...filteredRankings, currentUserRanking];
    } else if (userInRankings) {
        displayRankings = filteredRankings.map(u => ({
            ...u,
            isCurrentUser: u.id === currentUserId,
            name: u.id === currentUserId ? `${u.firstName} ${u.lastName} (You)` : u.name
        }));
    }

    const categoryTitles = {
        overall: 'Full Rankings',
        weekly: 'Weekly Leaders',
        courses: 'Course Progress Leaders',
        practice: 'Practice Test Champions'
    };

    const formatPoints = (points, type) => {
        switch (type) {
            case 'overall':
            case 'weekly':
                return `${points.toLocaleString()} points`;
            case 'courses':
                return `${Math.min(Math.round((points / 10) * 100), 100)}% Complete`;
            case 'practice':
                return `${Math.min(Math.round((points / 30) * 100), 100)}% Accuracy`;
            default:
                return `${points.toLocaleString()} points`;
        }
    };

    return (
        <div>
            <Navbar isLoggedIn={true} userData={userData} />
            
            <main className={styles['leaderboards-main']}>
                <div className={styles['leaderboards-container']}>
                    <section className={styles['leaderboards-page-header']}>
                        <h1>TOPCIT Leaderboards</h1>
                        <p>Track your progress and compete with fellow TOPCIT candidates</p>
                    </section>

                    <section className={styles['leaderboards-categories']}>
                        <div className={styles['leaderboards-category-tabs']}>
                            <button 
                                className={`${styles['leaderboards-tab-btn']} ${activeTab === 'overall' ? styles['active'] : ''}`}
                                onClick={() => handleTabChange('overall')}
                            >
                                Overall Ranking
                            </button>
                            <button 
                                className={`${styles['leaderboards-tab-btn']} ${activeTab === 'weekly' ? styles['active'] : ''}`}
                                onClick={() => handleTabChange('weekly')}
                            >
                                Weekly Performance
                            </button>
                            <button 
                                className={`${styles['leaderboards-tab-btn']} ${activeTab === 'courses' ? styles['active'] : ''}`}
                                onClick={() => handleTabChange('courses')}
                            >
                                Course Progress
                            </button>
                            <button 
                                className={`${styles['leaderboards-tab-btn']} ${activeTab === 'practice' ? styles['active'] : ''}`}
                                onClick={() => handleTabChange('practice')}
                            >
                                Practice Tests
                            </button>
                        </div>
                    </section>

                    <section className={styles['leaderboards-user-stats-banner']}>
                        <div className={styles['leaderboards-stats-card']}>
                            <div className={styles['leaderboards-stat-item']}>
                                <div className={styles['leaderboards-stat-icon']}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 2L15.09 8.26L22 9L17 14L18.18 21L12 17.77L5.82 21L7 14L2 9L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                                <div className={styles['leaderboards-stat-info']}>
                                    <span className={styles['leaderboards-stat-value']}>{userStats.points}</span>
                                    <span className={styles['leaderboards-stat-label']}>Total Points (all time)</span>
                                </div>
                            </div>
                            <div className={styles['leaderboards-stat-item']}>
                                <div className={styles['leaderboards-stat-icon']}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M16 4H18C19.1046 4 20 4.89543 20 6V18C20 19.1046 19.1046 20 18 20H6C4.89543 20 4 19.1046 4 18V6C4 4.89543 4.89543 4 6 4H8" stroke="currentColor" strokeWidth="2"/>
                                        <rect x="8" y="2" width="8" height="4" rx="1" ry="1" stroke="currentColor" strokeWidth="2"/>
                                    </svg>
                                </div>
                                <div className={styles['leaderboards-stat-info']}>
                                    <span className={styles['leaderboards-stat-value']}>{userStats.rank}</span>
                                    <span className={styles['leaderboards-stat-label']}>Current Rank</span>
                                </div>
                            </div>
                            <div className={styles['leaderboards-stat-item']}>
                                <div className={styles['leaderboards-stat-icon']}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                                <div className={styles['leaderboards-stat-info']}>
                                    <span className={styles['leaderboards-stat-value']}>{userStats.streak}</span>
                                    <span className={styles['leaderboards-stat-label']}>Day Streak</span>
                                </div>
                            </div>
                            <div className={styles['leaderboards-stat-item']}>
                                <div className={styles['leaderboards-stat-icon']}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                                        <polyline points="12,6 12,12 16,14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                                <div className={styles['leaderboards-stat-info']}>
                                    <span className={styles['leaderboards-stat-value']}>{userStats.studyTime}</span>
                                    <span className={styles['leaderboards-stat-label']}>Study Time</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className={styles['leaderboards-content']}>
                        <div className={styles['leaderboards-podium-section']}>
                            <h2>Top Performers</h2>
                            {loading ? (
                                <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
                            ) : podiumData && podiumData.first ? (
                                <div className={styles['leaderboards-podium']}>
                                    {podiumData.second && (
                                        <div className={`${styles['leaderboards-podium-place']} ${styles['second']}`}>
                                            <div className={`${styles['leaderboards-user-avatar']} ${styles['large']}`}>
                                                <div className={styles['leaderboards-avatar-circle']}>{podiumData.second.avatar}</div>
                                            </div>
                                            <h3>{podiumData.second.name}</h3>
                                            <p>{formatPoints(podiumData.second.points, activeTab)}</p>
                                            <div className={`${styles['leaderboards-medal']} ${styles['silver']}`}>2</div>
                                        </div>
                                    )}
                                    <div className={`${styles['leaderboards-podium-place']} ${styles['first']}`}>
                                        <div className={`${styles['leaderboards-user-avatar']} ${styles['large']}`}>
                                            <div className={styles['leaderboards-avatar-circle']}>{podiumData.first.avatar}</div>
                                        </div>
                                        <h3>{podiumData.first.name}</h3>
                                        <p>{formatPoints(podiumData.first.points, activeTab)}</p>
                                        <div className={`${styles['leaderboards-medal']} ${styles['gold']}`}>1</div>
                                    </div>
                                    {podiumData.third && (
                                        <div className={`${styles['leaderboards-podium-place']} ${styles['third']}`}>
                                            <div className={`${styles['leaderboards-user-avatar']} ${styles['large']}`}>
                                                <div className={styles['leaderboards-avatar-circle']}>{podiumData.third.avatar}</div>
                                            </div>
                                            <h3>{podiumData.third.name}</h3>
                                            <p>{formatPoints(podiumData.third.points, activeTab)}</p>
                                            <div className={`${styles['leaderboards-medal']} ${styles['bronze']}`}>3</div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div style={{ textAlign: 'center', padding: '40px' }}>No data available</div>
                            )}
                        </div>

                        <div className={styles['leaderboards-rankings-section']}>
                            <div className={styles['leaderboards-rankings-header']}>
                                <h2>{categoryTitles[activeTab]}</h2>
                                <div className={styles['leaderboards-search-bar']}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                                        <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                    <input 
                                        type="text" 
                                        placeholder="Search users..." 
                                        value={searchTerm}
                                        onChange={handleSearchChange}
                                    />
                                </div>
                            </div>
                            
                            <div className={styles['leaderboards-table']}>
                                <div className={styles['leaderboards-table-header']}>
                                    <div className={styles['leaderboards-col-rank']}>Rank</div>
                                    <div className={styles['leaderboards-col-user']}>User</div>
                                    <div className={styles['leaderboards-col-points']}>Points</div>
                                    <div className={styles['leaderboards-col-progress']}>Progress</div>
                                    <div className={styles['leaderboards-col-streak']}>Streak</div>
                                </div>
                                
                                <div className={styles['leaderboards-table-body']}>
                                    {loading ? (
                                        <div style={{ textAlign: 'center', padding: '20px' }}>Loading rankings...</div>
                                    ) : displayRankings.length > 0 ? (
                                        displayRankings.map((user, index) => (
                                            <div key={user.id || index} className={`${styles['leaderboards-table-row']} ${user.isCurrentUser ? styles['highlight'] : ''}`}>
                                                <div className={styles['leaderboards-col-rank']}>#{user.rank}</div>
                                                <div className={styles['leaderboards-col-user']}>
                                                    <div className={styles['leaderboards-user-info-row']}>
                                                        <div className={styles['leaderboards-user-avatar']}>
                                                            <div className={styles['leaderboards-avatar-circle']}>{user.avatar}</div>
                                                        </div>
                                                        <div className={styles['leaderboards-user-details']}>
                                                            <span className={styles['leaderboards-name']}>{user.name}</span>
                                                            <span className={styles['leaderboards-school']}>{user.studyLevel || user.email}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className={styles['leaderboards-col-points']}>{user.points.toLocaleString()}</div>
                                                <div className={styles['leaderboards-col-progress']}>
                                                    <div className={styles['leaderboards-progress-bar']}>
                                                        <div className={styles['leaderboards-progress-fill']} style={{ width: `${user.progress}%` }}></div>
                                                    </div>
                                                    <span>{user.progress}%</span>
                                                </div>
                                                <div className={styles['leaderboards-col-streak']}>{user.streak} days</div>
                                            </div>
                                        ))
                                    ) : (
                                        <div style={{ textAlign: 'center', padding: '20px' }}>No users found</div>
                                    )}
                                </div>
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

export default Leaderboards;
