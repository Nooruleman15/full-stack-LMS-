import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react';

const LessonView = () => {
    const { courseId, lessonId } = useParams();
    const navigate = useNavigate();
    const [lesson, setLesson] = useState(null);
    const [allLessons, setAllLessons] = useState([]);
    const [completed, setCompleted] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Get all lessons to determine next/prev
                const { data: lessons } = await axios.get(`/api/lessons?courseId=${courseId}`);
                setAllLessons(lessons);

                const current = lessons.find(l => l._id === lessonId);
                setLesson(current);

                // Check completion status
                const { data: enrollments } = await axios.get('/api/enrollments/my');
                const enrollment = enrollments.find(e => e.course?._id === courseId);
                if (enrollment && enrollment.completedLessons?.some(cl => (cl._id || cl) === lessonId)) {
                    setCompleted(true);
                }
            } catch (error) {
                console.error(error);
                navigate(`/course/${courseId}`);
            }
        };
        fetchData();
    }, [courseId, lessonId, navigate]);

    const handleComplete = async () => {
        try {
            await axios.put('/api/enrollments/progress', { courseId, lessonId });
            setCompleted(true);
        } catch (error) {
            console.error(error);
        }
    };

    if (!lesson) return <div className="container">Loading...</div>;

    const currentIndex = allLessons.findIndex(l => l._id === lessonId);
    const nextLesson = allLessons[currentIndex + 1];
    const prevLesson = allLessons[currentIndex - 1];

    return (
        <div className="container" style={{ marginTop: '2rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '2', minWidth: '300px' }}>
                <div className="card">
                    <div style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)', marginBottom: '1rem' }}>
                        <Link to={`/course/${courseId}`} style={{ fontSize: '0.875rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <ChevronLeft size={16} /> Back to Course
                        </Link>
                        <h1 style={{ marginTop: '0.5rem' }}>{lesson.title}</h1>
                    </div>

                    <div style={{ minHeight: '300px', background: 'var(--background)', borderRadius: '0.5rem', padding: '1.5rem', marginBottom: '2rem' }}>
                        {/* If content is a URL to video, embed it. Else show text. Simple heuristic: starts with http */}
                        {lesson.content.startsWith('http') && (lesson.content.includes('youtube') || lesson.content.includes('vimeo') || lesson.content.endsWith('.mp4')) ? (
                            <div style={{ aspectRatio: '16/9', background: 'black', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                {/* Simply displaying link for now as embedding implies complexity with iframes sanitization */}
                                <a href={lesson.content} target="_blank" rel="noopener noreferrer" style={{ color: 'white', textDecoration: 'underline' }}>
                                    Open Video Resource
                                </a>
                            </div>
                        ) : (
                            <p style={{ whiteSpace: 'pre-wrap' }}>{lesson.content}</p>
                        )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <button
                            onClick={handleComplete}
                            disabled={completed}
                            className={`btn ${completed ? 'btn-secondary' : 'btn-primary'}`}
                        >
                            {completed ? (
                                <>
                                    <CheckCircle size={18} /> Completed
                                </>
                            ) : 'Mark as Complete'}
                        </button>

                        {nextLesson && (
                            <Link to={`/course/${courseId}/lesson/${nextLesson._id}`} className="btn btn-secondary">
                                Next Lesson <ChevronRight size={18} />
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            <div style={{ flex: '1', minWidth: '250px' }}>
                <div className="card">
                    <h3>Course Content</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                        {allLessons.map((l, idx) => (
                            <Link
                                to={`/course/${courseId}/lesson/${l._id}`}
                                key={l._id}
                                style={{
                                    padding: '0.75rem',
                                    borderRadius: '0.5rem',
                                    background: l._id === lessonId ? 'var(--primary)' : 'transparent',
                                    color: l._id === lessonId ? 'white' : 'var(--text)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem'
                                }}
                            >
                                <span style={{ fontSize: '0.875rem', fontWeight: '600', opacity: 0.8 }}>{idx + 1}.</span>
                                <span style={{ fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.title}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LessonView;
