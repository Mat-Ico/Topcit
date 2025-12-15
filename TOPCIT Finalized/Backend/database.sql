CREATE DATABASE IF NOT EXISTS topcit_platform;
USE topcit_platform;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    study_level ENUM('beginner', 'intermediate', 'advanced') NOT NULL,
    points INT DEFAULT 0,
    streak INT DEFAULT 0,
    courses_completed INT DEFAULT 0,
    study_time INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category ENUM('fundamentals', 'programming', 'systems', 'advanced') NOT NULL,
    level ENUM('Beginner', 'Intermediate', 'Advanced') NOT NULL,
    duration VARCHAR(50) NOT NULL,
    lessons_count INT NOT NULL DEFAULT 0,
    icon_type VARCHAR(50) DEFAULT 'default',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_level (level),
    INDEX idx_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    progress INT DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_course (user_id, course_id),
    INDEX idx_user_id (user_id),
    INDEX idx_course_id (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO courses (slug, title, description, category, level, duration, lessons_count, icon_type) VALUES
('it-fundamentals', 'IT Fundamentals', 'Essential concepts of information technology, computer systems, and digital literacy.', 'fundamentals', 'Beginner', '8 weeks', 24, 'computer'),
('programming-logic', 'Programming Logic & Design', 'Learn fundamental programming concepts, algorithms, and problem-solving techniques.', 'programming', 'Intermediate', '10 weeks', 30, 'code'),
('database-management', 'Database Management Systems', 'Master database design, SQL queries, and data management principles.', 'systems', 'Intermediate', '12 weeks', 36, 'database'),
('network-security', 'Network Security', 'Comprehensive cybersecurity principles, threat analysis, and protection strategies.', 'systems', 'Advanced', '14 weeks', 42, 'shield'),
('software-engineering', 'Software Engineering', 'Advanced software development methodologies, project management, and quality assurance.', 'advanced', 'Advanced', '16 weeks', 48, 'engineering'),
('web-development', 'Web Development', 'Full-stack web development including HTML, CSS, JavaScript, and server-side programming.', 'programming', 'Intermediate', '20 weeks', 60, 'globe')
ON DUPLICATE KEY UPDATE title = VALUES(title);

CREATE TABLE IF NOT EXISTS lessons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    lesson_number INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    type ENUM('Reading', 'Video', 'Quiz', 'Practice') NOT NULL,
    duration VARCHAR(50) NOT NULL,
    content TEXT,
    week_number INT DEFAULT 1,
    week_title VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    UNIQUE KEY unique_course_lesson (course_id, lesson_number),
    INDEX idx_course_id (course_id),
    INDEX idx_lesson_number (lesson_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quiz_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lesson_id INT NOT NULL,
    question_number INT NOT NULL,
    question_text TEXT NOT NULL,
    question_type ENUM('MCQ', 'TRUE_FALSE') NOT NULL DEFAULT 'MCQ',
    option_a VARCHAR(500) NOT NULL,
    option_b VARCHAR(500) NOT NULL,
    option_c VARCHAR(500) NOT NULL,
    option_d VARCHAR(500) NOT NULL,
    correct_answer ENUM('A', 'B', 'C', 'D') NOT NULL,
    explanation TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    INDEX idx_lesson_id (lesson_id),
    INDEX idx_question_number (question_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_lesson_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    lesson_id INT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    quiz_score INT DEFAULT NULL,
    time_spent INT DEFAULT 0,
    completed_at TIMESTAMP NULL,
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_lesson (user_id, lesson_id),
    INDEX idx_user_id (user_id),
    INDEX idx_lesson_id (lesson_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_daily_study (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    study_date DATE NOT NULL,
    minutes INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_date (user_id, study_date),
    INDEX idx_user_date (user_id, study_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_settings (
    user_id INT PRIMARY KEY,
    email_notifications BOOLEAN DEFAULT TRUE,
    study_reminders BOOLEAN DEFAULT TRUE,
    weekly_report BOOLEAN DEFAULT FALSE,
    dark_mode BOOLEAN DEFAULT FALSE,
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(64) DEFAULT 'Asia/Manila',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 1, 'Introduction to Computer Systems', 'Reading', '15 min read', 1, 'Week 1: Hardware Basics',
'<h2>Introduction to Computer Systems</h2>
<p>A computer system is a combination of hardware and software components that work together to process data and perform tasks.</p>
<h3>Main Components:</h3>
<ul>
<li><strong>CPU (Central Processing Unit):</strong> The brain of the computer that executes instructions</li>
<li><strong>RAM (Random Access Memory):</strong> Temporary storage for active programs and data</li>
<li><strong>Storage Devices:</strong> Hard drives and SSDs for permanent data storage</li>
<li><strong>Input Devices:</strong> Keyboard, mouse, scanner, etc.</li>
<li><strong>Output Devices:</strong> Monitor, printer, speakers, etc.</li>
</ul>'
FROM courses c WHERE c.slug = 'it-fundamentals'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 2, 'CPU, Memory, and Storage', 'Reading', '20 min read', 1, 'Week 1: Hardware Basics',
'<h2>CPU, Memory, and Storage</h2>
<h3>Central Processing Unit (CPU)</h3>
<p>The CPU is responsible for executing program instructions and performing calculations. Modern CPUs have multiple cores for parallel processing.</p>
<h3>Memory Types</h3>
<ul>
<li><strong>RAM:</strong> Volatile memory that loses data when powered off</li>
<li><strong>ROM:</strong> Non-volatile memory with permanent instructions</li>
<li><strong>Cache:</strong> High-speed memory inside the CPU</li>
</ul>
<h3>Storage Devices</h3>
<ul>
<li><strong>HDD:</strong> Traditional magnetic storage, slower but cheaper</li>
<li><strong>SSD:</strong> Flash-based storage, faster with no moving parts</li>
</ul>'
FROM courses c WHERE c.slug = 'it-fundamentals'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 3, 'Input and Output Devices', 'Reading', '18 min read', 1, 'Week 1: Hardware Basics',
'<h2>Input and Output Devices</h2>
<h3>Input Devices</h3>
<p>Devices that allow users to enter data into the computer:</p>
<ul>
<li>Keyboard - Text input</li>
<li>Mouse - Pointer control</li>
<li>Scanner - Document digitization</li>
<li>Microphone - Audio input</li>
<li>Webcam - Video input</li>
</ul>
<h3>Output Devices</h3>
<p>Devices that display or present data from the computer:</p>
<ul>
<li>Monitor - Visual display</li>
<li>Printer - Physical documents</li>
<li>Speakers - Audio output</li>
<li>Projector - Large-scale display</li>
</ul>
<h3>Input/Output Devices</h3>
<p>Some devices can function as both input and output:</p>
<ul>
<li>Touchscreen - Touch input and visual output</li>
<li>Network cards - Send and receive data</li>
<li>USB storage - Read and write data</li>
</ul>'
FROM courses c WHERE c.slug = 'it-fundamentals'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 4, 'Hardware Components Quiz', 'Quiz', '10 min', 1, 'Week 1: Hardware Basics', NULL
FROM courses c WHERE c.slug = 'it-fundamentals'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which component is primarily responsible for executing program instructions?',
'RAM (Random Access Memory)', 'CPU (Central Processing Unit)', 'Hard Drive', 'Monitor', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'What is the main purpose of RAM in a computer system?',
'Permanent data storage', 'Display output', 'Temporary storage for active programs', 'Process instructions', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which of the following is an example of an input device?',
'Monitor', 'Printer', 'Keyboard', 'Speaker', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'What does CPU stand for?',
'Central Processing Unit', 'Computer Power Unit', 'Central Program Utility', 'Computing Processing Unit', 'A'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'Which type of memory is volatile and loses data when power is turned off?',
'ROM', 'Hard Drive', 'RAM', 'SSD', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'What is the primary advantage of SSD over traditional hard drives?',
'Lower cost', 'Faster data access speeds', 'Larger storage capacity', 'Better compatibility', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which device is considered both an input and output device?',
'Mouse', 'Touchscreen', 'Speaker', 'Scanner', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'What type of device is a printer classified as?',
'Input device', 'Output device', 'Storage device', 'Processing device', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which of the following is NOT an input device?',
'Scanner', 'Microphone', 'Projector', 'Webcam', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which component acts as the "brain" of the computer?',
'Motherboard', 'CPU', 'RAM', 'Power Supply', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'What connects all the hardware components together in a computer?',
'CPU', 'Hard Drive', 'Motherboard', 'RAM', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which storage device uses flash memory technology?',
'HDD', 'CD-ROM', 'SSD', 'Magnetic Tape', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 4, 'What is the function of the GPU?',
'Process general computing tasks', 'Store data permanently', 'Handle graphics and video rendering', 'Connect to the internet', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 5, 'Which unit measures processor speed?',
'Gigabytes (GB)', 'Gigahertz (GHz)', 'Volts (V)', 'Watts (W)', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content)
SELECT c.id, 5, 'IT Fundamentals Practice Test', 'Quiz', '15 min', 1, 'Week 1: Hardware Basics', NULL
FROM courses c WHERE c.slug = 'it-fundamentals'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which component temporarily stores data and instructions for the CPU?',
'Hard drive', 'RAM', 'Monitor', 'Keyboard', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'Which device is primarily used to display visual output from the computer?',
'Printer', 'Mouse', 'Monitor', 'Speaker', 'C'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which storage device typically offers the fastest data access?',
'HDD', 'SSD', 'DVD', 'USB flash drive', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'it-fundamentals' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);


INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 1, 'Introduction to Algorithms', 'Reading', '20 min read', 1, 'Week 1: Problem Solving Basics',
'<h2>Introduction to Algorithms</h2>
<p>An algorithm is a finite sequence of well-defined instructions used to solve a class of problems.</p>
<h3>Key Properties</h3>
<ul>
<li>Input and output</li>
<li>Definiteness</li>
<li>Finiteness</li>
<li>Effectiveness</li>
</ul>'
FROM courses c WHERE c.slug = 'programming-logic'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 2, 'Control Structures', 'Reading', '22 min read', 1, 'Week 1: Problem Solving Basics',
'<h2>Control Structures</h2>
<p>Control structures define the flow of execution in a program.</p>
<ul>
<li><strong>Sequence:</strong> Statements executed in order</li>
<li><strong>Selection:</strong> if, if-else, switch</li>
<li><strong>Iteration:</strong> for, while, do-while loops</li>
</ul>'
FROM courses c WHERE c.slug = 'programming-logic'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 3, 'Functions and Modularization', 'Reading', '18 min read', 1, 'Week 1: Problem Solving Basics',
'<h2>Functions and Modularization</h2>
<p>Functions break complex problems into smaller, reusable blocks of code.</p>
<ul>
<li>Improves readability</li>
<li>Supports reuse</li>
<li>Makes testing easier</li>
</ul>'
FROM courses c WHERE c.slug = 'programming-logic'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 4, 'Programming Logic Quiz', 'Quiz', '15 min', 1, 'Week 1: Problem Solving Basics', NULL
FROM courses c WHERE c.slug = 'programming-logic'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 5, 'Programming Logic Practice Test', 'Quiz', '15 min', 1, 'Week 1: Problem Solving Basics', NULL
FROM courses c WHERE c.slug = 'programming-logic'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which control structure is used to repeat a block of code a known number of times?',
'if statement', 'for loop', 'switch statement', 'function call', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'programming-logic' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'What is the main benefit of using functions?',
'Slows down execution', 'Increases code duplication', 'Improves reuse and organization', 'Removes the need for variables', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'programming-logic' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which diagram is commonly used to represent algorithms visually?',
'Entity-Relationship diagram', 'Flowchart', 'Gantt chart', 'Class diagram', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'programming-logic' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 4, 'What is pseudocode primarily used for in programming?',
'To execute code directly', 'To describe algorithms in plain language', 'To design database schemas', 'To compile programs faster', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'programming-logic' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 5, 'Which of the following best describes an algorithm?',
'A programming language', 'A type of hardware', 'A step-by-step procedure to solve a problem', 'A debugging tool', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'programming-logic' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which control structure is best for choosing exactly one of many possible paths?',
'for loop', 'while loop', 'switch statement', 'do-while loop', 'C'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'programming-logic' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'What do we call breaking a problem into smaller sub-problems?',
'Iteration', 'Modularization', 'Compilation', 'Debugging', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'programming-logic' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which of the following is an example of a loop with an unknown number of iterations?',
'for i = 1 to 10', 'while input != 0', 'repeat exactly 5 times', 'sequence of statements', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'programming-logic' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 4, 'In a flowchart, which symbol is typically used to represent a decision?',
'Rectangle', 'Diamond', 'Oval', 'Parallelogram', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'programming-logic' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 5, 'Which term refers to finding and fixing errors in a program?',
'Compiling', 'Debugging', 'Refactoring', 'Documenting', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'programming-logic' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 1, 'Relational Databases Overview', 'Reading', '20 min read', 1, 'Week 1: Database Fundamentals',
'<h2>Relational Databases Overview</h2>
<p>Relational databases organize data into tables (relations) with rows and columns.</p>'
FROM courses c WHERE c.slug = 'database-management'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 2, 'SQL Basics', 'Reading', '22 min read', 1, 'Week 1: Database Fundamentals',
'<h2>SQL Basics</h2>
<p>Structured Query Language (SQL) is used to define and manipulate relational data.</p>'
FROM courses c WHERE c.slug = 'database-management'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 3, 'Keys and Relationships', 'Reading', '18 min read', 1, 'Week 1: Database Fundamentals',
'<h2>Keys and Relationships</h2>
<p>Primary keys uniquely identify rows, while foreign keys link tables together.</p>'
FROM courses c WHERE c.slug = 'database-management'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 4, 'Database True/False Quiz', 'Quiz', '10 min', 1, 'Week 1: Database Fundamentals', NULL
FROM courses c WHERE c.slug = 'database-management'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 5, 'Database Management Practice Test', 'Quiz', '15 min', 1, 'Week 1: Database Fundamentals', NULL
FROM courses c WHERE c.slug = 'database-management'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'In a relational database, each table must have a primary key.', 'TRUE_FALSE',
'True', 'False', 'N/A', 'N/A', 'A'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'database-management' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'The SQL SELECT statement is used to delete data from a table.', 'TRUE_FALSE',
'True', 'False', 'N/A', 'N/A', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'database-management' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'A foreign key in one table points to a primary key in another table.', 'TRUE_FALSE',
'True', 'False', 'N/A', 'N/A', 'A'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'database-management' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 4, 'The SQL UPDATE statement is used to modify existing rows in a table.', 'TRUE_FALSE',
'True', 'False', 'N/A', 'N/A', 'A'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'database-management' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 5, 'A primary key column can contain duplicate values as long as they are not NULL.', 'TRUE_FALSE',
'True', 'False', 'N/A', 'N/A', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'database-management' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 4, 'A composite primary key uses more than one column to uniquely identify a row.', 'TRUE_FALSE',
'True', 'False', 'N/A', 'N/A', 'A'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'database-management' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Normalization is a process used to reduce data redundancy in a database.', 'TRUE_FALSE',
'True', 'False', 'N/A', 'N/A', 'A'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'database-management' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'The SQL DELETE statement removes an entire table from the database.', 'TRUE_FALSE',
'True', 'False', 'N/A', 'N/A', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'database-management' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'An index can improve the speed of data retrieval operations.', 'TRUE_FALSE',
'True', 'False', 'N/A', 'N/A', 'A'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'database-management' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 5, 'A foreign key can reference a non-primary key column in another table.', 'TRUE_FALSE',
'True', 'False', 'N/A', 'N/A', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'database-management' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 1, 'Security Fundamentals', 'Reading', '20 min read', 1, 'Week 1: Security Basics',
'<h2>Security Fundamentals</h2>
<p>Information security protects data confidentiality, integrity, and availability.</p>'
FROM courses c WHERE c.slug = 'network-security'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 2, 'Common Threats', 'Reading', '22 min read', 1, 'Week 1: Security Basics',
'<h2>Common Threats</h2>
<p>Malware, phishing, and social engineering are common security threats.</p>'
FROM courses c WHERE c.slug = 'network-security'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 3, 'Defense in Depth', 'Reading', '18 min read', 1, 'Week 1: Security Basics',
'<h2>Defense in Depth</h2>
<p>Multiple layers of security controls provide stronger protection.</p>'
FROM courses c WHERE c.slug = 'network-security'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 4, 'Network Security Quiz', 'Quiz', '15 min', 1, 'Week 1: Security Basics', NULL
FROM courses c WHERE c.slug = 'network-security'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 5, 'Network Security Practice Test', 'Quiz', '15 min', 1, 'Week 1: Security Basics', NULL
FROM courses c WHERE c.slug = 'network-security'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which of the following is an example of malware?',
'Firewall', 'Antivirus', 'Ransomware', 'VPN', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'network-security' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'Which security goal ensures that information is not altered without authorization?',
'Confidentiality', 'Integrity', 'Availability', 'Authenticity', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'network-security' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'What is the main idea behind \'defense in depth\'?',
'Relying on a single strong firewall', 'Using multiple layers of security controls', 'Allowing open access and monitoring later', 'Storing all data on one secure server', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'network-security' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which device is commonly used to separate networks and enforce security policies?',
'Switch', 'Router', 'Firewall', 'Hub', 'C'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'network-security' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'What is the primary purpose of encryption?',
'To speed up network traffic', 'To hide or protect data from unauthorized access', 'To compress files', 'To back up data', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'network-security' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which security principle ensures systems are available when needed?',
'Confidentiality', 'Integrity', 'Availability', 'Authentication', 'C'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'network-security' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 4, 'Which of the following is an example of social engineering?',
'Using a VPN', 'Guessing a password by brute force', 'Tricking someone into revealing their password', 'Installing antivirus software', 'C'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'network-security' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 5, 'What does the acronym VPN stand for?',
'Virtual Private Network', 'Verified Protection Network', 'Virtual Public Node', 'Variable Protocol Network', 'A'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'network-security' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 1, 'Software Development Life Cycle', 'Reading', '20 min read', 1, 'Week 1: SDLC Overview',
'<h2>Software Development Life Cycle</h2>
<p>The SDLC defines phases such as requirements, design, implementation, testing, and maintenance.</p>'
FROM courses c WHERE c.slug = 'software-engineering'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 2, 'Agile vs Waterfall', 'Reading', '22 min read', 1, 'Week 1: SDLC Overview',
'<h2>Agile vs Waterfall</h2>
<p>Waterfall is sequential, while Agile is iterative and incremental.</p>'
FROM courses c WHERE c.slug = 'software-engineering'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 3, 'Quality Assurance', 'Reading', '18 min read', 1, 'Week 1: SDLC Overview',
'<h2>Quality Assurance</h2>
<p>QA ensures that software meets requirements and is free of critical defects.</p>'
FROM courses c WHERE c.slug = 'software-engineering'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 4, 'Software Engineering Quiz', 'Quiz', '15 min', 1, 'Week 1: SDLC Overview', NULL
FROM courses c WHERE c.slug = 'software-engineering'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 5, 'Software Engineering Practice Test', 'Quiz', '15 min', 1, 'Week 1: SDLC Overview', NULL
FROM courses c WHERE c.slug = 'software-engineering'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which SDLC phase comes immediately after requirements gathering in the Waterfall model?',
'Testing', 'Design', 'Implementation', 'Maintenance', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'software-engineering' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'Which methodology emphasizes short iterations and continuous feedback?',
'Waterfall', 'V-Model', 'Agile', 'Spiral', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'software-engineering' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which activity is typically part of quality assurance?',
'Writing production code', 'User acceptance testing', 'Defining business goals', 'Configuring servers', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'software-engineering' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 4, 'Which document typically captures user needs and system requirements?',
'Source code', 'Requirements specification', 'Deployment guide', 'User manual', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'software-engineering' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 4, 'In Agile development, what is a sprint?',
'A long-term project plan', 'A fixed-length iteration of work', 'A type of test case', 'A deployment checklist', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'software-engineering' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 5, 'Which role is typically responsible for prioritizing the product backlog in Agile?',
'Scrum Master', 'Product Owner', 'Development Team Lead', 'QA Engineer', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'software-engineering' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which testing level focuses on individual units or components of code?',
'System testing', 'Unit testing', 'Acceptance testing', 'Integration testing', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'software-engineering' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'What is refactoring?',
'Adding new features', 'Rewriting the entire system from scratch', 'Improving internal code structure without changing external behavior', 'Fixing production bugs only', 'C'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'software-engineering' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which diagram is commonly used to model system structure in UML?',
'Activity diagram', 'Sequence diagram', 'Class diagram', 'Use case diagram', 'C'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'software-engineering' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 5, 'Which activity is typically performed during the maintenance phase?',
'Defining initial requirements', 'Designing database schemas', 'Fixing bugs and applying updates', 'Creating the project charter', 'C'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'software-engineering' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 1, 'HTML & CSS Basics', 'Reading', '20 min read', 1, 'Week 1: Frontend Foundations',
'<h2>HTML & CSS Basics</h2>
<p>HTML structures content, while CSS defines presentation and layout.</p>'
FROM courses c WHERE c.slug = 'web-development'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 2, 'JavaScript Fundamentals', 'Reading', '22 min read', 1, 'Week 1: Frontend Foundations',
'<h2>JavaScript Fundamentals</h2>
<p>JavaScript adds interactivity and dynamic behavior to web pages.</p>'
FROM courses c WHERE c.slug = 'web-development'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 3, 'Client-Server Communication', 'Reading', '18 min read', 1, 'Week 1: Frontend Foundations',
'<h2>Client-Server Communication</h2>
<p>HTTP is the protocol that browsers use to communicate with web servers.</p>'
FROM courses c WHERE c.slug = 'web-development'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 4, 'Web Development Quiz', 'Quiz', '15 min', 1, 'Week 1: Frontend Foundations', NULL
FROM courses c WHERE c.slug = 'web-development'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO lessons (course_id, lesson_number, title, type, duration, week_number, week_title, content) 
SELECT c.id, 5, 'Web Development Practice Test', 'Quiz', '15 min', 1, 'Week 1: Frontend Foundations', NULL
FROM courses c WHERE c.slug = 'web-development'
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'Which HTML tag is used to create a hyperlink?',
'<div>', '<a>', '<p>', '<link>', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'web-development' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'Which CSS property is used to change text color?',
'font-size', 'background-color', 'color', 'text-style', 'C'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'web-development' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which JavaScript method is used to log messages to the browser console?',
'console.log()', 'print()', 'log.console()', 'debug()', 'A'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'web-development' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 4, 'Which protocol is most commonly used for client-server communication on the web?',
'FTP', 'SMTP', 'HTTP/HTTPS', 'SSH', 'C'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'web-development' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 4, 'Which HTTP method is commonly used to retrieve data from a server?',
'GET', 'POST', 'PUT', 'DELETE', 'A'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'web-development' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 5, 'Which HTML element is used to create an ordered list?',
'<ul>', '<ol>', '<li>', '<dl>', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'web-development' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 6, 'Which CSS property is used to create space inside an element, between its content and its border?',
'margin', 'padding', 'border-width', 'gap', 'B'
FROM lessons l 
JOIN courses c ON l.course_id = c.id 
WHERE c.slug = 'web-development' AND l.lesson_number = 4
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 1, 'In a RESTful API, which HTTP method is typically used to create a new resource?',
'GET', 'POST', 'PUT', 'DELETE', 'B'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'web-development' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 2, 'Which JavaScript feature allows writing asynchronous code that looks synchronous?',
'Promises and async/await', 'CSS transitions', 'HTML attributes', 'Database indexes', 'A'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'web-development' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 3, 'Which HTTP status code indicates a successful request?',
'200 OK', '301 Moved Permanently', '404 Not Found', '500 Internal Server Error', 'A'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'web-development' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);

INSERT INTO quiz_questions (lesson_id, question_number, question_text, option_a, option_b, option_c, option_d, correct_answer)
SELECT l.id, 5, 'Which HTML element is used to include JavaScript code in a page?',
'<script>', '<style>', '<code>', '<js>', 'A'
FROM lessons l
JOIN courses c ON l.course_id = c.id
WHERE c.slug = 'web-development' AND l.lesson_number = 5
ON DUPLICATE KEY UPDATE question_text = VALUES(question_text);



