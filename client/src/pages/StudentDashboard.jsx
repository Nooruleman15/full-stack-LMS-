import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle, Clock, Search, PlusCircle, ArrowRight } from 'lucide-react';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [enrollments, setEnrollments] = useState([]);
    const [allCourses, setAllCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('my-courses'); // 'my-courses' or 'discover'

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [enrollRes, coursesRes] = await Promise.all([
                axios.get('/api/enrollments/my'),
                axios.get('/api/courses')
            ]);
            setEnrollments(enrollRes.data);

            // Filter out courses the student is already enrolled in for the "Discover" section
            const enrolledCourseIds = enrollRes.data.map(e => e.course?._id);
            const discoverable = coursesRes.data.filter(c => !enrolledCourseIds.includes(c._id));
            setAllCourses(discoverable);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const stats = {
        totalEnrolled: enrollments.length,
        completed: enrollments.filter(e => e.isCompleted).length,
        inProgress: enrollments.filter(e => !e.isCompleted).length
    };

    if (loading) return <div className="container" style={{ marginTop: '2rem' }}>Loading Student Portal...</div>;

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <div className="page-header">
                <div>
                    <h1>My Learning Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Track your progress and discover new skills.</p>
                </div>
                <div style={{ display: 'flex', background: 'var(--bg-page)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                    <button
                        onClick={() => setActiveTab('my-courses')}
                        className="btn"
                        style={{
                            background: activeTab === 'my-courses' ? 'white' : 'transparent',
                            boxShadow: activeTab === 'my-courses' ? 'var(--shadow-sm)' : 'none',
                            color: activeTab === 'my-courses' ? 'var(--primary)' : 'var(--text-muted)'
                        }}
                    >
                        My Courses
                    </button>
                    <button
                        onClick={() => setActiveTab('discover')}
                        className="btn"
                        style={{
                            background: activeTab === 'discover' ? 'white' : 'transparent',
                            boxShadow: activeTab === 'discover' ? 'var(--shadow-sm)' : 'none',
                            color: activeTab === 'discover' ? 'var(--primary)' : 'var(--text-muted)'
                        }}
                    >
                        Discover New
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid" style={{ marginBottom: '3rem', gridTemplateColumns: 'repeat(3, 1fr)' }}>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
                    <div style={{ padding: '0.75rem', background: 'var(--primary-light)', borderRadius: '12px', color: 'var(--primary)' }}>
                        <BookOpen size={24} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{stats.totalEnrolled}</h3>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Courses Joined</span>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', borderLeft: '4px solid var(--success)' }}>
                    <div style={{ padding: '0.75rem', background: '#dcfce7', borderRadius: '12px', color: 'var(--success)' }}>
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{stats.completed}</h3>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Completed</span>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', borderLeft: '4px solid var(--warning)' }}>
                    <div style={{ padding: '0.75rem', background: '#fef3c7', borderRadius: '12px', color: 'var(--warning)' }}>
                        <Clock size={24} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{stats.inProgress}</h3>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>In Progress</span>
                    </div>
                </div>
            </div>

            {activeTab === 'my-courses' ? (
                <div className="grid">
                    {enrollments.map((enrollment) => {
                        if (!enrollment.course) return null;
                        return (
                            <div key={enrollment._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: enrollment.isCompleted ? '4px solid var(--success)' : '4px solid var(--primary)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{enrollment.course.title}</h3>
                                    {enrollment.isCompleted && <span className="badge" style={{ background: '#dcfce7', color: '#16a34a', fontSize: '0.7rem' }}>Fully Completed</span>}
                                </div>

                                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0, height: '2.5rem', overflow: 'hidden' }}>
                                    {enrollment.course.description}
                                </p>

                                <div style={{ background: 'var(--bg-page)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem', fontWeight: 700 }}>
                                        <span style={{ color: 'var(--text-main)' }}>Mastery Level</span>
                                        <span style={{ color: 'var(--primary)' }}>{Math.round(enrollment.progress)}%</span>
                                    </div>
                                    <div className="progress-container" style={{ margin: 0, height: '8px', background: '#e2e8f0' }}>
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${enrollment.progress}%`, backgroundColor: enrollment.isCompleted ? 'var(--success)' : 'var(--primary)' }}
                                        ></div>
                                    </div>
                                </div>

                                <div style={{ marginTop: 'auto' }}>
                                    <Link to={`/course/${enrollment.course._id}`} className="btn btn-primary" style={{ width: '100%', borderRadius: 'var(--radius-md)' }}>
                                        Continue Learning <ArrowRight size={18} />
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                    {enrollments.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border)' }}>
                            <div style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
                                <BookOpen size={48} style={{ opacity: 0.3 }} />
                            </div>
                            <h3>You haven't added any courses yet</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Explore our catalog to find something new to learn.</p>
                            <button onClick={() => setActiveTab('discover')} className="btn btn-primary">
                                Browse Catalog
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="grid">
                    {allCourses.map(course => (
                        <div key={course._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                            <h3 style={{ margin: 0, fontSize: '1.25rem', marginBottom: '0.5rem' }}>{course.title}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>
                                {course.description.substring(0, 120)}...
                            </p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    By {course.instructor?.name || 'Pro Instructor'}
                                </span>
                                <Link to={`/course/${course._id}`} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                                    <PlusCircle size={16} /> Enroll Now
                                </Link>
                            </div>
                        </div>
                    ))}
                    {allCourses.length === 0 && (
                        <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                            No new courses available at the moment.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

export default StudentDashboard;
