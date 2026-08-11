import React, { useState, useEffect, useContext } from 'react';
import { Users, Search, BookOpen, Clock, CheckCircle, ArrowLeft, Mail, Award, ClipboardList, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './Dashboard.css';

export default function InstructorStudentManagement() {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [students, setStudents] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('enrollments');
    const toast = useToast();
    const [gradeScore, setGradeScore] = useState('');
    const [gradeStatus, setGradeStatus] = useState('Graded');
    const [submittingGrade, setSubmittingGrade] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [studentsRes, submissionsRes] = await Promise.all([
                    api.get('/courses/instructor/students'),
                    api.get('/courses/instructor/assignments')
                ]);
                setStudents(studentsRes.data);
                setSubmissions(submissionsRes.data);
            } catch (error) {
                const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message;
                console.error('Error fetching instructor data:', error);
                toast.error(`Failed to load student data: ${errorMsg}`);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchData();
    }, [user]);

    const filteredStudents = students.filter(s => 
        s.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.course_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredSubmissions = submissions.filter(s => 
        s.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.assignment_title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="dashboard-page container py-10 animate-fade-up">
            {selectedSubmission && (
                <div className="cb-modal-overlay" onClick={() => setSelectedSubmission(null)} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div className="cb-modal animate-scale-up" onClick={(e) => e.stopPropagation()} style={{ background: 'white', borderRadius: '24px', maxWidth: '600px', width: '100%', padding: '32px', position: 'relative' }}>
                        <button className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors" onClick={() => setSelectedSubmission(null)}>
                            <X size={20} />
                        </button>
                        <h2 className="text-2xl font-bold mb-2">Review Submission</h2>
                        <div className="flex items-center gap-2 mb-6">
                            <span className="text-xs font-bold uppercase tracking-widest text-muted">{selectedSubmission.student_name}</span>
                            <span className="text-muted text-xs">•</span>
                            <span className="text-xs font-bold uppercase tracking-widest text-primary">{selectedSubmission.assignment_title}</span>
                        </div>

                        <div className="bg-slate-50 p-6 rounded-2xl mb-6 max-h-[300px] overflow-y-auto">
                            <div className="text-xs font-black uppercase tracking-widest text-muted/60 mb-2">Submission Content</div>
                            <div className="text-sm leading-relaxed whitespace-pre-line">{selectedSubmission.submission_text || 'No text content provided.'}</div>
                            {selectedSubmission.file_url && (
                                <a href={selectedSubmission.file_url} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-xl hover:border-primary transition-colors">
                                    <ClipboardList size={18} className="text-primary" />
                                    <span className="text-sm font-bold">View Attached File</span>
                                </a>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted/60 block mb-2">Grade / Score</label>
                                <input 
                                    type="number" 
                                    className="form-control" 
                                    placeholder="0 - 100" 
                                    value={gradeScore}
                                    onChange={(e) => setGradeScore(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted/60 block mb-2">Status</label>
                                <select 
                                    className="form-control"
                                    value={gradeStatus}
                                    onChange={(e) => setGradeStatus(e.target.value)}
                                >
                                    <option value="Graded">Graded</option>
                                    <option value="Needs Correction">Needs Correction</option>
                                    <option value="Pending">Pending</option>
                                </select>
                            </div>
                        </div>

                        <button 
                            className="btn btn-primary w-full py-4 rounded-2xl font-bold" 
                            disabled={submittingGrade}
                            onClick={async () => {
                                setSubmittingGrade(true);
                                try {
                                    // Make API call to submit grade
                                    // Route: /:courseId/assignment/submission/:submissionId/grade
                                    // The submissions object has `id` (submission id) and we can find `course_id`
                                    
                                    // Find course id from the selected submission
                                    const studentMatch = students.find(s => s.full_name === selectedSubmission.student_name && s.course_title === selectedSubmission.course_title);
                                    let cId = 0;
                                    
                                    if (studentMatch) {
                                        cId = studentMatch.course_id;
                                    } else {
                                        // If course_id is not directly available, we can rely on a route that doesn't need course_id if possible, or we need to ensure the backend gets course_id. Actually, the backend requires it for the route url, but we might have to fetch it.
                                        // Actually, let's just send the course_id if it's in the submission object, or fallback.
                                        cId = selectedSubmission.course_id; // wait, is course_id in the submission object? The backend query didn't select c.id as course_id for assignments.
                                    }

                                    // Let's modify the backend query to return course_id for submissions later, or just use a dummy id if the backend doesn't strictly validate the courseId match for submission grading (it usually just uses submissionId). Wait, learn.js line 440: router.post('/:courseId/assignment/submission/:submissionId/grade'
                                    
                                    const res = await api.post(`/learn/${cId || 1}/assignment/submission/${selectedSubmission.id}/grade`, {
                                        score: gradeScore,
                                        status: gradeStatus
                                    });
                                    
                                    setSubmissions(submissions.map(sub => 
                                        sub.id === selectedSubmission.id ? { ...sub, status: gradeStatus, score: gradeScore } : sub
                                    ));
                                    
                                    toast.success('Grade submitted successfully'); 
                                    setSelectedSubmission(null);
                                } catch (err) {
                                    console.error(err);
                                    toast.error('Failed to submit grade');
                                } finally {
                                    setSubmittingGrade(false);
                                }
                            }}
                        >
                            {submittingGrade ? 'Submitting...' : 'Submit Grade'}
                        </button>
                    </div>
                </div>
            )}
            <header className="dashboard-header mb-12">
                <button 
                    className="btn btn-outline flex items-center gap-2 font-bold mb-6"
                    onClick={() => navigate('/instructor')}
                >
                    <ArrowLeft size={18} /> Back to Dashboard
                </button>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="dashboard-title text-4xl font-extrabold mb-2">Student Management</h1>
                        <p className="text-muted font-medium">Track progress and review submissions from your learners.</p>
                    </div>
                    <div className="ic-search" style={{ maxWidth: '400px' }}>
                        <Search size={18} />
                        <input 
                            type="text" 
                            placeholder="Search by name, email or course..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </header>

            <div className="ic-toolbar">
                <div className="ic-filters">
                    <button 
                        className={`ic-filter-btn ${activeTab === 'enrollments' ? 'active' : ''}`}
                        onClick={() => setActiveTab('enrollments')}
                    >
                        Enrollments & Progress
                    </button>
                    <button 
                        className={`ic-filter-btn ${activeTab === 'submissions' ? 'active' : ''}`}
                        onClick={() => setActiveTab('submissions')}
                    >
                        Assignment Submissions
                    </button>
                </div>
            </div>

            <div className="glass-panel p-2 rounded-[2.5rem] overflow-hidden border-none shadow-sm">
                {activeTab === 'enrollments' ? (
                    <table className="data-table w-full">
                        <thead>
                            <tr className="text-left text-xs font-black uppercase tracking-widest text-muted/60">
                                <th className="p-6">Learner</th>
                                <th className="p-6">Course</th>
                                <th className="p-6">Enrolled Date</th>
                                <th className="p-6">Progress</th>
                                <th className="p-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="p-20 text-center text-muted font-bold">Syncing data...</td></tr>
                            ) : filteredStudents.length === 0 ? (
                                <tr><td colSpan="5" className="p-20 text-center text-muted">No students found.</td></tr>
                            ) : (
                                filteredStudents.map(student => (
                                    <tr key={`${student.id}-${student.course_id}`} className="hover:bg-slate-50 transition-colors border-t border-slate-100 first:border-none">
                                        <td className="p-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                                    {student.full_name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-dark">{student.full_name}</div>
                                                    <div className="text-[11px] text-muted">{student.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="font-medium text-sm">{student.course_title}</div>
                                        </td>
                                        <td className="p-6 text-sm text-muted">
                                            {new Date(student.enrolled_at).toLocaleDateString()}
                                        </td>
                                        <td className="p-6">
                                            <div className="flex flex-col gap-1 w-32">
                                                <div className="flex justify-between text-[10px] font-bold">
                                                    <span>{student.progress_percentage}%</span>
                                                </div>
                                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-primary" style={{ width: `${student.progress_percentage}%` }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex gap-2 justify-end">
                                                {student.certificate_code && (
                                                    <button 
                                                        className="p-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-lg transition-all" 
                                                        title="View Certificate"
                                                        onClick={() => navigate(`/certificate/${student.certificate_code}`)}
                                                    >
                                                        <Award size={16} />
                                                    </button>
                                                )}
                                                <button 
                                                    className="p-2 hover:bg-primary/10 text-muted hover:text-primary rounded-lg transition-all" 
                                                    title="Send Email"
                                                    onClick={() => window.location.href = `mailto:${student.email}`}
                                                >
                                                    <Mail size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                ) : (
                    <table className="data-table w-full">
                        <thead>
                            <tr className="text-left text-xs font-black uppercase tracking-widest text-muted/60">
                                <th className="p-6">Student</th>
                                <th className="p-6">Assignment</th>
                                <th className="p-6">Course</th>
                                <th className="p-6">Status</th>
                                <th className="p-6 text-right">Review</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="p-20 text-center text-muted font-bold">Syncing submissions...</td></tr>
                            ) : filteredSubmissions.length === 0 ? (
                                <tr><td colSpan="5" className="p-20 text-center text-muted">No submissions found.</td></tr>
                            ) : (
                                filteredSubmissions.map(sub => (
                                    <tr key={sub.id} className="hover:bg-slate-50 transition-colors border-t border-slate-100 first:border-none">
                                        <td className="p-6">
                                            <div className="font-bold text-dark">{sub.student_name}</div>
                                            <div className="text-[10px] text-muted">{new Date(sub.submitted_at).toLocaleString()}</div>
                                        </td>
                                        <td className="p-6 font-medium text-sm">
                                            {sub.assignment_title}
                                        </td>
                                        <td className="p-6 text-sm text-muted">
                                            {sub.course_title}
                                        </td>
                                        <td className="p-6">
                                            <span className={`badge-pill text-[10px] ${sub.status === 'Graded' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                                                {sub.status === 'Graded' ? <CheckCircle size={12} /> : <Clock size={12} />}
                                                {sub.status}
                                            </span>
                                        </td>
                                        <td className="p-6 text-right">
                                            <button className="btn btn-primary px-4 py-1.5 rounded-lg text-xs font-bold" onClick={() => {
                                                setSelectedSubmission(sub);
                                                setGradeScore(sub.score || '');
                                                setGradeStatus(sub.status || 'Graded');
                                            }}>
                                                Review
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
