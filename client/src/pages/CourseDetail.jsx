import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, Lock, PlayCircle } from 'lucide-react';

const CourseDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [enrollment, setEnrollment] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const { data: courseData } = await axios.get(`/api/courses/${id}`);
            setCourse(courseData);

            if (user) {
                // Check enrollment
                try {
                    const { data: enrollments } = await axios.get('/api/enrollments/my');
                    const found = enrollments.find(e => e.course?._id === id);
                    setEnrollment(found);
                } catch (e) {/* Not enrolled or error */ }

                // Fetch lessons if allowed
                try {
                    const { data: lessonData } = await axios.get(`/api/lessons?courseId=${id}`);
                    setLessons(lessonData);
                } catch (e) {
                    // Likely 403 Forbidden because not enrolled
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id, user]);

    const handleEnroll = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        try {
            await axios.post('/api/enrollments', { courseId: id });
            // Refresh the data instead of a full page reload for a "perfect" experience
            fetchData();
            alert('Enrolled successfully!');
        } catch (error) {
            alert(error.response?.data?.message || 'Enrollment failed');
        }
    };

    if (loading) return <div className="container">Loading...</div>;
    if (!course) return <div className="container">Course not found</div>;

    const isInstructor = user && (user.role === 'admin' || user._id === course.instructor?._id);

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                    <div>
                        <h1 style={{ marginBottom: '0.5rem' }}>{course.title}</h1>
                        <p style={{ color: 'var(--text-light)' }}>Instructor: {course.instructor?.name || 'Pro Instructor'}</p>
                    </div>
                    {isInstructor && (
                        <Link to={`/course/${id}/manage`} className="btn btn-secondary">
                            Manage Course
                        </Link>
                    )}
                </div>

                <p style={{ fontSize: '1.1rem', lineHeight: '1.7', marginBottom: '2rem' }}>{course.description}</p>

                {enrollment ? (
                    <div style={{ padding: '1rem', background: 'var(--bg-page)', borderRadius: '0.5rem', marginBottom: '2rem', border: '1px solid var(--border)' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Your Progress</h3>
                        <div className="progress-container" style={{ height: '10px' }}>
                            <div className="progress-fill" style={{ width: `${enrollment.progress}%` }}></div>
                        </div>
                        <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', fontWeight: 600 }}>{Math.round(enrollment.progress)}% Completed</p>
                    </div>
                ) : (
                    <div style={{ marginBottom: '2rem' }}>
                        <button onClick={handleEnroll} className="btn btn-primary" style={{ fontSize: '1.25rem', padding: '0.75rem 2rem' }}>
                            Enroll This Course
                        </button>
                    </div>
                )}

                <h2>Course Content</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                    {(enrollment || isInstructor) ? (
                        lessons.length > 0 ? lessons.map((lesson, index) => {
                            const isCompleted = enrollment?.completedLessons?.some(cl => (cl._id || cl) === lesson._id);
                            return (
                                <Link
                                    to={`/course/${id}/lesson/${lesson._id}`}
                                    key={lesson._id}
                                    className="card"
                                    style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row', cursor: 'pointer' }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: isCompleted ? 'var(--success)' : 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                            {isCompleted ? <CheckCircle size={18} /> : index + 1}
                                        </div>
                                        <span style={{ fontWeight: '500' }}>{lesson.title}</span>
                                    </div>
                                    <PlayCircle size={20} color="var(--primary)" />
                                </Link>
                            );
                        }) : <p>No lessons yet.</p>
                    ) : (
                        <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--bg-page)', borderRadius: '0.5rem', color: 'var(--text-light)', border: '1px dashed var(--border)' }}>
                            <Lock size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>Enroll to view course content.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CourseDetail;
