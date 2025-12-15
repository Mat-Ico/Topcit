import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Courses from './pages/Courses';
import CoursePreview from './pages/CoursePreview';
import LearningPath from './pages/LearningPath';
import Dashboard from './pages/Dashboard';
import Leaderboards from './pages/Leaderboards';
import Lesson from './pages/Lesson';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/course/:courseId" element={<CoursePreview />} />
        <Route path="/learning-path/:pathId" element={<LearningPath />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/leaderboards" element={<Leaderboards />} />
        <Route path="/lesson/:courseId" element={<Lesson />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Router>
  );
}

export default App;
