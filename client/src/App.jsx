import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CourseList from './pages/CourseList';
import CourseDetail from './pages/CourseDetail';
import LessonView from './pages/LessonView';
import Dashboard from './pages/Dashboard';
import CreateCourse from './pages/CreateCourse';
import ManageCourse from './pages/ManageCourse';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <>
            <Navbar />
            <div style={{ paddingBottom: '4rem' }}>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/courses" element={<CourseList />} />
                    <Route path="/course/:id" element={<CourseDetail />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/course/:courseId/lesson/:lessonId" element={<LessonView />} />
                    </Route>

                    <Route element={<ProtectedRoute roles={['instructor', 'admin']} />}>
                        <Route path="/create-course" element={<CreateCourse />} />
                        <Route path="/course/:id/manage" element={<ManageCourse />} />
                        <Route path="/edit-course/:id" element={<ManageCourse />} />
                    </Route>
                </Routes>
            </div>
        </>
    );
}

export default App;
