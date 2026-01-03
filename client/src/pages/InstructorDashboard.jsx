import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, BookOpen, Users, Edit, Trash2 } from 'lucide-react';

const InstructorDashboard = () => {
    const { user } = useAuth();
    const [courses, setCourses] = useState([]);
    const [stats, setStats] = useState({ totalStudents: 0, totalCourses: 0 });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        if (user?._id) fetchData();
    }, [user?._id]);

    const fetchData = async () => {
        if (!user?._id) return;
        try {
            const { data } = await axios.get('/api/courses/my');
            setCourses(data);

            const totalStudents = data.reduce((acc, curr) => acc + (curr.studentsEnrolled?.length || 0), 0);
            setStats({ totalStudents, totalCourses: data.length });
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCourse = async (id) => {
        if (window.confirm('Delete this course? This action cannot be undone.')) {
            try {
                await axios.delete(`/api/courses/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                fetchData();
            } catch (error) {
                alert('Failed to delete course');
            }
        }
    };

    if (loading) return <div className="container" style={{ marginTop: '2rem' }}>Loading Instructor Portal...</div>;

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <div className="page-header">
                <div>
                    <h1>Instructor Portal</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Manage your courses and content</p>
                </div>
            </div>

            <div className="grid" style={{ marginBottom: '3rem', gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ padding: '1rem', background: 'var(--primary-light)', borderRadius: '50%', color: 'var(--primary)' }}>
                        <BookOpen size={32} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '2rem' }}>{stats.totalCourses}</h3>
                        <span style={{ color: 'var(--text-muted)' }}>My Courses</span>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ padding: '1rem', background: '#dcfce7', borderRadius: '50%', color: '#16a34a' }}>
                        <Users size={32} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '2rem' }}>{stats.totalStudents}</h3>
                        <span style={{ color: 'var(--text-muted)' }}>Total Students Enrolled</span>
                    </div>
                </div>
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                    <h3 style={{ margin: 0 }}>My Courses</h3>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: 'var(--bg-page)', borderBottom: '1px solid var(--border)' }}>
                        <tr>
                            <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Title</th>
                            <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Enrolled</th>
                            <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Last Updated</th>
                            <th style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {courses.map(course => (
                            <tr key={course._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>{course.title}</td>
                                <td style={{ padding: '1rem 1.5rem' }}>
                                    <span className="badge badge-blue">{course.studentsEnrolled?.length || 0} students</span>
                                </td>
                                <td style={{ padding: '1rem 1.5rem' }}>{new Date().toLocaleDateString()}</td>
                                <td style={{ padding: '1rem 1.5rem', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                    <Link to={`/course/${course._id}/manage`} className="btn btn-secondary">
                                        Manage Content
                                    </Link>
                                    <Link to={`/edit-course/${course._id}`} className="btn btn-secondary" style={{ padding: '0.5rem' }}>
                                        <Edit size={16} />
                                    </Link>
                                    <button onClick={() => handleDeleteCourse(course._id)} className="btn btn-danger" style={{ padding: '0.5rem' }}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {courses.length === 0 && (
                            <tr>
                                <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                    No assigned courses found. Contact Admin to assign you to a course.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InstructorDashboard;
