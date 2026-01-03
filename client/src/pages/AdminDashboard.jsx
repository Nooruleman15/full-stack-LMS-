import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, BookOpen, GraduationCap, Plus, Trash2, UserPlus, ArrowRight, Shield, Mail, Key } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        students: 0,
        instructors: 0,
        courses: 0
    });
    const [users, setUsers] = useState([]);
    const [courses, setCourses] = useState([]);
    const [activeTab, setActiveTab] = useState('instructors');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [showCreateInstructor, setShowCreateInstructor] = useState(false);

    const [newInstructor, setNewInstructor] = useState({ name: '', email: '', password: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [usersRes, coursesRes] = await Promise.all([
                axios.get('/api/auth'),
                axios.get('/api/courses')
            ]);

            const allUsers = usersRes.data;
            const allCourses = coursesRes.data;

            setUsers(allUsers);
            setCourses(allCourses);

            setStats({
                students: allUsers.filter(u => u.role === 'student').length,
                instructors: allUsers.filter(u => u.role === 'instructor').length,
                courses: allCourses.length
            });
        } catch (error) {
            console.error('Error fetching admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateInstructor = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/auth/instructors', newInstructor);
            setShowCreateInstructor(false);
            setNewInstructor({ name: '', email: '', password: '' });
            fetchData();
            alert('Instructor created successfully');
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to create instructor');
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Delete this user permanently?')) return;
        try {
            await axios.delete(`/api/auth/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchData();
        } catch (error) {
            alert('Failed to delete user');
        }
    };

    const handleDeleteCourse = async (id) => {
        if (!window.confirm('Delete this course and all associated lessons?')) return;
        try {
            await axios.delete(`/api/courses/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchData();
        } catch (error) {
            alert('Failed to delete course');
        }
    };

    const filteredUsers = (role) => users.filter(u => u.role === role);

    if (loading) return <div className="container" style={{ marginTop: '2rem' }}>Loading Admin Central...</div>;

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <div className="page-header" style={{ marginBottom: '3rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, background: 'linear-gradient(135deg, #1e293b, #475569)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Admin Control Center</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Manage instructors, students and course catalog</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-primary" style={{ boxShadow: '0 10px 20px rgba(79, 70, 229, 0.2)' }} onClick={() => setShowCreateInstructor(!showCreateInstructor)}>
                        <UserPlus size={20} /> Add Instructor
                    </button>
                    <Link to="/create-course" className="btn btn-secondary" style={{ border: '1px solid var(--border)' }}>
                        <Plus size={20} /> New Course
                    </Link>
                </div>
            </div>

            <div className="grid" style={{ marginBottom: '3rem', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'white', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
                    <div style={{ padding: '1.25rem', background: 'linear-gradient(135deg, #e0e7ff, #c7d2fe)', borderRadius: '20px', color: '#4f46e5' }}>
                        <GraduationCap size={32} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '2.25rem', fontWeight: 800, color: '#1e293b' }}>{stats.students}</h3>
                        <span style={{ color: '#64748b', fontWeight: 500 }}>Active Students</span>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'white', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
                    <div style={{ padding: '1.25rem', background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderRadius: '20px', color: '#d97706' }}>
                        <Users size={32} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '2.25rem', fontWeight: 800, color: '#1e293b' }}>{stats.instructors}</h3>
                        <span style={{ color: '#64748b', fontWeight: 500 }}>Pro Instructors</span>
                    </div>
                </div>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'white', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
                    <div style={{ padding: '1.25rem', background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)', borderRadius: '20px', color: '#16a34a' }}>
                        <BookOpen size={32} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '2.25rem', fontWeight: 800, color: '#1e293b' }}>{stats.courses}</h3>
                        <span style={{ color: '#64748b', fontWeight: 500 }}>Total Courses</span>
                    </div>
                </div>
            </div>

            {showCreateInstructor && (
                <div className="card" style={{ marginBottom: '3rem', padding: '2.5rem', border: 'none', background: '#f8fafc', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Register New Instructor</h3>
                        <button onClick={() => setShowCreateInstructor(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X size={24} /></button>
                    </div>
                    <form onSubmit={handleCreateInstructor} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr) auto', gap: '1.5rem', alignItems: 'end' }}>
                        <div className="input-group" style={{ margin: 0 }}>
                            <label className="input-label" style={{ fontWeight: 600 }}>Full Name</label>
                            <div style={{ position: 'relative' }}>
                                <input type="text" className="input-field" placeholder="Instructor Name" style={{ paddingLeft: '2.5rem' }}
                                    value={newInstructor.name} onChange={(e) => setNewInstructor({ ...newInstructor, name: e.target.value })} required />
                                <Shield size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            </div>
                        </div>
                        <div className="input-group" style={{ margin: 0 }}>
                            <label className="input-label" style={{ fontWeight: 600 }}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <input type="email" className="input-field" placeholder="email@lms.com" style={{ paddingLeft: '2.5rem' }}
                                    value={newInstructor.email} onChange={(e) => setNewInstructor({ ...newInstructor, email: e.target.value })} required />
                                <Mail size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            </div>
                        </div>
                        <div className="input-group" style={{ margin: 0 }}>
                            <label className="input-label" style={{ fontWeight: 600 }}>Secure Password</label>
                            <div style={{ position: 'relative' }}>
                                <input type="password" className="input-field" placeholder="••••••••" style={{ paddingLeft: '2.5rem' }}
                                    value={newInstructor.password} onChange={(e) => setNewInstructor({ ...newInstructor, password: e.target.value })} required />
                                <Key size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ padding: '0 2rem', height: '42px', fontWeight: 600 }}>Create Account</button>
                    </form>
                </div>
            )}

            <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', borderBottom: '1px solid #e2e8f0' }}>
                {['instructors', 'students', 'courses'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                            padding: '1rem 1.5rem',
                            background: 'none',
                            border: 'none',
                            borderBottom: activeTab === tab ? '3px solid var(--primary)' : '3px solid transparent',
                            color: activeTab === tab ? 'var(--primary)' : '#64748b',
                            fontWeight: 700,
                            textTransform: 'capitalize',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="card" style={{ padding: '0', overflow: 'hidden', border: '1px solid #e2e8f0', borderRadius: '16px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <tr>
                            <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                                {activeTab === 'courses' ? 'Course Title' : 'Full Name'}
                            </th>
                            <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                                {activeTab === 'courses' ? 'Instructor' : 'Email Address'}
                            </th>
                            <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                                {activeTab === 'courses' ? 'Enrollment' : 'Account Created'}
                            </th>
                            <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {activeTab === 'instructors' && filteredUsers('instructor').map(user => (
                            <tr key={user._id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}>
                                <td style={{ padding: '1.1.25rem 1.5rem', fontWeight: 600, color: '#1e293b' }}>{user.name}</td>
                                <td style={{ padding: '1.25rem 1.5rem', color: '#64748b' }}>{user.email}</td>
                                <td style={{ padding: '1.25rem 1.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                                    <button onClick={() => handleDeleteUser(user._id)} className="btn btn-danger" style={{ padding: '0.5rem', borderRadius: '8px' }}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {activeTab === 'students' && filteredUsers('student').map(user => (
                            <tr key={user._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600, color: '#1e293b' }}>{user.name}</td>
                                <td style={{ padding: '1.25rem 1.5rem', color: '#64748b' }}>{user.email}</td>
                                <td style={{ padding: '1.25rem 1.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                                    <button onClick={() => handleDeleteUser(user._id)} className="btn btn-danger" style={{ padding: '0.5rem', borderRadius: '8px' }}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {activeTab === 'courses' && courses.map(course => (
                            <tr key={course._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600, color: '#1e293b' }}>{course.title}</td>
                                <td style={{ padding: '1.25rem 1.5rem', color: '#64748b' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Users size={14} /> {course.instructor?.name || 'Unassigned'}
                                    </div>
                                </td>
                                <td style={{ padding: '1.25rem 1.5rem' }}>
                                    <span style={{ padding: '0.35rem 0.85rem', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <Users size={14} /> {course.studentsEnrolled?.length || 0} Learners
                                    </span>
                                </td>
                                <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                    <button onClick={() => navigate(`/course/${course._id}/manage`)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>Manage</button>
                                    <button onClick={() => handleDeleteCourse(course._id)} className="btn btn-danger" style={{ padding: '0.5rem', borderRadius: '8px' }}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const X = ({ size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

export default AdminDashboard;
