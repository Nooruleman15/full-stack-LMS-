import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Book, AlignLeft, User, ArrowRight } from 'lucide-react';

const CreateCourse = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [instructorId, setInstructorId] = useState('');
    const [instructors, setInstructors] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchInstructors = async () => {
            try {
                const { data } = await axios.get('/api/auth?role=instructor', {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setInstructors(data);
                if (data.length > 0) {
                    setInstructorId(data[0]._id);
                }
            } catch (error) {
                console.error('Failed to fetch instructors', error);
            }
        };
        fetchInstructors();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!instructorId) {
            alert('Please select an instructor');
            return;
        }
        setLoading(true);
        try {
            const { data } = await axios.post('/api/courses',
                { title, description, instructorId },
                { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
            );
            navigate(`/course/${data._id}/manage`);
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to create course');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '4rem auto', padding: '0 1rem' }}>
            <div className="card" style={{ padding: '3rem', border: 'none', background: 'linear-gradient(145deg, #ffffff, #f8fafc)', boxShadow: '0 20px 50px rgba(0,0,0,0.05)' }}>
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'white', boxShadow: '0 10px 20px rgba(79, 70, 229, 0.2)' }}>
                        <Book size={30} />
                    </div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>Launch New Course</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Create a new learning experience for your students</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div className="input-group">
                        <label className="input-label" style={{ fontSize: '0.95rem', fontWeight: 600, color: '#475569' }}>Course Title</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                className="input-field"
                                style={{ paddingLeft: '2.5rem', height: '3.5rem', fontSize: '1.05rem' }}
                                placeholder="e.g. Advanced Frontend Masterclass"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                            <Book size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label" style={{ fontSize: '0.95rem', fontWeight: 600, color: '#475569' }}>Description</label>
                        <div style={{ position: 'relative' }}>
                            <textarea
                                className="input-field"
                                style={{ paddingLeft: '2.5rem', paddingTop: '1rem', minHeight: '120px', fontSize: '1.05rem' }}
                                placeholder="What will students learn in this course?"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />
                            <AlignLeft size={18} style={{ position: 'absolute', left: '1rem', top: '1.25rem', color: 'var(--text-muted)' }} />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label" style={{ fontSize: '0.95rem', fontWeight: 600, color: '#475569' }}>Assign Instructor</label>
                        <div style={{ position: 'relative' }}>
                            <select
                                className="input-field"
                                style={{ paddingLeft: '2.5rem', height: '3.5rem', fontSize: '1.05rem', appearance: 'none' }}
                                value={instructorId}
                                onChange={(e) => setInstructorId(e.target.value)}
                                required
                            >
                                <option value="" disabled>Select an instructor</option>
                                {instructors.map(inst => (
                                    <option key={inst._id} value={inst._id}>
                                        {inst.name} ({inst.email})
                                    </option>
                                ))}
                            </select>
                            <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        </div>
                    </div>

                    <button
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ height: '4rem', fontSize: '1.2rem', fontWeight: 700, borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginTop: '1rem', boxShadow: '0 15px 30px rgba(79, 70, 229, 0.25)' }}
                    >
                        {loading ? 'Creating...' : <>Initialize Course <ArrowRight size={20} /></>}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateCourse;
