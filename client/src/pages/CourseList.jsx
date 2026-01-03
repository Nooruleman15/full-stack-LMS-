import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Search, Clock, Users } from 'lucide-react';

const CourseList = () => {
    const [courses, setCourses] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const { data } = await axios.get(`/api/courses?keyword=${keyword}`);
                setCourses(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, [keyword]);

    return (
        <div className="container">
            <div className="page-header" style={{ flexDirection: 'column', gap: '1.5rem', alignItems: 'center', textAlign: 'center' }}>
                <div>
                    <span className="badge badge-blue">Catalog</span>
                    <h1 style={{ marginTop: '0.5rem' }}>Browse All Courses</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Find the perfect course to upgrade your skills.</p>
                </div>

                <div style={{ position: 'relative', maxWidth: '500px', width: '100%' }}>
                    <input
                        type="text"
                        placeholder="Search for courses (e.g. React, Python)..."
                        className="input-field"
                        style={{ paddingLeft: '3rem', paddingRight: '1rem', height: '3.5rem', borderRadius: '999px', boxShadow: 'var(--shadow-md)' }}
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                    <Search size={20} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                </div>
            </div>

            {loading ? <p style={{ textAlign: 'center' }}>Loading courses...</p> : (
                <div className="grid">
                    {courses.map(course => (
                        <div key={course._id} className="card" style={{ display: 'flex', flexDirection: 'column', padding: '0', overflow: 'hidden', border: 'none', boxShadow: 'var(--shadow-md)' }}>
                            <div style={{ height: '180px', background: 'linear-gradient(120deg, #e0c3fc 0%, #8ec5fc 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                <span style={{ fontSize: '4rem', opacity: 0.8 }}>🎓</span>
                            </div>
                            <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <div style={{ marginBottom: '0.5rem' }}>
                                    <span className="badge badge-blue" style={{ fontSize: '0.7rem' }}>course</span>
                                </div>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{course.title}</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1, lineHeight: '1.6' }}>
                                    {course.description.substring(0, 100)}...
                                </p>

                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: 'auto' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                        <Users size={16} />
                                        <span>{course.instructor?.name || 'Instructor'}</span>
                                    </div>
                                    <Link to={`/course/${course._id}`} style={{ fontWeight: '600', color: 'var(--primary)', fontSize: '0.9rem' }}>
                                        View Details &rarr;
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                    {courses.length === 0 && (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem' }}>
                            <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>No courses found matching your search.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CourseList;
