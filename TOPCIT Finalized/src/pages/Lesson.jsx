import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styles from '../assets/styles/Lesson.module.css';
import API_BASE_URL from '../config/api';

const Lesson = () => {
    const navigate = useNavigate();
    const { courseId } = useParams();
    const [currentLesson, setCurrentLesson] = useState(1);
    const [isQuizMode, setIsQuizMode] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [quizAnswers, setQuizAnswers] = useState({});
    const [showResults, setShowResults] = useState(false);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [courseData, setCourseData] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [quizQuestions, setQuizQuestions] = useState({});
    const [userData, setUserData] = useState(null);
    const [isCourseCompleted, setIsCourseCompleted] = useState(false);
    const [completedQuizLessons, setCompletedQuizLessons] = useState({}); 

    useEffect(() => {
        document.title = 'Lesson - TOPCIT Review Platform';
        fetchUserData();
    }, []);

    useEffect(() => {
        if (courseId) {
            fetchCourseLessons();
        }
    }, [courseId]);

    useEffect(() => {
        if (lessons.length > 0 && currentLesson <= lessons.length) {
            const currentLessonData = lessons[currentLesson - 1];

            if (currentLessonData && currentLessonData.type === 'Quiz') {
                const lessonId = currentLessonData.id;
                const isThisQuizCompleted = !!completedQuizLessons[lessonId];
                const shouldShowQuizUi = (!isCourseCompleted && !isThisQuizCompleted) || showResults;

                if (shouldShowQuizUi) {
                    setIsQuizMode(true);
                    if (!quizQuestions[lessonId]) {
                        fetchQuizQuestions(lessonId);
                    }
                } else {
                    setIsQuizMode(false);
                }
            } else {
                setIsQuizMode(false);
            }
        }
    }, [currentLesson, lessons, isCourseCompleted, showResults, quizQuestions, completedQuizLessons]);

    const fetchUserData = () => {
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

    const fetchCourseLessons = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const userId = getCurrentUserId();
            const lessonsUrl = userId
                ? `${API_BASE_URL}/courses/${courseId}/lessons?userId=${userId}`
                : `${API_BASE_URL}/courses/${courseId}/lessons`;

            const response = await fetch(lessonsUrl, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (data.success) {
                setCourseData({
                    title: data.course.title,
                    week: data.lessons[0]?.weekTitle || 'Course Content'
                });
                setLessons(data.lessons);

                const initialQuizCompletion = {};
                data.lessons.forEach(lesson => {
                    if (lesson.type === 'Quiz' && lesson.quizCompleted) {
                        initialQuizCompletion[lesson.id] = true;
                    }
                });
                setCompletedQuizLessons(initialQuizCompletion);

                const userId = getCurrentUserId();
                if (userId) {
                    try {
                        const coursesRes = await fetch(`${API_BASE_URL}/user/${userId}/courses`, {
                            headers: {
                                'Authorization': `Bearer ${token}`,
                                'Content-Type': 'application/json'
                            }
                        });
                        const coursesData = await coursesRes.json();
                        if (coursesData.success && Array.isArray(coursesData.courses)) {
                            const thisCourse = coursesData.courses.find(c => c.slug === courseId);
                            if (thisCourse?.completed) {
                                setIsCourseCompleted(true);
                            }
                        }
                    } catch (innerError) {
                        console.error('Error checking course completion:', innerError);
                    }
                }
            } else {
                console.error('Failed to fetch lessons:', data.message);
            }
        } catch (error) {
            console.error('Error fetching course lessons:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchQuizQuestions = async (lessonId) => {
        try {
            const token = localStorage.getItem('token');
            
            const response = await fetch(`${API_BASE_URL}/lessons/${lessonId}/quiz`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (data.success) {
                setQuizQuestions(prev => ({
                    ...prev,
                    [lessonId]: data.questions
                }));
            }
        } catch (error) {
            console.error('Error fetching quiz questions:', error);
        }
    };

    const getCurrentUserId = () => {
        if (userData?.id) return userData.id;
        try {
            const storedUser = localStorage.getItem('user');
            if (!storedUser) return null;
            const parsed = JSON.parse(storedUser);
            return parsed?.id || null;
        } catch (error) {
            console.error('Error reading user from localStorage:', error);
            return null;
        }
    };

    useEffect(() => {
        const userId = getCurrentUserId();
        const token = localStorage.getItem('token');

        if (!userId || !token || isCourseCompleted) {
            return;
        }

        let isCancelled = false;

        const interval = setInterval(async () => {
            if (isCancelled) return;
            if (typeof document !== 'undefined' && document.hidden) {
                return;
            }

            try {
                const currentToken = localStorage.getItem('token');
                if (!currentToken) {
                    clearInterval(interval);
                    navigate('/login');
                    return;
                }

                await fetch(`${API_BASE_URL}/user/${userId}/study-time`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${currentToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ minutes: 1 })
                });
            } catch (error) {
                console.error('Error updating study time:', error);
            }
        }, 60000); 

        return () => {
            isCancelled = true;
            clearInterval(interval);
        };
    }, [navigate, isCourseCompleted]);

    const submitQuizResults = async (lessonId, score) => {
        try {
            const token = localStorage.getItem('token');
            const currentUserId = getCurrentUserId();

            if (!token || !currentUserId) {
                console.error('Missing token or user ID when submitting quiz results');
                return;
            }
            
            const response = await fetch(`${API_BASE_URL}/lessons/${lessonId}/submit-quiz`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: currentUserId,
                    answers: quizAnswers,
                    score: score
                })
            });

            try {
                const data = await response.json();

                if (lessonId) {
                    setCompletedQuizLessons(prev => ({
                        ...prev,
                        [lessonId]: true
                    }));
                }

                if (data?.courseCompleted) {
                    setIsCourseCompleted(true);
                }
            } catch (parseError) {
            }
        } catch (error) {
            console.error('Error submitting quiz results:', error);
        }
    };

    const markLessonComplete = async (lessonId) => {
        try {
            const token = localStorage.getItem('token');
            const currentUserId = getCurrentUserId();

            if (!token || !currentUserId) {
                console.error('Missing token or user ID when marking lesson complete');
                return;
            }
            
            const response = await fetch(`${API_BASE_URL}/lessons/${lessonId}/complete`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: currentUserId
                })
            });

            try {
                const data = await response.json();
                if (data?.courseCompleted) {
                    setIsCourseCompleted(true);
                }
            } catch (parseError) {
            }
        } catch (error) {
            console.error('Error marking lesson as complete:', error);
        }
    };

    const totalLessons = lessons.length;
    const currentLessonData = lessons[currentLesson - 1];
    const progressPercent = totalLessons > 0 ? (currentLesson / totalLessons) * 100 : 0;

    const handlePrevLesson = () => {
        if (currentLesson > 1) {
            setCurrentLesson(currentLesson - 1);
            setSelectedAnswer(null);
            setCurrentQuestion(0);
            setQuizAnswers({});
            setShowResults(false);
            setQuizCompleted(false);
        }
    };

    const handleNextLesson = async () => {
        if (currentLessonData && currentLessonData.type !== 'Quiz') {
            await markLessonComplete(currentLessonData.id);
        }

        if (currentLesson < totalLessons) {
            setCurrentLesson(currentLesson + 1);
            setSelectedAnswer(null);
            setCurrentQuestion(0);
            setQuizAnswers({});
            setShowResults(false);
            setQuizCompleted(false);
        } else {
            if (isCourseCompleted) {
                navigate('/courses');
            } else {
                const confirmed = window.confirm('Congratulations! You have completed this lesson. Would you like to return to the courses page?');
                if (confirmed) {
                    navigate('/courses');
                }
            }
        }
    };

    const handleSelectAnswer = (answer) => {
        setSelectedAnswer(answer);
    };

    const handlePrevQuestion = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(currentQuestion - 1);
            setSelectedAnswer(quizAnswers[currentQuestion - 1] || null);
        }
    };

    const handleNextQuestion = () => {
        const currentQuiz = currentLessonData?.id ? quizQuestions[currentLessonData.id] : null;
        if (selectedAnswer && currentQuiz) {
            setQuizAnswers({...quizAnswers, [currentQuestion]: selectedAnswer});
            if (currentQuestion < currentQuiz.length - 1) {
                setCurrentQuestion(currentQuestion + 1);
                setSelectedAnswer(quizAnswers[currentQuestion + 1] || null);
            } else {
                setQuizCompleted(true);
            }
        }
    };

    const handleSubmitQuiz = async () => {
        const finalAnswers = {...quizAnswers, [currentQuestion]: selectedAnswer};
        setQuizAnswers(finalAnswers);
        
        const results = calculateResults(finalAnswers);
        
        if (currentLessonData?.id && userData?.id) {
            try {
                await submitQuizResults(currentLessonData.id, results.percentage);
            } catch (error) {
                console.error('Error submitting quiz:', error);
            }
        }
        
        setShowResults(true);
    };

    const handleBackToDashboard = () => {
        navigate('/courses');
    };

    const toggleQuiz = () => {
        const lessonId = currentLessonData?.id;
        const isThisQuizCompleted = lessonId ? !!completedQuizLessons[lessonId] : false;

        if (isCourseCompleted || isThisQuizCompleted) return;

        if (!isQuizMode && lessonId) {
            fetchQuizQuestions(lessonId);
        }
        setIsQuizMode(!isQuizMode);
        setSelectedAnswer(null);
        setCurrentQuestion(0);
        setShowResults(false);
        setQuizCompleted(false);
    };

    const handleLessonClick = async (lessonNumber) => {
        if (currentLessonData && currentLessonData.type !== 'Quiz') {
            await markLessonComplete(currentLessonData.id);
        }

        setCurrentLesson(lessonNumber);
        setSelectedAnswer(null);
        setCurrentQuestion(0);
        setQuizAnswers({});
        setShowResults(false);
        setQuizCompleted(false);
    };

    const calculateResults = (answersToUse = quizAnswers) => {
        const currentQuiz = currentLessonData?.id ? quizQuestions[currentLessonData.id] : null;
        if (!currentQuiz || currentQuiz.length === 0) {
            return { correct: 0, wrong: 0, percentage: 0, details: [] };
        }
        
        let correct = 0;
        const details = currentQuiz.map((q, index) => {
            const userAnswer = answersToUse[index];
            const isCorrect = userAnswer === q.correct;
            if (isCorrect) correct++;
            
            return {
                question: q.question,
                userAnswer: userAnswer || 'Not answered',
                correctAnswer: q.correct,
                isCorrect: isCorrect
            };
        });
        
        const wrong = currentQuiz.length - correct;
        const percentage = Math.round((correct / currentQuiz.length) * 100);
        
        return { correct, wrong, percentage, details };
    };

    const results = calculateResults();

    const currentQuiz = currentLessonData?.id ? quizQuestions[currentLessonData.id] : null;
    const currentQuizQuestion = isQuizMode && currentQuiz ? currentQuiz[currentQuestion] : null;
    const isCurrentQuizCompleted = currentLessonData?.id ? !!completedQuizLessons[currentLessonData.id] : false;

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Loading lesson...</div>;
    }

    if (!courseData || lessons.length === 0) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>No lessons found for this course.</div>;
    }

    return (
        <div className={styles['lesson-page']}>
            <header className={styles['lesson-navbar']}>
                <div className={styles['lesson-logo']}>
                    <div className={styles['lesson-logo-text']}>
                        <h2>TOPCIT</h2>
                        <span>Review Platform</span>
                    </div>
                </div>
                <div className={styles['lesson-progress-section']}>
                    <span className={styles['lesson-progress-title']}>{currentLessonData?.title || 'Lesson'}</span>
                    <div className={styles['lesson-progress-container']}>
                        <div className={styles['lesson-progress-bar']}>
                            <div className={styles['lesson-progress-fill']} style={{ width: `${progressPercent}%` }}></div>
                        </div>
                        <span className={styles['lesson-progress-text']}>{currentLesson} of {totalLessons}</span>
                    </div>
                </div>
                <div className={styles['lesson-navbar-actions']}>
                    <button className={styles['lesson-btn-exit']} onClick={() => navigate('/courses')}>Exit</button>
                </div>
            </header>

            <main className={styles['lesson-main']}>
                <div className={styles['lesson-layout']}>
                    <div className={styles['lesson-sidebar']}>
                        <div className={styles['lesson-course-info']}>
                            <h3>{courseData.title}</h3>
                            <p>{courseData.week}</p>
                        </div>
                        
                        <div className={styles['lesson-navigation']}>
                            {lessons.map((lesson) => (
                                <div 
                                    key={lesson.id}
                                    className={`${styles['lesson-nav-item']} ${currentLesson === lesson.lessonNumber ? styles['active'] : ''}`}
                                    onClick={() => handleLessonClick(lesson.lessonNumber)}
                                >
                                    <div className={styles['lesson-nav-number']}>{lesson.lessonNumber}</div>
                                    <div className={styles['lesson-nav-details']}>
                                        <span className={styles['lesson-nav-name']}>{lesson.title}</span>
                                        <span className={styles['lesson-nav-type']}>{lesson.type}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={styles['lesson-content']}>
                        {!isQuizMode ? (
                            <>
                                <div className={styles['lesson-content-header']}>
                                    <h1>{currentLessonData?.title}</h1>
                                    <span className={styles['lesson-duration']}>{currentLessonData?.duration}</span>
                                </div>
                                
                                <div className={styles['lesson-content-body']}>
                                    {currentLessonData?.content ? (
                                        <div dangerouslySetInnerHTML={{ __html: currentLessonData.content }} />
                                    ) : currentLessonData?.type === 'Quiz' && (isCourseCompleted || isCurrentQuizCompleted) ? (
                                        <p>You have already completed this quiz. You can review your progress on your dashboard and leaderboards.</p>
                                    ) : (
                                        <p>No content available for this lesson.</p>
                                    )}
                                </div>
                                
                                {!isCourseCompleted && currentLessonData?.type !== 'Quiz' && currentQuiz && currentQuiz.length > 0 && (
                                    <div className={styles['lesson-quiz-toggle']}>
                                        <button className={styles['btn-quiz-toggle']} onClick={toggleQuiz}>
                                            Take Practice Quiz
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : showResults ? (
                                                        <div className={styles['lesson-quiz-results']}>
                                <div className={styles['lesson-results-header']}>
                                    <h2>Quiz Results</h2>
                                    <p className={styles['lesson-results-score']}>
                                        You scored {results.percentage}%
                                    </p>
                                </div>

                                <div className={styles['lesson-results-summary']}>
                                    <div className={`${styles['lesson-result-stat']} ${styles['correct']}`}>
                                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <circle cx="12" cy="12" r="10" fill="#10b981"/>
                                            <path d="M8 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                        <span className={styles['stat-value']}>{results.correct}</span>
                                        <span className={styles['stat-label']}>Correct</span>
                                    </div>
                                    <div className={`${styles['lesson-result-stat']} ${styles['wrong']}`}>
                                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <circle cx="12" cy="12" r="10" fill="#ef4444"/>
                                            <path d="M8 8l8 8M16 8l-8 8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                                        </svg>
                                        <span className={styles['stat-value']}>{results.wrong}</span>
                                        <span className={styles['stat-label']}>Wrong</span>
                                    </div>
                                </div>

                                <div className={styles['lesson-results-details']}>
                                    <h3>Answer Review</h3>
                                    {results.details.map((detail, index) => (
                                        <div key={index} className={`${styles['lesson-result-item']} ${detail.isCorrect ? styles['correct'] : styles['wrong']}`}>
                                            <div className={styles['lesson-result-question']}>
                                                <span className={styles['question-number']}>Q{index + 1}:</span>
                                                <span className={styles['question-text']}>{detail.question}</span>
                                            </div>
                                            <div className={styles['lesson-result-answers']}>
                                                {!detail.isCorrect && (
                                                    <div className={`${styles['answer-row']} ${styles['your-answer']} ${styles['wrong']}`}>
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                            <circle cx="12" cy="12" r="10" fill="#ef4444"/>
                                                            <path d="M8 8l8 8M16 8l-8 8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                                                        </svg>
                                                        <span className={styles['answer-label']}>Your answer:</span>
                                                        <span className={styles['answer-text']}>{detail.userAnswer}</span>
                                                    </div>
                                                )}
                                                <div className={`${styles['answer-row']} ${styles['correct-answer']} ${detail.isCorrect ? styles['correct'] : ''}`}>
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <circle cx="12" cy="12" r="10" fill="#10b981"/>
                                                        <path d="M8 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                    </svg>
                                                    <span className={styles['answer-label']}>{detail.isCorrect ? 'Your answer:' : 'Correct answer:'}</span>
                                                    <span className={styles['answer-text']}>{detail.correctAnswer}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className={styles['lesson-results-actions']}>
                                    <button className={styles['lesson-btn-primary']} onClick={handleNextLesson}>
                                        {currentLesson === totalLessons
                                            ? (isCourseCompleted ? 'Back home' : 'Complete Lesson')
                                            : 'Next Lesson'}
                                    </button>
                                </div>
                            </div>
                        ) : (
                                                        <div className={styles['lesson-quiz-container']}>
                                <div className={styles['lesson-quiz-header']}>
                                    <h2>Quiz Time!</h2>
                                    <div className={styles['lesson-quiz-progress']}>
                                        <span>Question {currentQuestion + 1} of {currentQuiz?.length || 0}</span>
                                    </div>
                                </div>

                                {currentQuizQuestion && (
                                    <div className={styles['lesson-quiz-question']}>
                                        <h3 className={styles['lesson-question-text']}>{currentQuizQuestion.question}</h3>
                                        <div className={styles['lesson-quiz-options']}>
                                            {currentQuizQuestion.options.map((option, index) => (
                                                <div 
                                                    key={index}
                                                    className={`${styles['lesson-quiz-option']} ${selectedAnswer === option ? styles['selected'] : ''}`}
                                                    onClick={() => handleSelectAnswer(option)}
                                                >
                                                    <div className={styles['option-radio']}>
                                                        {selectedAnswer === option && <div className={styles['option-radio-selected']}></div>}
                                                    </div>
                                                    <span className={styles['option-text']}>{option}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className={styles['lesson-quiz-navigation']}>
                                    <button 
                                        className={styles['lesson-btn-secondary']}
                                        onClick={handlePrevQuestion}
                                        disabled={currentQuestion === 0}
                                    >
                                        Previous Question
                                    </button>
                                    
                                    {!quizCompleted ? (
                                        <button 
                                            className={styles['lesson-btn-primary']}
                                            onClick={handleNextQuestion}
                                            disabled={!selectedAnswer}
                                        >
                                            {currentQuestion === (currentQuiz?.length || 0) - 1 ? 'Finish Quiz' : 'Next Question'}
                                        </button>
                                    ) : (
                                        <button 
                                            className={styles['lesson-btn-primary']}
                                            onClick={handleSubmitQuiz}
                                        >
                                            Submit Quiz
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {!isQuizMode && !showResults && (
                            <div className={styles['lesson-content-footer']}>
                                <button 
                                    className={styles['lesson-btn-secondary']} 
                                    onClick={handlePrevLesson}
                                    disabled={currentLesson === 1}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <polyline points="15,18 9,12 15,6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                    Previous
                                </button>
                                
                                <button className={styles['lesson-btn-primary']} onClick={handleNextLesson}>
                                    {currentLesson === totalLessons
                                        ? (isCourseCompleted ? 'Back home' : 'Complete')
                                        : 'Next'}
                                    {currentLesson < totalLessons && (
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <polyline points="9,18 15,12 9,6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Lesson;
