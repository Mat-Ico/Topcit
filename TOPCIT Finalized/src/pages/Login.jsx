import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from '../assets/styles/Login.module.css';
import API_BASE_URL from '../config/api';

const Login = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        remember: false
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        document.title = 'Login - TOPCIT Review Platform';
    }, []);

    const togglePassword = () => {
        setShowPassword(!showPassword);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (!formData.email || !formData.password) {
            setError('Please fill in all fields');
            return;
        }

        setIsSubmitting(true);
        
        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password
                })
            });

            const data = await response.json();

            if (data.success) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                navigate('/dashboard');
            } else {
                setError(data.message || 'Invalid email or password');
            }
        } catch (error) {
            console.error('Login error:', error);
            setError('Unable to connect to server. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleForgotPassword = (e) => {
        e.preventDefault();
        console.log('Forgot password clicked');
    };

    return (
        <div className={styles['login-page']}>
            <main className={styles['main']}>
                <div className={styles['form-wrapper']}>
                    <div className={styles['logo-section']}>
                        <div className={styles['logo-text']}>
                            <h2>TOPCIT</h2>
                            <span>Review Platform</span>
                        </div>
                    </div>
                    
                    <div className={styles['header']}>
                        <h1>Sign in to your account</h1>
                    </div>
                    
                    {error && (
                        <div style={{
                            padding: '12px',
                            marginBottom: '16px',
                            backgroundColor: '#fee2e2',
                            color: '#dc2626',
                            borderRadius: '6px',
                            fontSize: '14px'
                        }}>
                            {error}
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit}>
                        <div className={styles['field']}>
                            <label htmlFor="email">Email</label>
                            <input 
                                type="email" 
                                id="email" 
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required 
                            />
                        </div>
                        
                        <div className={styles['field']}>
                            <label htmlFor="password">Password</label>
                            <div className={styles['password-field']}>
                                <input 
                                    type={showPassword ? 'text' : 'password'}
                                    id="password" 
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required 
                                />
                                <svg 
                                    className={`${styles['input-icon']} ${styles['eye-icon']}`}
                                    width="28" 
                                    height="24" 
                                    viewBox="0 0 28 24" 
                                    fill="none" 
                                    xmlns="http://www.w3.org/2000/svg" 
                                    onClick={togglePassword}
                                >
                                    <path 
                                        id="eye-slash" 
                                        d="M23.7998 19.5L6.2998 4.5M11.8998 10.4416C11.4642 10.8533 11.1998 11.394 11.1998 11.9863C11.1998 13.2761 12.4534 14.3217 13.9998 14.3217C14.7128 14.3217 15.3636 14.0994 15.8579 13.7334M23.8451 14.3217C24.809 13.0848 25.1998 12.0761 25.1998 12.0761C25.1998 12.0761 22.6511 5.1 13.9998 5.1C13.5141 5.1 13.0477 5.12199 12.5998 5.16349M20.2998 17.3494C18.6928 18.2281 16.624 18.8495 13.9998 18.8127C5.45621 18.693 2.7998 12.0761 2.7998 12.0761C2.7998 12.0761 4.03397 8.69808 7.6998 6.64332" 
                                        stroke="#AAAAAA" 
                                        strokeWidth="2" 
                                        strokeLinecap="round"
                                        style={{ display: showPassword ? 'none' : 'block' }}
                                    />
                                    <path 
                                        id="eye-open" 
                                        d="M2.7998 12.0761C2.7998 12.0761 5.45621 5.1 13.9998 5.1C22.6511 5.1 25.1998 12.0761 25.1998 12.0761C25.1998 12.0761 22.6511 18.9 13.9998 18.9C5.45621 18.9 2.7998 12.0761 2.7998 12.0761Z" 
                                        stroke="#AAAAAA" 
                                        strokeWidth="2" 
                                        strokeLinecap="round" 
                                        strokeLinejoin="round"
                                        style={{ display: showPassword ? 'block' : 'none' }}
                                    />
                                    <circle 
                                        id="eye-pupil" 
                                        cx="13.9998" 
                                        cy="12.0761" 
                                        r="3" 
                                        stroke="#AAAAAA" 
                                        strokeWidth="2" 
                                        strokeLinecap="round" 
                                        strokeLinejoin="round"
                                        style={{ display: showPassword ? 'block' : 'none' }}
                                    />
                                </svg>
                            </div>
                        </div>
                        
                        <div className={styles['options']}>
                            <label className={styles['checkbox']}>
                                <input 
                                    type="checkbox" 
                                    name="remember"
                                    checked={formData.remember}
                                    onChange={handleChange}
                                />
                                Remember me
                            </label>
                            <a href="#" className={styles['forgot']} onClick={handleForgotPassword}>
                                Forgot password?
                            </a>
                        </div>
                        
                        <button type="submit" className={styles['submit-btn']} disabled={isSubmitting}>
                            {isSubmitting ? 'Please wait...' : 'Sign In'}
                        </button>
                        
                        <p className={styles['footer-text']}>
                            Don't have an account? <Link to="/signup">Sign up</Link>
                        </p>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default Login;
