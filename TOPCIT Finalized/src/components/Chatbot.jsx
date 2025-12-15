import { useState, useEffect, useRef } from 'react';
import styles from './Chatbot.module.css';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: 1,
            text: "Hi! I'm your TOPCIT Study Assistant. How can I help you today?",
            sender: 'bot',
            timestamp: new Date()
        }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const [currentStep, setCurrentStep] = useState('root');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const toggleChat = () => {
        setIsOpen(!isOpen);
    };

    const getOptionsForStep = (step) => {
        switch (step) {
            case 'course-level':
                return [
                    { key: 'course-beginner', text: 'I am a beginner', icon: '🌱' },
                    { key: 'course-intermediate', text: 'I am intermediate', icon: '📘' },
                    { key: 'course-advanced', text: 'I am advanced', icon: '🚀' },
                    { key: 'back-root', text: 'Back to main menu', icon: '⬅️' }
                ];
            case 'exam-detail':
                return [
                    { key: 'exam-structure', text: 'Exam structure & sections', icon: '📚' },
                    { key: 'exam-scoring', text: 'How is TOPCIT scored?', icon: '📈' },
                    { key: 'exam-prep', text: 'How should I prepare?', icon: '🧠' },
                    { key: 'back-root', text: 'Back to main menu', icon: '⬅️' }
                ];
            case 'study-tips':
                return [
                    { key: 'tips-daily', text: 'Build a daily routine', icon: '📅' },
                    { key: 'tips-active', text: 'Active recall & practice', icon: '🧠' },
                    { key: 'tips-time', text: 'Managing study time', icon: '⏱️' },
                    { key: 'back-root', text: 'Back to main menu', icon: '⬅️' }
                ];
            case 'progress-detail':
                return [
                    { key: 'progress-dashboard', text: 'Dashboard & streaks', icon: '🔥' },
                    { key: 'progress-leaderboard', text: 'Leaderboards & rank', icon: '🏆' },
                    { key: 'progress-points', text: 'How do I earn points?', icon: '⭐' },
                    { key: 'back-root', text: 'Back to main menu', icon: '⬅️' }
                ];
            case 'root':
            default:
                return [
                    { key: 'course', text: 'Recommend a course', icon: '📚' },
                    { key: 'exam', text: 'TOPCIT exam info', icon: '📝' },
                    { key: 'study', text: 'Study tips', icon: '💡' },
                    { key: 'progress', text: 'Check my progress', icon: '📊' },
                    { key: 'leaderboard', text: 'Explain leaderboards & streaks', icon: '🏆' }
                ];
        }
    };

    const [quickOptions, setQuickOptions] = useState(getOptionsForStep('root'));

    const generateBotResponse = (key) => {
        switch (key) {
            case 'course':
                return {
                    text: "Great! Let's find the right course. Are you a beginner, intermediate, or advanced learner?",
                    nextStep: 'course-level'
                };
            case 'course-beginner':
                return {
                    text: "For beginners, start with IT Fundamentals to build a solid base, then try Web Development (HTML/CSS/JS basics).",
                    nextStep: 'root'
                };
            case 'course-intermediate':
                return {
                    text: "For intermediate learners, Programming Logic & Design and Database Management are great next steps to deepen your problem-solving skills.",
                    nextStep: 'root'
                };
            case 'course-advanced':
                return {
                    text: "For advanced learners, focus on Software Engineering and Network Security to prepare for higher TOPCIT levels.",
                    nextStep: 'root'
                };
            case 'exam':
                return {
                    text: "TOPCIT evaluates practical IT competence across multiple areas. What would you like to know about the exam?",
                    nextStep: 'exam-detail'
                };
            case 'exam-structure':
                return {
                    text: "The TOPCIT exam is typically divided into sections like Technology Management, Strategy, Development, Quality, Security, and Data. Each section mixes theory and scenario-based questions.",
                    nextStep: 'exam-detail'
                };
            case 'exam-scoring':
                return {
                    text: "TOPCIT scoring focuses on your overall competence, not just raw knowledge. Consistent performance across sections matters more than perfect scores in a single area.",
                    nextStep: 'exam-detail'
                };
            case 'exam-prep':
                return {
                    text: "Prepare by understanding core concepts, doing lots of practice questions, and simulating timed exams using the Practice Tests in this platform.",
                    nextStep: 'exam-detail'
                };
            case 'study':
                return {
                    text: "Nice! Good study habits matter more than long hours. What kind of help do you want?",
                    nextStep: 'study-tips'
                };
            case 'tips-daily':
                return {
                    text: "Aim for at least 20–40 focused minutes a day. Use your Dashboard streak calendar to keep yourself accountable.",
                    nextStep: 'study-tips'
                };
            case 'tips-active':
                return {
                    text: "Use active recall: answer quiz questions without looking, then review explanations. Practice Tests are perfect for this.",
                    nextStep: 'study-tips'
                };
            case 'tips-time':
                return {
                    text: "Break your study into short sessions (Pomodoro style), and focus on one course at a time to avoid overload.",
                    nextStep: 'study-tips'
                };
            case 'progress':
                return {
                    text: "Your Dashboard, streak calendar, and Leaderboards help you track progress. What would you like to understand better?",
                    nextStep: 'progress-detail'
                };
            case 'progress-dashboard':
                return {
                    text: "The Dashboard shows your minutes learned today, streak, and recently active courses. Click on a day in the calendar to see how long you studied.",
                    nextStep: 'progress-detail'
                };
            case 'progress-leaderboard':
                return {
                    text: "Leaderboards rank you by total points, streak, and study time. Finish lessons and score well on quizzes to climb the ranks.",
                    nextStep: 'progress-detail'
                };
            case 'progress-points':
                return {
                    text: "You earn points mainly from quizzes. Each quiz gives points based on your score, but you can't farm extra points by retaking completed quizzes.",
                    nextStep: 'progress-detail'
                };
            case 'leaderboard':
                return {
                    text: "Leaderboards compare your total points and streak with other learners. Study consistently and complete courses to keep moving up!",
                    nextStep: 'root'
                };
            case 'back-root':
                return {
                    text: "No problem. What would you like to explore next?",
                    nextStep: 'root'
                };
            default:
                return {
                    text: "I can help with course recommendations, exam info, study tips, and tracking your progress. Pick a question above to continue.",
                    nextStep: 'root'
                };
        }
    };

    const handleQuickAction = (action) => {
        const userMessage = {
            id: messages.length + 1,
            text: action.text,
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setIsTyping(true);

        setTimeout(() => {
            const { text, nextStep } = generateBotResponse(action.key);
            setMessages(prev => [...prev, {
                id: prev.length + 1,
                text,
                sender: 'bot',
                timestamp: new Date()
            }]);
            setIsTyping(false);
            const stepToUse = nextStep || 'root';
            setCurrentStep(stepToUse);
            setQuickOptions(getOptionsForStep(stepToUse));
        }, 600);
    };

    return (
        <>
            <button className={`${styles['chatbot-toggle']} ${isOpen ? styles['open'] : ''}`} onClick={toggleChat}>
                {isOpen ? (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                ) : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                )}
            </button>

            {isOpen && (
                <div className={styles['chatbot-container']}>
                    <div className={styles['chatbot-header']}>
                        <div className={styles['chatbot-header-info']}>
                            <div className={styles['chatbot-avatar']}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="12" cy="12" r="10" fill="#2563eb"/>
                                    <path d="M8 14s1.5 2 4 2 4-2 4-2" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                                    <circle cx="9" cy="9" r="1" fill="white"/>
                                    <circle cx="15" cy="9" r="1" fill="white"/>
                                </svg>
                            </div>
                            <div className={styles['chatbot-status']}>
                                <h4>TOPCIT Assistant</h4>
                                <span className={styles['status-online']}>Online</span>
                            </div>
                        </div>
                        <button className={styles['chatbot-minimize']} onClick={toggleChat}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M19 9l-7 7-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </button>
                    </div>

                    <div className={styles['chatbot-messages']}>
                        {messages.map((message) => (
                            <div key={message.id} className={`${styles['chat-message']} ${styles[message.sender]}`}>
                                {message.sender === 'bot' && (
                                    <div className={styles['message-avatar']}>
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <circle cx="12" cy="12" r="10" fill="#2563eb"/>
                                            <path d="M8 14s1.5 2 4 2 4-2 4-2" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                                            <circle cx="9" cy="9" r="1" fill="white"/>
                                            <circle cx="15" cy="9" r="1" fill="white"/>
                                        </svg>
                                    </div>
                                )}
                                <div className={styles['message-content']}>
                                    <p>{message.text}</p>
                                    <span className={styles['message-time']}>
                                        {message.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        ))}
                        
                        {isTyping && (
                            <div className={`${styles['chat-message']} ${styles['bot']}`}>
                                <div className={styles['message-avatar']}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <circle cx="12" cy="12" r="10" fill="#2563eb"/>
                                        <path d="M8 14s1.5 2 4 2 4-2 4-2" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                                        <circle cx="9" cy="9" r="1" fill="white"/>
                                        <circle cx="15" cy="9" r="1" fill="white"/>
                                    </svg>
                                </div>
                                <div className={`${styles['message-content']} ${styles['typing']}`}>
                                    <div className={styles['typing-indicator']}>
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        <div ref={messagesEndRef} />
                    </div>

                    {quickOptions.length > 0 && (
                        <div className={styles['chatbot-quick-actions']}>
                            {quickOptions.map((action) => (
                                <button
                                    key={action.key}
                                    className={styles['quick-action-btn']}
                                    onClick={() => handleQuickAction(action)}
                                >
                                    <span className={styles['action-icon']}>{action.icon}</span>
                                    <span className={styles['action-text']}>{action.text}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    <form className={styles['chatbot-input']} onSubmit={(e) => e.preventDefault()}>
                        <input
                            type="text"
                            value=""
                            readOnly
                            placeholder="Choose a question above to continue"
                            className={styles['chat-input-field']}
                        />
                        <button type="submit" className={styles['chat-send-btn']} disabled>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </button>
                    </form>
                </div>
            )}
        </>
    );
};

export default Chatbot;
