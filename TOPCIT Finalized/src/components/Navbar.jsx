import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ isLoggedIn = false, userData = null }) => {
    const [showUserDropdown, setShowUserDropdown] = useState(false);
    const location = useLocation();

    const toggleUserDropdown = (e) => {
        e.stopPropagation();
        setShowUserDropdown(!showUserDropdown);
    };

    const isActive = (path) => location.pathname === path;

    return (
        <header className="navbar">
            <div className="logo">
                <div className="logo-text">
                    <h2>TOPCIT</h2>
                    <span>Review Platform</span>
                </div>
            </div>
            {isLoggedIn ? (
                <>
                    <div className="right-section">
                        <nav>
                            <ul>
                                <li><Link to="/dashboard" className={isActive('/dashboard') ? 'active' : ''}>Home</Link></li>
                                <li><Link to="/courses" className={isActive('/courses') ? 'active' : ''}>Courses</Link></li>
                                <li><Link to="/leaderboards" className={isActive('/leaderboards') ? 'active' : ''}>Leaderboards</Link></li>
                            </ul>
                        </nav>
                    </div>
                    <div className="user-profile" onClick={toggleUserDropdown}>
                        <div className="user-info">
                            <div className="name">{userData?.firstName || 'User'} {userData?.lastName || ''}</div>
                            <span>{userData?.email || 'user@email.com'}</span>
                        </div>
                        <div className="user-avatar">
                            <div className="avatar-circle">
                                {userData?.firstName?.charAt(0).toUpperCase() || 'U'}
                            </div>
                        </div>
                        <svg className={`dropdown-arrow ${showUserDropdown ? 'open' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {showUserDropdown && (
                            <ul className="user-dropdown-menu">
                                <li><Link to="/profile" onClick={(e) => e.stopPropagation()}>Profile</Link></li>
                                <li><Link to="/settings" onClick={(e) => e.stopPropagation()}>Settings</Link></li>
                                <li><Link to="/login" onClick={(e) => { e.stopPropagation(); localStorage.removeItem('token'); localStorage.removeItem('user'); }}>Logout</Link></li>
                            </ul>
                        )}
                    </div>
                </>
            ) : (
                <div className="center-section">
                    <nav>
                        <ul>
                            <li><Link to="/" className={isActive('/') ? 'active' : ''}>Home</Link></li>
                            <li>
                                <a href="#" className="dropdown-toggle">
                                    Study Resources 
                                    <svg className="dropdown-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </a>
                                <ul>
                                    <li><Link to="/courses">Study Materials</Link></li>
                                    <li><Link to="/courses">Syllabus Guide</Link></li>
                                    <li><Link to="/courses">References</Link></li>
                                </ul>
                            </li>
                            <li>
                                <a href="#" className="dropdown-toggle">
                                    Practice Tests 
                                    <svg className="dropdown-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </a>
                                <ul>
                                    <li><Link to="/courses">Mock Tests</Link></li>
                                    <li><Link to="/courses">Previous Papers</Link></li>
                                    <li><Link to="/dashboard">Performance Analytics</Link></li>
                                </ul>
                            </li>
                            <li>
                                <a href="#" className="dropdown-toggle">
                                    Resources 
                                    <svg className="dropdown-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </a>
                                <ul>
                                    <li><Link to="/courses">Exam Tips</Link></li>
                                    <li><Link to="/dashboard">Study Schedule</Link></li>
                                    <li><Link to="/leaderboards">Community</Link></li>
                                </ul>
                            </li>
                        </ul>
                    </nav>
                </div>
            )}
            
            {!isLoggedIn && (
                <div className="auth-buttons">
                    <Link to="/login" className="login-btn">Login</Link>
                    <Link to="/signup" className="register-btn">Register</Link>
                </div>
            )}
        </header>
    );
};

export default Navbar;
