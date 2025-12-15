const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'topcit_platform',
    port: process.env.DB_PORT || 3306
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

app.get('/', (req, res) => {
    res.json({ message: 'TOPCIT Review Platform API' });
});

app.post('/api/signup', async (req, res) => {
    try {
        const { firstName, lastName, email, password, studyLevel } = req.body;

        if (!firstName || !lastName || !email || !password || !studyLevel) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide all required fields' 
            });
        }

        db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Database error' 
                });
            }

            if (results.length > 0) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Email already registered' 
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = {
                first_name: firstName,
                last_name: lastName,
                email: email,
                password: hashedPassword,
                study_level: studyLevel,
                points: 0,
                streak: 0,
                courses_completed: 0,
                study_time: 0
            };

            db.query('INSERT INTO users SET ?', newUser, (err, result) => {
                if (err) {
                    console.error('Error inserting user:', err);
                    return res.status(500).json({ 
                        success: false, 
                        message: 'Error creating user' 
                    });
                }

                const token = jwt.sign(
                    { id: result.insertId, email: email },
                    process.env.JWT_SECRET,
                    { expiresIn: '7d' }
                );

                res.status(201).json({
                    success: true,
                    message: 'User created successfully',
                    token: token,
                    user: {
                        id: result.insertId,
                        firstName: firstName,
                        lastName: lastName,
                        email: email,
                        studyLevel: studyLevel,
                        points: 0,
                        streak: 0,
                        coursesCompleted: 0,
                        studyTime: 0
                    }
                });
            });
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide email and password' 
            });
        }

        db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Database error' 
                });
            }

            if (results.length === 0) {
                return res.status(401).json({ 
                    success: false, 
                    message: 'Invalid email or password' 
                });
            }

            const user = results[0];

            const isPasswordValid = await bcrypt.compare(password, user.password);

            if (!isPasswordValid) {
                return res.status(401).json({ 
                    success: false, 
                    message: 'Invalid email or password' 
                });
            }

            const token = jwt.sign(
                { id: user.id, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: '7d' }
            );

            res.status(200).json({
                success: true,
                message: 'Login successful',
                token: token,
                user: {
                    id: user.id,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    email: user.email,
                    studyLevel: user.study_level,
                    points: user.points,
                    streak: user.streak,
                    coursesCompleted: user.courses_completed,
                    studyTime: user.study_time
                }
            });
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.get('/api/user/:userId/profile', async (req, res) => {
    try {
        const { userId } = req.params;

        const query = `
            SELECT id, first_name, last_name, email, study_level, points, streak, courses_completed, study_time
            FROM users
            WHERE id = ?
        `;

        db.query(query, [userId], (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching user profile'
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const user = results[0];

            res.status(200).json({
                success: true,
                user: {
                    id: user.id,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    email: user.email,
                    studyLevel: user.study_level,
                    points: user.points,
                    streak: user.streak,
                    coursesCompleted: user.courses_completed,
                    studyTime: user.study_time
                }
            });
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

app.put('/api/user/:userId/profile', async (req, res) => {
    try {
        const { userId } = req.params;
        const { firstName, lastName, studyLevel } = req.body;

        const updateQuery = `
            UPDATE users
            SET first_name = ?,
                last_name = ?,
                study_level = ?
            WHERE id = ?
        `;

        db.query(updateQuery, [firstName, lastName, studyLevel, userId], (err, result) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error updating user profile'
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const selectQuery = `
                SELECT id, first_name, last_name, email, study_level, points, streak, courses_completed, study_time
                FROM users
                WHERE id = ?
            `;

            db.query(selectQuery, [userId], (err, results) => {
                if (err || results.length === 0) {
                    console.error('Database error:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Error fetching updated profile'
                    });
                }

                const user = results[0];

                res.status(200).json({
                    success: true,
                    message: 'Profile updated successfully',
                    user: {
                        id: user.id,
                        firstName: user.first_name,
                        lastName: user.last_name,
                        email: user.email,
                        studyLevel: user.study_level,
                        points: user.points,
                        streak: user.streak,
                        coursesCompleted: user.courses_completed,
                        studyTime: user.study_time
                    }
                });
            });
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

app.post('/api/user/:userId/change-password', async (req, res) => {
    try {
        const { userId } = req.params;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please provide current and new password'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 8 characters long'
            });
        }

        db.query('SELECT id, password FROM users WHERE id = ?', [userId], async (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const user = results[0];

            const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
            if (!isCurrentValid) {
                return res.status(400).json({
                    success: false,
                    message: 'Current password is incorrect'
                });
            }

            const newHashed = await bcrypt.hash(newPassword, 10);

            db.query('UPDATE users SET password = ? WHERE id = ?', [newHashed, userId], (updateErr) => {
                if (updateErr) {
                    console.error('Error updating password:', updateErr);
                    return res.status(500).json({
                        success: false,
                        message: 'Error updating password'
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: 'Password updated successfully'
                });
            });
        });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

app.delete('/api/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        db.query('SELECT id FROM users WHERE id = ?', [userId], (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            db.query('DELETE FROM users WHERE id = ?', [userId], (deleteErr) => {
                if (deleteErr) {
                    console.error('Error deleting user:', deleteErr);
                    return res.status(500).json({
                        success: false,
                        message: 'Error deleting account'
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: 'Account deleted successfully'
                });
            });
        });
    } catch (error) {
        console.error('Delete account error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

app.post('/api/user/:userId/study-time', async (req, res) => {
    try {
        const { userId } = req.params;
        const { minutes } = req.body;

        const delta = parseInt(minutes, 10) || 0;
        if (delta <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Minutes must be a positive number'
            });
        }

        const updateUserQuery = 'UPDATE users SET study_time = study_time + ? WHERE id = ?';

        db.query(updateUserQuery, [delta, userId], (err, result) => {
            if (err) {
                console.error('Database error (users.study_time):', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error updating study time'
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const dailyQuery = `
                INSERT INTO user_daily_study (user_id, study_date, minutes)
                VALUES (?, CURDATE(), ?)
                ON DUPLICATE KEY UPDATE minutes = minutes + VALUES(minutes)
            `;

            db.query(dailyQuery, [userId, delta], (dailyErr) => {
                if (dailyErr) {
                    console.error('Database error (user_daily_study):', dailyErr);
                    return res.status(500).json({
                        success: false,
                        message: 'Error updating daily study time'
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: 'Study time updated successfully'
                });
            });
        });
    } catch (error) {
        console.error('Update study time error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

app.get('/api/user/:userId/settings', async (req, res) => {
    try {
        const { userId } = req.params;

        const query = `
            SELECT email_notifications, study_reminders, weekly_report, dark_mode, language, timezone
            FROM user_settings
            WHERE user_id = ?
        `;

        db.query(query, [userId], (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching user settings'
                });
            }

            if (results.length === 0) {
                return res.status(200).json({
                    success: true,
                    settings: {
                        emailNotifications: true,
                        studyReminders: true,
                        weeklyReport: false,
                        darkMode: false,
                        language: 'en',
                        timezone: 'Asia/Manila'
                    }
                });
            }

            const row = results[0];

            res.status(200).json({
                success: true,
                settings: {
                    emailNotifications: !!row.email_notifications,
                    studyReminders: !!row.study_reminders,
                    weeklyReport: !!row.weekly_report,
                    darkMode: !!row.dark_mode,
                    language: row.language || 'en',
                    timezone: row.timezone || 'Asia/Manila'
                }
            });
        });
    } catch (error) {
        console.error('Get settings error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

app.put('/api/user/:userId/settings', async (req, res) => {
    try {
        const { userId } = req.params;
        const {
            emailNotifications = true,
            studyReminders = true,
            weeklyReport = false,
            darkMode = false,
            language = 'en',
            timezone = 'Asia/Manila'
        } = req.body;

        const upsertQuery = `
            INSERT INTO user_settings (
                user_id,
                email_notifications,
                study_reminders,
                weekly_report,
                dark_mode,
                language,
                timezone
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                email_notifications = VALUES(email_notifications),
                study_reminders = VALUES(study_reminders),
                weekly_report = VALUES(weekly_report),
                dark_mode = VALUES(dark_mode),
                language = VALUES(language),
                timezone = VALUES(timezone)
        `;

        db.query(
            upsertQuery,
            [
                userId,
                emailNotifications,
                studyReminders,
                weeklyReport,
                darkMode,
                language,
                timezone
            ],
            (err) => {
                if (err) {
                    console.error('Database error:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Error updating user settings'
                    });
                }

                res.status(200).json({
                    success: true,
                    message: 'Settings updated successfully',
                    settings: {
                        emailNotifications,
                        studyReminders,
                        weeklyReport,
                        darkMode,
                        language,
                        timezone
                    }
                });
            }
        );
    } catch (error) {
        console.error('Update settings error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

app.get('/api/leaderboards', async (req, res) => {
    try {
        const { type = 'overall' } = req.query;

        let query = '';
        let orderBy = '';

        switch (type) {
            case 'weekly':
                orderBy = 'ORDER BY u.points DESC, u.created_at DESC';
                break;
            case 'courses':
                orderBy = 'ORDER BY u.courses_completed DESC, u.points DESC';
                break;
            case 'practice':
                orderBy = 'ORDER BY u.points DESC, u.courses_completed DESC';
                break;
            case 'overall':
            default:
                orderBy = 'ORDER BY u.points DESC, u.streak DESC';
                break;
        }

        query = `
            SELECT 
                u.id,
                u.first_name,
                u.last_name,
                u.email,
                u.points,
                u.streak,
                u.courses_completed,
                u.study_time,
                u.study_level
            FROM users u
            ${orderBy}
            LIMIT 50
        `;

        db.query(query, (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error fetching leaderboards' 
                });
            }

            const leaderboardData = results.map((user, index) => ({
                rank: index + 1,
                id: user.id,
                name: `${user.first_name} ${user.last_name}`,
                firstName: user.first_name,
                lastName: user.last_name,
                email: user.email,
                points: user.points,
                streak: user.streak,
                coursesCompleted: user.courses_completed,
                studyTime: user.study_time,
                studyLevel: user.study_level,
                progress: Math.min(Math.round((user.courses_completed / 10) * 100), 100),
                avatar: user.first_name.charAt(0).toUpperCase()
            }));

            const top3 = leaderboardData.slice(0, 3);
            const podium = {
                first: top3[0] || null,
                second: top3[1] || null,
                third: top3[2] || null
            };

            res.status(200).json({
                success: true,
                type: type,
                podium: podium,
                rankings: leaderboardData
            });
        });
    } catch (error) {
        console.error('Leaderboards error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.get('/api/courses', async (req, res) => {
    try {
        const { category } = req.query;
        
        let query = 'SELECT * FROM courses WHERE is_active = TRUE';
        let params = [];
        
        if (category && category !== 'all') {
            query += ' AND category = ?';
            params.push(category);
        }
        
        query += ' ORDER BY category, level';
        
        db.query(query, params, (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error fetching courses' 
                });
            }

            const courses = results.map(course => ({
                id: course.slug,
                slug: course.slug,
                title: course.title,
                description: course.description,
                category: course.category,
                level: course.level,
                duration: course.duration,
                lessons: `${course.lessons_count} lessons`,
                lessonsCount: course.lessons_count,
                iconType: course.icon_type
            }));

            res.status(200).json({
                success: true,
                courses: courses
            });
        });
    } catch (error) {
        console.error('Courses error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.get('/api/user/:userId/courses', async (req, res) => {
    try {
        const { userId } = req.params;

        const query = `
            SELECT 
                c.*,
                uc.progress,
                uc.completed,
                uc.started_at,
                uc.completed_at,
                uc.last_accessed
            FROM courses c
            LEFT JOIN user_courses uc ON c.id = uc.course_id AND uc.user_id = ?
            WHERE c.is_active = TRUE
            ORDER BY c.category, c.level
        `;

        db.query(query, [userId], (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error fetching user courses' 
                });
            }

            const courses = results.map(course => ({
                id: course.slug,
                slug: course.slug,
                title: course.title,
                description: course.description,
                category: course.category,
                level: course.level,
                duration: course.duration,
                lessons: `${course.lessons_count} lessons`,
                lessonsCount: course.lessons_count,
                iconType: course.icon_type,
                progress: course.progress || 0,
                completed: course.completed || false,
                startedAt: course.started_at,
                completedAt: course.completed_at,
                lastAccessed: course.last_accessed
            }));

            res.status(200).json({
                success: true,
                courses: courses
            });
        });
    } catch (error) {
        console.error('User courses error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.get('/api/courses/:courseSlug/lessons', async (req, res) => {
    try {
        const { courseSlug } = req.params;
        const userId = req.query.userId ? parseInt(req.query.userId, 10) : null;

        db.query('SELECT * FROM courses WHERE slug = ? AND is_active = TRUE', [courseSlug], (err, courseResults) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error fetching course' 
                });
            }

            if (courseResults.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Course not found' 
                });
            }

            const course = courseResults[0];

            const lessonsQuery = `
                SELECT 
                    l.*,
                    ulp.completed AS user_completed,
                    ulp.quiz_score
                FROM lessons l
                LEFT JOIN user_lesson_progress ulp
                    ON ulp.lesson_id = l.id AND ulp.user_id = ?
                WHERE l.course_id = ? AND l.is_active = TRUE
                ORDER BY l.lesson_number
            `;

            db.query(lessonsQuery, [userId, course.id], (err, lessonResults) => {
                if (err) {
                    console.error('Database error:', err);
                    return res.status(500).json({ 
                        success: false, 
                        message: 'Error fetching lessons' 
                    });
                }

                const lessons = lessonResults.map(lesson => ({
                    id: lesson.id,
                    lessonNumber: lesson.lesson_number,
                    title: lesson.title,
                    type: lesson.type,
                    duration: lesson.duration,
                    content: lesson.content,
                    weekNumber: lesson.week_number,
                    weekTitle: lesson.week_title,
                    completed: !!lesson.user_completed,
                    quizCompleted: lesson.type === 'Quiz' && lesson.quiz_score !== null
                }));

                res.status(200).json({
                    success: true,
                    course: {
                        id: course.id,
                        slug: course.slug,
                        title: course.title,
                        description: course.description
                    },
                    lessons: lessons,
                    totalLessons: lessons.length
                });
            });
        });
    } catch (error) {
        console.error('Course lessons error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.get('/api/lessons/:lessonId/quiz', async (req, res) => {
    try {
        const { lessonId } = req.params;

        const query = `
            SELECT * FROM quiz_questions 
            WHERE lesson_id = ?
            ORDER BY question_number
        `;

        db.query(query, [lessonId], (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error fetching quiz questions' 
                });
            }

            const questions = results.map(q => {
                const questionType = q.question_type || 'MCQ';
                let options;
                let correct;

                if (questionType === 'TRUE_FALSE') {
                    const trueLabel = q.option_a || 'True';
                    const falseLabel = q.option_b || 'False';
                    options = [trueLabel, falseLabel];

                    if (q.correct_answer === 'A') {
                        correct = trueLabel;
                    } else if (q.correct_answer === 'B') {
                        correct = falseLabel;
                    } else {
                        correct = trueLabel;
                    }
                } else {
                    options = [
                        `A) ${q.option_a}`,
                        `B) ${q.option_b}`,
                        `C) ${q.option_c}`,
                        `D) ${q.option_d}`
                    ];
                    correct = `${q.correct_answer}) ${q[`option_${q.correct_answer.toLowerCase()}`]}`;
                }

                return {
                    id: q.id,
                    questionNumber: q.question_number,
                    question: q.question_text,
                    options,
                    correct,
                    correctAnswer: q.correct_answer,
                    explanation: q.explanation,
                    type: questionType
                };
            });

            res.status(200).json({
                success: true,
                questions: questions
            });
        });
    } catch (error) {
        console.error('Quiz questions error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.post('/api/lessons/:lessonId/complete', async (req, res) => {
    try {
        const { lessonId } = req.params;
        const { userId } = req.body;

        const query = `
            INSERT INTO user_lesson_progress (user_id, lesson_id, completed, completed_at)
            VALUES (?, ?, TRUE, NOW())
            ON DUPLICATE KEY UPDATE 
                completed = TRUE,
                completed_at = NOW()
        `;

        db.query(query, [userId, lessonId], (err, result) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error marking lesson as completed' 
                });
            }

            const checkCompletionQuery = `
                SELECT 
                    l.course_id,
                    COUNT(DISTINCT l.id) as total_lessons,
                    COUNT(DISTINCT ulp.lesson_id) as completed_lessons
                FROM lessons l
                LEFT JOIN user_lesson_progress ulp ON l.id = ulp.lesson_id 
                    AND ulp.user_id = ? AND ulp.completed = TRUE
                WHERE l.course_id = (SELECT course_id FROM lessons WHERE id = ?)
                GROUP BY l.course_id
            `;

            db.query(checkCompletionQuery, [userId, lessonId], (err, completionResults) => {
                if (err) {
                    console.error('Error checking completion:', err);
                    return res.status(200).json({
                        success: true,
                        message: 'Lesson marked as completed'
                    });
                }

                if (completionResults.length > 0) {
                    const { course_id, total_lessons, completed_lessons } = completionResults[0];
                    const progress = Math.round((completed_lessons / total_lessons) * 100);

                    const updateCourseQuery = `
                        INSERT INTO user_courses (user_id, course_id, progress, completed, completed_at)
                        VALUES (?, ?, ?, ?, ?)
                        ON DUPLICATE KEY UPDATE 
                            progress = ?,
                            completed = ?,
                            completed_at = IF(? = TRUE, NOW(), completed_at)
                    `;

                    const isCompleted = completed_lessons >= total_lessons;
                    const completedAt = isCompleted ? new Date() : null;

                    db.query(updateCourseQuery, [
                        userId, course_id, progress, isCompleted, completedAt,
                        progress, isCompleted, isCompleted
                    ], (err) => {
                        if (err) {
                            console.error('Error updating course progress:', err);
                        }

                        if (isCompleted) {
                            const updateUserQuery = `
                                UPDATE users 
                                SET courses_completed = (
                                    SELECT COUNT(*) FROM user_courses WHERE user_id = ? AND completed = TRUE
                                )
                                WHERE id = ?
                            `;
                            db.query(updateUserQuery, [userId, userId], (err) => {
                                if (err) {
                                    console.error('Error updating user courses_completed:', err);
                                }
                            });
                        }

                        res.status(200).json({
                            success: true,
                            message: 'Lesson marked as completed',
                            courseProgress: progress,
                            courseCompleted: isCompleted
                        });
                    });
                } else {
                    res.status(200).json({
                        success: true,
                        message: 'Lesson marked as completed'
                    });
                }
            });
        });
    } catch (error) {
        console.error('Complete lesson error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.post('/api/lessons/:lessonId/submit-quiz', async (req, res) => {
    try {
        const { lessonId } = req.params;
        const { userId, answers, score } = req.body;
        const existingQuery = `
            SELECT completed, quiz_score 
            FROM user_lesson_progress
            WHERE user_id = ? AND lesson_id = ?
            LIMIT 1
        `;

        db.query(existingQuery, [userId, lessonId], (existingErr, existingRows) => {
            if (existingErr) {
                console.error('Database error (check existing quiz):', existingErr);
                return res.status(500).json({
                    success: false,
                    message: 'Error checking existing quiz results'
                });
            }

            const alreadyCompleted =
                existingRows.length > 0 &&
                existingRows[0].completed === 1 &&
                existingRows[0].quiz_score !== null;

            if (alreadyCompleted) {
                return res.status(200).json({
                    success: true,
                    message: 'Quiz already completed',
                    score: existingRows[0].quiz_score,
                    alreadyCompleted: true
                });
            }

            const upsertQuery = `
                INSERT INTO user_lesson_progress (user_id, lesson_id, completed, quiz_score, completed_at)
                VALUES (?, ?, TRUE, ?, NOW())
                ON DUPLICATE KEY UPDATE 
                    completed = TRUE,
                    quiz_score = ?,
                    completed_at = NOW()
            `;

            db.query(upsertQuery, [userId, lessonId, score, score], (err) => {
                if (err) {
                    console.error('Database error (save quiz):', err);
                    return res.status(500).json({ 
                        success: false, 
                        message: 'Error saving quiz results' 
                    });
                }

                const pointsToAdd = Number.isFinite(score) ? score : 0;
                const updatePointsQuery = 'UPDATE users SET points = points + ? WHERE id = ?';

                db.query(updatePointsQuery, [pointsToAdd, userId], (pointsErr) => {
                    if (pointsErr) {
                        console.error('Error updating user points from quiz:', pointsErr);
                    }

                    const checkCompletionQuery = `
                        SELECT 
                            l.course_id,
                            COUNT(DISTINCT l.id) as total_lessons,
                            COUNT(DISTINCT ulp.lesson_id) as completed_lessons
                        FROM lessons l
                        LEFT JOIN user_lesson_progress ulp ON l.id = ulp.lesson_id 
                            AND ulp.user_id = ? AND ulp.completed = TRUE
                        WHERE l.course_id = (SELECT course_id FROM lessons WHERE id = ?)
                        GROUP BY l.course_id
                    `;

                    db.query(checkCompletionQuery, [userId, lessonId], (completionErr, completionResults) => {
                        if (completionErr) {
                            console.error('Error checking completion:', completionErr);
                            return res.status(200).json({
                                success: true,
                                message: 'Quiz results saved successfully',
                                score: score,
                                pointsAwarded: pointsToAdd
                            });
                        }

                        if (completionResults.length > 0) {
                            const { course_id, total_lessons, completed_lessons } = completionResults[0];
                            const progress = Math.round((completed_lessons / total_lessons) * 100);

                            const updateCourseQuery = `
                                INSERT INTO user_courses (user_id, course_id, progress, completed, completed_at)
                                VALUES (?, ?, ?, ?, ?)
                                ON DUPLICATE KEY UPDATE 
                                    progress = ?,
                                    completed = ?,
                                    completed_at = IF(? = TRUE, NOW(), completed_at)
                            `;

                            const isCompleted = completed_lessons >= total_lessons;
                            const completedAt = isCompleted ? new Date() : null;

                            db.query(updateCourseQuery, [
                                userId, course_id, progress, isCompleted, completedAt,
                                progress, isCompleted, isCompleted
                            ], (updateCourseErr) => {
                                if (updateCourseErr) {
                                    console.error('Error updating course progress:', updateCourseErr);
                                }

                                if (isCompleted) {
                                    const updateUserQuery = `
                                        UPDATE users 
                                        SET courses_completed = (
                                            SELECT COUNT(*) FROM user_courses WHERE user_id = ? AND completed = TRUE
                                        )
                                        WHERE id = ?
                                    `;
                                    db.query(updateUserQuery, [userId, userId], (updateUserErr) => {
                                        if (updateUserErr) {
                                            console.error('Error updating user courses_completed:', updateUserErr);
                                        }
                                    });
                                }

                                res.status(200).json({
                                    success: true,
                                    message: 'Quiz results saved successfully',
                                    score: score,
                                    pointsAwarded: pointsToAdd,
                                    courseProgress: progress,
                                    courseCompleted: isCompleted
                                });
                            });
                        } else {
                            res.status(200).json({
                                success: true,
                                message: 'Quiz results saved successfully',
                                score: score,
                                pointsAwarded: pointsToAdd
                            });
                        }
                    });
                });
            });
        });
    } catch (error) {
        console.error('Submit quiz error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.get('/api/user/:userId/courses', async (req, res) => {
    try {
        const { userId } = req.params;

        const query = `
            SELECT 
                c.*,
                uc.progress,
                uc.completed,
                uc.started_at,
                uc.completed_at,
                uc.last_accessed
            FROM courses c
            LEFT JOIN user_courses uc ON c.id = uc.course_id AND uc.user_id = ?
            WHERE c.is_active = TRUE
            ORDER BY c.category, c.level
        `;

        db.query(query, [userId], (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error fetching user courses' 
                });
            }

            const courses = results.map(course => ({
                id: course.slug,
                slug: course.slug,
                title: course.title,
                description: course.description,
                category: course.category,
                level: course.level,
                duration: course.duration,
                lessons: `${course.lessons_count} lessons`,
                lessonsCount: course.lessons_count,
                iconType: course.icon_type,
                progress: course.progress || 0,
                completed: course.completed || false,
                startedAt: course.started_at,
                completedAt: course.completed_at,
                lastAccessed: course.last_accessed
            }));

            res.status(200).json({
                success: true,
                courses: courses
            });
        });
    } catch (error) {
        console.error('User courses error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.get('/api/user/:userId/dashboard', async (req, res) => {
    try {
        const { userId } = req.params;

        const userQuery = `
            SELECT 
                u.id,
                u.first_name,
                u.last_name,
                u.email,
                u.study_level,
                u.points,
                u.streak,
                u.courses_completed,
                u.study_time AS total_study_time,
                COALESCE(d.minutes, 0) AS today_study_minutes
            FROM users u
            LEFT JOIN user_daily_study d ON d.user_id = u.id AND d.study_date = CURDATE()
            WHERE u.id = ?
        `;
        
        db.query(userQuery, [userId], (err, userResults) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error fetching user data' 
                });
            }

            if (userResults.length === 0) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'User not found' 
                });
            }

            const user = userResults[0];

            const rankQuery = `
                SELECT COUNT(*) + 1 as rank
                FROM users
                WHERE points > (SELECT points FROM users WHERE id = ?)
            `;

            db.query(rankQuery, [userId], (err, rankResults) => {
                if (err) {
                    console.error('Error fetching rank:', err);
                    return res.status(500).json({ 
                        success: false, 
                        message: 'Error fetching rank' 
                    });
                }

                const rank = rankResults[0].rank;

                const coursesQuery = `
                    SELECT 
                        c.id,
                        c.slug,
                        c.title,
                        c.category,
                        uc.progress,
                        uc.last_accessed
                    FROM user_courses uc
                    JOIN courses c ON uc.course_id = c.id
                    WHERE uc.user_id = ? AND uc.completed = FALSE AND uc.progress > 0
                    ORDER BY uc.last_accessed DESC
                    LIMIT 3
                `;

                db.query(coursesQuery, [userId], (err, coursesResults) => {
                    if (err) {
                        console.error('Error fetching courses:', err);
                        return res.status(500).json({ 
                            success: false, 
                            message: 'Error fetching courses' 
                        });
                    }

                    const activityQuery = `
                        SELECT COUNT(*) as lessons_completed
                        FROM user_lesson_progress
                        WHERE user_id = ? 
                        AND completed = TRUE 
                        AND completed_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
                    `;

                    db.query(activityQuery, [userId], (err, activityResults) => {
                        if (err) {
                            console.error('Error fetching activity:', err);
                            return res.status(500).json({ 
                                success: false, 
                                message: 'Error fetching activity' 
                            });
                        }

                        const dailyStudyQuery = `
                            SELECT 
                                DATE_FORMAT(study_date, '%Y-%m-%d') AS date,
                                minutes
                            FROM user_daily_study
                            WHERE user_id = ?
                              AND study_date >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
                            ORDER BY study_date
                        `;

                        db.query(dailyStudyQuery, [userId], (dailyErr, dailyResults) => {
                            if (dailyErr) {
                                console.error('Error fetching daily study:', dailyErr);
                                return res.status(500).json({
                                    success: false,
                                    message: 'Error fetching daily study time'
                                });
                            }

                            const dailyMap = new Map();
                            dailyResults.forEach(row => {
                                dailyMap.set(row.date, row.minutes);
                            });

                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            let streak = 0;

                            for (let offset = 0; offset < 365; offset++) {
                                const d = new Date(today);
                                d.setDate(today.getDate() - offset);
                                const year = d.getFullYear();
                                const month = String(d.getMonth() + 1).padStart(2, '0');
                                const day = String(d.getDate()).padStart(2, '0');
                                const key = `${year}-${month}-${day}`;
                                const minutes = dailyMap.get(key) || 0;

                                if (minutes > 0) {
                                    streak += 1;
                                } else {
                                    break;
                                }
                            }

                            const updateStreakQuery = 'UPDATE users SET streak = ? WHERE id = ?';
                            db.query(updateStreakQuery, [streak, userId], (streakErr) => {
                                if (streakErr) {
                                    console.error('Error updating user streak:', streakErr);
                                }

                                res.status(200).json({
                                    success: true,
                                    data: {
                                        user: {
                                            id: user.id,
                                            firstName: user.first_name,
                                            lastName: user.last_name,
                                            email: user.email,
                                            studyLevel: user.study_level,
                                            points: user.points,
                                            streak: streak,
                                            coursesCompleted: user.courses_completed,
                                            studyTime: user.today_study_minutes,
                                            totalStudyTime: user.total_study_time
                                        },
                                        rank: rank,
                                        inProgressCourses: coursesResults.map(course => ({
                                            id: course.slug,
                                            slug: course.slug,
                                            title: course.title,
                                            category: course.category,
                                            progress: course.progress,
                                            lastAccessed: course.last_accessed
                                        })),
                                        recentActivity: {
                                            lessonsCompleted: activityResults[0].lessons_completed
                                        },
                                        dailyStudy: dailyResults
                                    }
                                });
                            });
                        });
                    });
                });
            });
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.get('/api/leaderboards', async (req, res) => {
    try {
        const { type = 'overall' } = req.query;

        let query = '';
        let orderBy = '';

        switch (type) {
            case 'weekly':
                orderBy = 'ORDER BY u.points DESC, u.created_at DESC';
                break;
            case 'courses':
                orderBy = 'ORDER BY u.courses_completed DESC, u.points DESC';
                break;
            case 'practice':
                orderBy = 'ORDER BY u.points DESC, u.courses_completed DESC';
                break;
            case 'overall':
            default:
                orderBy = 'ORDER BY u.points DESC, u.streak DESC';
                break;
        }

        query = `
            SELECT 
                u.id,
                u.first_name,
                u.last_name,
                u.email,
                u.points,
                u.streak,
                u.courses_completed,
                u.study_time,
                u.study_level
            FROM users u
            ${orderBy}
            LIMIT 50
        `;

        db.query(query, (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error fetching leaderboards' 
                });
            }

            const leaderboardData = results.map((user, index) => ({
                rank: index + 1,
                id: user.id,
                name: `${user.first_name} ${user.last_name}`,
                firstName: user.first_name,
                lastName: user.last_name,
                email: user.email,
                points: user.points,
                streak: user.streak,
                coursesCompleted: user.courses_completed,
                studyTime: user.study_time,
                studyLevel: user.study_level,
                progress: Math.min(Math.round((user.courses_completed / 10) * 100), 100),
                avatar: user.first_name.charAt(0).toUpperCase()
            }));

            const top3 = leaderboardData.slice(0, 3);
            const podium = {
                first: top3[0] || null,
                second: top3[1] || null,
                third: top3[2] || null
            };

            res.status(200).json({
                success: true,
                type: type,
                podium: podium,
                rankings: leaderboardData
            });
        });
    } catch (error) {
        console.error('Leaderboards error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

app.get('/api/user/rank/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const rankQuery = `
            SELECT COUNT(*) + 1 as rank
            FROM users
            WHERE points > (SELECT points FROM users WHERE id = ?)
        `;

        db.query(rankQuery, [userId], (err, rankResults) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Error fetching user rank' 
                });
            }

            const statsQuery = `
                SELECT 
                    u.points,
                    u.streak,
                    u.courses_completed,
                    COALESCE(SUM(d.minutes), 0) AS total_study_minutes
                FROM users u
                LEFT JOIN user_daily_study d ON d.user_id = u.id
                WHERE u.id = ?
                GROUP BY u.id, u.points, u.streak, u.courses_completed
            `;

            db.query(statsQuery, [userId], (statsErr, statsResults) => {
                if (statsErr || statsResults.length === 0) {
                    console.error('Database error:', statsErr);
                    return res.status(404).json({ 
                        success: false, 
                        message: 'User not found' 
                    });
                }

                const stats = statsResults[0];
                const rank = rankResults[0].rank;

                res.status(200).json({
                    success: true,
                    rank: rank,
                    stats: {
                        points: stats.points,
                        streak: stats.streak,
                        coursesCompleted: stats.courses_completed,
                        studyTime: stats.total_study_minutes
                    }
                });
            });
        });
    } catch (error) {
        console.error('User rank error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
