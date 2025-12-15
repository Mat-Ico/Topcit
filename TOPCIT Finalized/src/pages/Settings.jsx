import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import { API_ENDPOINTS } from '../config/api';

const Settings = () => {
    const navigate = useNavigate();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteSaving, setDeleteSaving] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const [settings, setSettings] = useState({
        emailNotifications: true,
        studyReminders: true,
        weeklyReport: false,
        darkMode: false,
        language: 'en',
        timezone: 'Asia/Manila'
    });

    useEffect(() => {
        fetchUserData();
    }, []);

    useEffect(() => {
        if (showChangePassword || showDeleteModal) {
            const originalOverflow = document.body.style.overflow;
            document.body.dataset.prevOverflow = originalOverflow;
            document.body.style.overflow = 'hidden';
            return () => {
                document.body.style.overflow = document.body.dataset.prevOverflow || '';
                delete document.body.dataset.prevOverflow;
            };
        }
    }, [showChangePassword, showDeleteModal]);

    const fetchUserData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            const user = JSON.parse(localStorage.getItem('user') || 'null');
            if (!user?.id) {
                navigate('/login');
                return;
            }

            setUserData(user);

            const response = await fetch(API_ENDPOINTS.USER_SETTINGS(user.id), {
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

            if (data.success && data.settings) {
                setSettings({
                    emailNotifications: data.settings.emailNotifications,
                    studyReminders: data.settings.studyReminders,
                    weeklyReport: data.settings.weeklyReport,
                    darkMode: data.settings.darkMode,
                    language: data.settings.language,
                    timezone: data.settings.timezone
                });
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
        } finally {
            setLoading(false);
        }
    };

    const saveSettings = async (nextSettings) => {
        try {
            if (saving) return;
            setSaving(true);
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user') || 'null');

            if (!token || !user?.id) {
                navigate('/login');
                return;
            }

            const response = await fetch(API_ENDPOINTS.USER_SETTINGS(user.id), {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(nextSettings)
            });
            if (response.status === 401 || response.status === 404) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
                return;
            }

            const data = await response.json();

            if (!data.success) {
                console.error('Failed to save settings:', data.message);
            }
        } catch (error) {
            console.error('Error saving settings:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = (setting) => {
        const updated = { ...settings, [setting]: !settings[setting] };
        setSettings(updated);
        saveSettings(updated);
    };

    const handleChange = (e) => {
        const updated = { ...settings, [e.target.name]: e.target.value };
        setSettings(updated);
        saveSettings(updated);
    };

    const handlePasswordFieldChange = (e) => {
        const { name, value } = e.target;
        setPasswordForm({ ...passwordForm, [name]: value });
        setPasswordError('');
        setPasswordSuccess('');
    };

    const handleSubmitPassword = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        const { currentPassword, newPassword, confirmPassword } = passwordForm;

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError('Please fill in all fields');
            return;
        }

        if (newPassword.length < 8) {
            setPasswordError('New password must be at least 8 characters long');
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError('New password and confirmation do not match');
            return;
        }

        try {
            setPasswordSaving(true);
            const token = localStorage.getItem('token');
            const user = JSON.parse(localStorage.getItem('user') || 'null');

            if (!token || !user?.id) {
                navigate('/login');
                return;
            }

            const response = await fetch(API_ENDPOINTS.CHANGE_PASSWORD(user.id), {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword
                })
            });

            if (response.status === 401 || response.status === 404) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('/login');
                return;
            }

            const data = await response.json();

            if (!data.success) {
                setPasswordError(data.message || 'Unable to change password');
                return;
            }

            setPasswordSuccess('Password updated successfully');
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => {
                setShowChangePassword(false);
                setPasswordSuccess('');
            }, 1200);
        } catch (error) {
            console.error('Error changing password:', error);
            setPasswordError('Something went wrong. Please try again.');
        } finally {
            setPasswordSaving(false);
        }
    };

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Loading settings...</div>;
    }

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
            <Navbar isLoggedIn={true} userData={userData} />
            <div style={{ padding: '60px 40px', maxWidth: '1200px', margin: '0 auto' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '32px', color: '#1e293b', fontFamily: 'Poppins' }}>Settings</h1>
                
                <div style={{ background: 'white', borderRadius: '16px', padding: '32px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b', marginBottom: '24px' }}>Notifications</h2>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid #e2e8f0' }}>
                        <div>
                            <p style={{ fontSize: '16px', fontWeight: '500', color: '#1e293b' }}>Email Notifications</p>
                            <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>Receive email updates about your progress</p>
                        </div>
                        <label style={{ position: 'relative', display: 'inline-block', width: '52px', height: '28px' }}>
                            <input type="checkbox" checked={settings.emailNotifications} onChange={() => handleToggle('emailNotifications')} style={{ opacity: 0, width: 0, height: 0 }} />
                            <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, background: settings.emailNotifications ? '#2563eb' : '#cbd5e1', borderRadius: '28px', transition: '0.3s' }}>
                                <span style={{ position: 'absolute', height: '20px', width: '20px', left: settings.emailNotifications ? '28px' : '4px', bottom: '4px', background: 'white', borderRadius: '50%', transition: '0.3s' }}></span>
                            </span>
                        </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid #e2e8f0' }}>
                        <div>
                            <p style={{ fontSize: '16px', fontWeight: '500', color: '#1e293b' }}>Study Reminders</p>
                            <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>Get daily reminders to maintain your streak</p>
                        </div>
                        <label style={{ position: 'relative', display: 'inline-block', width: '52px', height: '28px' }}>
                            <input type="checkbox" checked={settings.studyReminders} onChange={() => handleToggle('studyReminders')} style={{ opacity: 0, width: 0, height: 0 }} />
                            <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, background: settings.studyReminders ? '#2563eb' : '#cbd5e1', borderRadius: '28px', transition: '0.3s' }}>
                                <span style={{ position: 'absolute', height: '20px', width: '20px', left: settings.studyReminders ? '28px' : '4px', bottom: '4px', background: 'white', borderRadius: '50%', transition: '0.3s' }}></span>
                            </span>
                        </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0' }}>
                        <div>
                            <p style={{ fontSize: '16px', fontWeight: '500', color: '#1e293b' }}>Weekly Progress Report</p>
                            <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>Receive weekly summary of your learning</p>
                        </div>
                        <label style={{ position: 'relative', display: 'inline-block', width: '52px', height: '28px' }}>
                            <input type="checkbox" checked={settings.weeklyReport} onChange={() => handleToggle('weeklyReport')} style={{ opacity: 0, width: 0, height: 0 }} />
                            <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, background: settings.weeklyReport ? '#2563eb' : '#cbd5e1', borderRadius: '28px', transition: '0.3s' }}>
                                <span style={{ position: 'absolute', height: '20px', width: '20px', left: settings.weeklyReport ? '28px' : '4px', bottom: '4px', background: 'white', borderRadius: '50%', transition: '0.3s' }}></span>
                            </span>
                        </label>
                    </div>
                </div>

                <div style={{ background: 'white', borderRadius: '16px', padding: '32px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b', marginBottom: '24px' }}>Preferences</h2>
                    
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Language</label>
                        <select name="language" value={settings.language} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}>
                            <option value="en">English</option>
                            <option value="tl">Filipino</option>
                            <option value="ko">Korean</option>
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#475569', marginBottom: '8px' }}>Timezone</label>
                        <select name="timezone" value={settings.timezone} onChange={handleChange} style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '14px' }}>
                            <option value="Asia/Manila">Asia/Manila (GMT+8)</option>
                            <option value="Asia/Seoul">Asia/Seoul (GMT+9)</option>
                            <option value="Asia/Tokyo">Asia/Tokyo (GMT+9)</option>
                        </select>
                    </div>
                </div>

                <div style={{ background: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#1e293b', marginBottom: '24px' }}>Account</h2>
                    
                    <button
                        onClick={() => {
                            setShowChangePassword(true);
                            setPasswordError('');
                            setPasswordSuccess('');
                        }}
                        style={{ padding: '12px 24px', border: '1px solid #e2e8f0', borderRadius: '8px', background: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: '500', marginRight: '16px' }}
                    >
                        Change Password
                    </button>
                    <button
                        onClick={() => {
                            setShowDeleteModal(true);
                            setDeleteError('');
                        }}
                        style={{ padding: '12px 24px', border: '1px solid #dc2626', borderRadius: '8px', background: 'white', color: '#dc2626', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}
                    >
                        Delete Account
                    </button>
                </div>
            </div>
            {showChangePassword && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15,23,42,0.35)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 9999,
                        backdropFilter: 'blur(6px)',
                        WebkitBackdropFilter: 'blur(6px)'
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: '420px',
                            background: 'white',
                            borderRadius: '16px',
                            padding: '24px 28px',
                            boxShadow: '0 20px 40px rgba(15,23,42,0.35)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#0f172a' }}>Change Password</h3>
                            <button
                                onClick={() => !passwordSaving && setShowChangePassword(false)}
                                style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '16px', color: '#94a3b8' }}
                            >
                                ✕
                            </button>
                        </div>

                        {passwordError && (
                            <div style={{ marginBottom: '12px', fontSize: '13px', color: '#dc2626' }}>{passwordError}</div>
                        )}
                        {passwordSuccess && (
                            <div style={{ marginBottom: '12px', fontSize: '13px', color: '#16a34a' }}>{passwordSuccess}</div>
                        )}

                        <form onSubmit={handleSubmitPassword}>
                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px' }}>Current Password</label>
                                <input
                                    type="password"
                                    name="currentPassword"
                                    value={passwordForm.currentPassword}
                                    onChange={handlePasswordFieldChange}
                                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px' }}
                                />
                            </div>
                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px' }}>New Password</label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    value={passwordForm.newPassword}
                                    onChange={handlePasswordFieldChange}
                                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px' }}
                                />
                            </div>
                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px' }}>Confirm New Password</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={passwordForm.confirmPassword}
                                    onChange={handlePasswordFieldChange}
                                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px' }}
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                <button
                                    type="button"
                                    onClick={() => !passwordSaving && setShowChangePassword(false)}
                                    style={{
                                        padding: '10px 18px',
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0',
                                        background: 'white',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        fontWeight: 500,
                                        color: '#0f172a'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={passwordSaving}
                                    style={{
                                        padding: '10px 18px',
                                        borderRadius: '8px',
                                        border: 'none',
                                        background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
                                        color: 'white',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        fontWeight: 500,
                                        opacity: passwordSaving ? 0.7 : 1
                                    }}
                                >
                                    {passwordSaving ? 'Updating...' : 'Update Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {showDeleteModal && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15,23,42,0.35)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 9999,
                        backdropFilter: 'blur(6px)',
                        WebkitBackdropFilter: 'blur(6px)'
                    }}
                >
                    <div
                        style={{
                            width: '100%',
                            maxWidth: '420px',
                            background: 'white',
                            borderRadius: '16px',
                            padding: '24px 28px',
                            boxShadow: '0 20px 40px rgba(15,23,42,0.35)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#0f172a' }}>Delete Account</h3>
                        </div>

                        <p style={{ fontSize: '14px', color: '#475569', marginBottom: '12px' }}>
                            Are you sure you want to permanently delete your account? This action cannot be undone and your progress will be lost.
                        </p>

                        {deleteError && (
                            <div style={{ marginBottom: '12px', fontSize: '13px', color: '#dc2626' }}>{deleteError}</div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                            <button
                                type="button"
                                onClick={() => !deleteSaving && setShowDeleteModal(false)}
                                style={{
                                    padding: '10px 18px',
                                    borderRadius: '8px',
                                    border: '1px solid #e2e8f0',
                                    background: 'white',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    color: '#0f172a'
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={deleteSaving}
                                onClick={async () => {
                                    try {
                                        setDeleteSaving(true);
                                        const token = localStorage.getItem('token');
                                        const user = JSON.parse(localStorage.getItem('user') || 'null');

                                        if (!token || !user?.id) {
                                            navigate('/login');
                                            return;
                                        }

                                        const response = await fetch(API_ENDPOINTS.DELETE_ACCOUNT(user.id), {
                                            method: 'DELETE',
                                            headers: {
                                                'Authorization': `Bearer ${token}`,
                                                'Content-Type': 'application/json'
                                            }
                                        });

                                        if (response.status === 401 || response.status === 404) {
                                            localStorage.removeItem('token');
                                            localStorage.removeItem('user');
                                            navigate('/login');
                                            return;
                                        }

                                        const data = await response.json();

                                        if (!data.success) {
                                            setDeleteError(data.message || 'Unable to delete account');
                                            return;
                                        }

                                        localStorage.removeItem('token');
                                        localStorage.removeItem('user');
                                        navigate('/signup');
                                    } catch (err) {
                                        console.error('Error deleting account:', err);
                                        setDeleteError('Something went wrong. Please try again.');
                                    } finally {
                                        setDeleteSaving(false);
                                    }
                                }}
                                style={{
                                    padding: '10px 18px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: '#dc2626',
                                    color: 'white',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    opacity: deleteSaving ? 0.7 : 1
                                }}
                            >
                                {deleteSaving ? 'Deleting...' : 'Delete Account'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <Footer />
            <Chatbot />
        </div>
    );
};

export default Settings;
