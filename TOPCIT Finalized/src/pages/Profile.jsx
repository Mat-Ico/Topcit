import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import { API_ENDPOINTS } from '../config/api';

const Profile = () => {
    const navigate = useNavigate();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        studyLevel: ''
    });

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
            const userId = storedUser?.id;

            if (!userId) {
                navigate('/login');
                return;
            }

            const response = await fetch(API_ENDPOINTS.USER_PROFILE(userId), {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                if (response.status === 401 || response.status === 404) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    navigate('/login');
                    return;
                }
            }

            const data = await response.json();

            if (data.success) {
                const user = data.user;
                setUserData(user);
                setFormData({
                    firstName: user.firstName || '',
                    lastName: user.lastName || '',
                    email: user.email || '',
                    studyLevel: user.studyLevel || ''
                });

                localStorage.setItem('user', JSON.stringify(user));
            } else {
                console.error('Failed to fetch profile:', data.message);
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        try {
            const token = localStorage.getItem('token');
            const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
            const userId = storedUser?.id;

            if (!token || !userId) {
                navigate('/login');
                return;
            }

            const response = await fetch(API_ENDPOINTS.USER_PROFILE(userId), {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    studyLevel: formData.studyLevel
                })
            });

            if (response.status === 401 || response.status === 404) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
                return;
            }

            const data = await response.json();

            if (data.success) {
                setUserData(data.user);
                localStorage.setItem('user', JSON.stringify(data.user));
                setIsEditing(false);
            } else {
                console.error('Failed to update profile:', data.message);
            }
        } catch (error) {
            console.error('Error updating profile:', error);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
            <Navbar isLoggedIn={true} userData={userData} />
            <div style={{ padding: '60px 40px', maxWidth: '1200px', margin: '0 auto' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '32px', color: '#1e293b', fontFamily: 'Poppins' }}>Profile</h1>
                
                <div style={{ background: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '40px' }}>
                        <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, #2563eb, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '40px', fontWeight: '600' }}>
                            {userData?.firstName?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                            <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#1e293b', marginBottom: '8px' }}>
                                {userData?.firstName} {userData?.lastName}
                            </h2>
                            <p style={{ color: '#64748b', fontSize: '16px' }}>{userData?.email}</p>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>First Name</label>
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                disabled={!isEditing}
                                style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Last Name</label>
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                disabled={!isEditing}
                                style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                disabled
                                style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', background: '#f8fafc' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Study Level</label>
                            <select
                                name="studyLevel"
                                value={formData.studyLevel}
                                onChange={handleChange}
                                disabled={!isEditing}
                                style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}
                            >
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px', padding: '24px', background: '#f8fafc', borderRadius: '12px' }}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: '28px', fontWeight: '700', color: '#2563eb', marginBottom: '4px' }}>{userData?.points || 0}</p>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>Total Points</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: '28px', fontWeight: '700', color: '#10b981', marginBottom: '4px' }}>{userData?.streak || 0}</p>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>Day Streak</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: '28px', fontWeight: '700', color: '#f59e0b', marginBottom: '4px' }}>{userData?.coursesCompleted || 0}</p>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>Courses Completed</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: '28px', fontWeight: '700', color: '#8b5cf6', marginBottom: '4px' }}>{(userData?.studyTime || 0)} min</p>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>Study Time</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
                        {isEditing ? (
                            <>
                                <button onClick={() => setIsEditing(false)} style={{ padding: '12px 24px', border: '1px solid #e2e8f0', borderRadius: '8px', background: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
                                    Cancel
                                </button>
                                <button onClick={handleSave} style={{ padding: '12px 24px', border: 'none', borderRadius: '8px', background: 'linear-gradient(135deg, #2563eb, #3b82f6)', color: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
                                    Save Changes
                                </button>
                            </>
                        ) : (
                            <button onClick={() => setIsEditing(true)} style={{ padding: '12px 24px', border: 'none', borderRadius: '8px', background: 'linear-gradient(135deg, #2563eb, #3b82f6)', color: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
                                Edit Profile
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <Footer />
            <Chatbot />
        </div>
    );
};

export default Profile;
