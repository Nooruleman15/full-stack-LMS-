import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Trash2, Edit2, GripVertical, UserPlus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ManageCourse = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [course, setCourse] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [newLesson, setNewLesson] = useState({ title: '', content: '' });
    const [isEditing, setIsEditing] = useState(false);

    // Admin State
    const [studentEmail, setStudentEmail] = useState('');
    const [showStudentForm, setShowStudentForm] = useState(false);
    const [instructors, setInstructors] = useState([]);

    useEffect(() => {
        fetchCourseAndLessons();
    }, [id]);

    const fetchCourseAndLessons = async () => {
        try {
            const { data: courseData } = await axios.get(`/api/courses/${id}`);
            setCourse(courseData);

            const { data: lessonData } = await axios.get(`/api/lessons?courseId=${id}`);
            setLessons(lessonData);

            // Fetch Enrollment Data for students (to see progress)
            const { data: enrollData } = await axios.get(`/api/enrollments/course/${id}`);
            // Map enrollment data to student list or use directly
            // We'll update the render section to use this
            setCourse(prev => ({ ...prev, studentEnrollments: enrollData }));

            if (user?.role === 'admin') {
                const { data: instData } = await axios.get('/api/auth?role=instructor');
                setInstructors(instData);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdateCourse = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`/api/courses/${id}`, {
                title: course.title,
                description: course.description,
                instructorId: course.instructor?._id || course.instructor
            }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
            setIsEditing(false);
            fetchCourseAndLessons();
        } catch (error) {
            alert('Update failed');
        }
    };

    const handleAddLesson = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/lessons', {
                ...newLesson,
                courseId: id,
                order: lessons.length + 1
            }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
            setNewLesson({ title: '', content: '' });
            fetchCourseAndLessons();
        } catch (error) {
            alert('Failed to add lesson');
        }
    };

    const handleDeleteLesson = async (lessonId) => {
        if (window.confirm('Delete this lesson?')) {
            try {
                await axios.delete(`/api/lessons/${lessonId}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                fetchCourseAndLessons();
            } catch (error) {
                alert('Failed');
            }
        }
    };

    const handleAddStudent = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/enrollments/admin', {
                courseId: id,
                email: studentEmail
            }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
            setStudentEmail('');
            setShowStudentForm(false);
            fetchCourseAndLessons();
            alert('Student enrolled successfully');
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to enroll student');
        }
    };

    const handleRemoveStudent = async (studentId) => {
        if (window.confirm('Remove this student from the course?')) {
            try {
                await axios.delete('/api/enrollments/admin', {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                    data: { courseId: id, studentId }
                });
                fetchCourseAndLessons();
            } catch (error) {
                alert('Failed to remove student');
            }
        }
    };

    if (!course) return <div className="container">Loading...</div>;

    const isAdmin = user?.role === 'admin';
    const isInstructor = user?.role === 'instructor';
    const currentInstructorId = (course.instructor?._id || course.instructor)?.toString();
    const canManageLessons = isInstructor && user._id.toString() === currentInstructorId;

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <div className="card" style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h2>Course Details</h2>
                    {(isAdmin || (isInstructor && user._id.toString() === currentInstructorId)) && (
                        <button className="btn btn-secondary" onClick={() => setIsEditing(!isEditing)}>
                            {isEditing ? 'Cancel' : 'Edit Details'}
                        </button>
                    )}
                </div>
                {isEditing ? (
                    <form onSubmit={handleUpdateCourse}>
                        <div className="input-group">
                            <label className="input-label">Title</label>
                            <input
                                className="input-field"
                                value={course.title}
                                onChange={(e) => setCourse({ ...course, title: e.target.value })}
                                required
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Description</label>
                            <textarea
                                className="input-field"
                                rows="3"
                                value={course.description}
                                onChange={(e) => setCourse({ ...course, description: e.target.value })}
                                required
                            />
                        </div>
                        {isAdmin && (
                            <div className="input-group">
                                <label className="input-label" style={{ color: course.instructor?.role === 'admin' ? 'var(--error)' : 'inherit' }}>
                                    {course.instructor?.role === 'admin' ? '⚠️ Reassign to Actual Instructor' : 'Assigned Instructor'}
                                </label>
                                <select
                                    className="input-field"
                                    style={{ border: course.instructor?.role === 'admin' ? '1px solid var(--error)' : 'inherit' }}
                                    value={course.instructor?._id || course.instructor}
                                    onChange={(e) => setCourse({ ...course, instructor: e.target.value })}
                                    required
                                >
                                    <option value="" disabled>Select an instructor</option>
                                    {instructors.map(inst => (
                                        <option key={inst._id} value={inst._id}>
                                            {inst.name} ({inst.email})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <button className="btn btn-primary" style={{ width: '100%' }}>Save Changes</button>
                    </form>
                ) : (
                    <div>
                        <h3>{course.title}</h3>
                        <p>{course.description}</p>
                        <div style={{ marginTop: '1rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ padding: '0.5rem', background: 'var(--bg-page)', borderRadius: '50%', color: course.instructor?.role === 'admin' ? 'var(--error)' : 'var(--primary)' }}>
                                <UserPlus size={16} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <div>
                                    <strong>Instructor:</strong> {course.instructor?.name || 'Loading...'}
                                    {course.instructor?.role === 'admin' && <span style={{ color: 'var(--error)', fontWeight: 'bold' }}> (⚠️ ERROR: ADMIN ASSIGNED)</span>}
                                </div>
                                {course.instructor?.email && <span style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>{course.instructor.email}</span>}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start', gap: '2rem' }}>
                {/* Column 1: Lessons */}
                <div>
                    <h3>Lessons ({lessons.length})</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                        {lessons.map((lesson) => (
                            <div key={lesson._id} className="card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <GripVertical size={16} color="var(--text-light)" />
                                    <span>{lesson.title}</span>
                                </div>
                                {canManageLessons && (
                                    <button onClick={() => handleDeleteLesson(lesson._id)} className="btn btn-danger" style={{ padding: '0.25rem' }}>
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>
                        ))}
                        {lessons.length === 0 && <p style={{ color: 'var(--text-light)' }}>No lessons added yet.</p>}
                    </div>

                    {canManageLessons && (
                        <div className="card" style={{ marginTop: '2rem' }}>
                            <h3>Add New Lesson</h3>
                            <form onSubmit={handleAddLesson} style={{ marginTop: '1rem' }}>
                                <div className="input-group">
                                    <label className="input-label">Lesson Title</label>
                                    <input
                                        className="input-field"
                                        value={newLesson.title}
                                        onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Content / Video URL</label>
                                    <textarea
                                        className="input-field"
                                        rows="4"
                                        value={newLesson.content}
                                        onChange={(e) => setNewLesson({ ...newLesson, content: e.target.value })}
                                        required
                                        placeholder="Paste video URL or type lesson content here..."
                                    />
                                </div>
                                <button className="btn btn-primary" style={{ width: '100%' }}>
                                    <Plus size={18} /> Add Lesson
                                </button>
                            </form>
                        </div>
                    )}
                </div>

                {/* Column 2: Students */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3>Enrolled Students ({course.studentsEnrolled?.length || 0})</h3>
                        {isAdmin && (
                            <button className="btn btn-secondary" onClick={() => setShowStudentForm(!showStudentForm)}>
                                <UserPlus size={18} /> Add Student
                            </button>
                        )}
                    </div>

                    {isAdmin && showStudentForm && (
                        <div className="card" style={{ marginTop: '1rem', padding: '1rem' }}>
                            <form onSubmit={handleAddStudent} style={{ display: 'flex', gap: '0.5rem' }}>
                                <input
                                    type="email"
                                    className="input-field"
                                    placeholder="Student Email"
                                    value={studentEmail}
                                    onChange={(e) => setStudentEmail(e.target.value)}
                                    required
                                />
                                <button type="submit" className="btn btn-primary">Add</button>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowStudentForm(false)}><X size={18} /></button>
                            </form>
                        </div>
                    )}

                    <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {course.studentEnrollments?.map((enrollment) => (
                            <div key={enrollment._id} className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{enrollment.student.name}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{enrollment.student.email}</div>
                                    </div>
                                    {isAdmin && (
                                        <button onClick={() => handleRemoveStudent(enrollment.student._id)} className="btn btn-danger" style={{ padding: '0.25rem' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                                <div style={{ background: 'var(--bg-page)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 600 }}>
                                        <span>Course Progress</span>
                                        <span>{Math.round(enrollment.progress)}%</span>
                                    </div>
                                    <div className="progress-container" style={{ margin: 0, height: '6px' }}>
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${enrollment.progress}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {(!course.studentEnrollments || course.studentEnrollments.length === 0) && (
                            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No students enrolled yet.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageCourse;
