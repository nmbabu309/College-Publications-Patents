import { useState, useEffect, useRef } from 'react';
import { Save, User, Mail, Building2, Users, FileText, Calendar, Link, CheckCircle2, Sparkles, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { isValidEmailDomain, getEmailDomainError, ALLOWED_EMAIL_DOMAINS } from '../../config/constants';
import api from '../../api/axios';
import CustomDatePicker from '../common/CustomDatePicker';

const UploadForm = ({ onSuccess, initialData = null, onClose, hideSuccessPopup = false }) => {
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });
    const formRef = useRef(null);

    const initialForm = {
        email: '',
        facultyName: '',
        designation: '',
        customDesignation: '',
        department: '',
        coApplicants: '',
        patentId: '',
        patentTitle: '',
        approvalType: '',
        dateOfApproval: '',
        documentLink: '',
        authors: '',
        customRole: ''
    };

    const [formData, setFormData] = useState(initialForm);
    const [showOtherDesignation, setShowOtherDesignation] = useState(false);
    const [showOtherAuthors, setShowOtherAuthors] = useState(false);
    const [validationErrors, setValidationErrors] = useState({ email: '' });
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);

    const validateEmail = (email) => {
        if (!email || email.trim() === '') return '';
        if (!isValidEmailDomain(email)) {
            return getEmailDomainError();
        }
        return '';
    };

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
            const standardDesignations = ['Professor', 'Associate Professor', 'Assistant Professor', 'Research Scholar', ''];
            if (!standardDesignations.includes(initialData.designation)) {
                setShowOtherDesignation(true);
                setFormData(prev => ({ ...prev, customDesignation: initialData.designation, designation: 'Other' }));
            }
            // Check if authors is a custom role (not in predefined list)
            const standardAuthors = ['1st Author', '2nd Author', '3rd Author', '4th Author', '5th Author', ''];
            if (initialData.authors && !standardAuthors.includes(initialData.authors)) {
                setShowOtherAuthors(true);
                setFormData(prev => ({ ...prev, customRole: initialData.authors, authors: 'Others' }));
            }
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'designation') {
            if (value === 'Other') {
                setShowOtherDesignation(true);
                setFormData(prev => ({ ...prev, designation: 'Other', customDesignation: '' }));
                return;
            } else {
                setShowOtherDesignation(false);
                setFormData(prev => ({ ...prev, designation: value, customDesignation: '' }));
                return;
            }
        }

        if (name === 'authors') {
            if (value === 'Others') {
                setShowOtherAuthors(true);
                setFormData(prev => ({ ...prev, authors: 'Others', customRole: '' }));
                return;
            } else {
                setShowOtherAuthors(false);
                setFormData(prev => ({ ...prev, authors: value, customRole: '' }));
                return;
            }
        }

        if (name === 'email') {
            const error = validateEmail(value);
            setValidationErrors(prev => ({ ...prev, email: error }));
        }

        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (formRef.current && !formRef.current.reportValidity()) {
            return;
        }

        setLoading(true);
        setMsg({ type: '', text: '' });

        const emailError = validateEmail(formData.email);

        if (emailError) {
            setValidationErrors({ email: emailError });
            setMsg({ type: 'error', text: 'Please fix validation errors before submitting.' });
            setLoading(false);
            return;
        }

        try {
            // Use customDesignation if "Other" is selected, and customRole if "Others" is selected for authors
            const submitData = {
                ...formData,
                designation: showOtherDesignation ? formData.customDesignation : formData.designation,
                authors: showOtherAuthors ? formData.customRole : formData.authors
            };

            if (initialData) {
                await api.put('/form/formEntryUpdate', submitData);
                setMsg({ type: 'success', text: 'Patent updated successfully!' });
            } else {
                await api.post('/form/formEntry', submitData);
                setMsg({ type: 'success', text: 'Patent submitted successfully!' });
                setFormData(initialForm);
                setShowOtherDesignation(false);
                setShowOtherAuthors(false);
            }

            if (!hideSuccessPopup) {
                setShowSuccessPopup(true);
                setTimeout(() => setShowSuccessPopup(false), 4000);
            }

            setTimeout(() => {
                if (onSuccess) onSuccess();
                if (onClose && !initialData) {
                    onClose();
                }
            }, 1500);

        } catch (err) {
            console.error(err);
            setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save patent. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm hover:border-slate-300";
    const labelClass = "flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2";
    const sectionClass = "p-6 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow";

    return (
        <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-6">
            <AnimatePresence>
                {msg.text && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`p-4 rounded-xl text-sm font-medium flex items-center gap-3 ${msg.type === 'success'
                            ? 'bg-green-50 text-green-700 border-2 border-green-200'
                            : 'bg-red-50 text-red-700 border-2 border-red-200'
                            }`}
                    >
                        {msg.type === 'success' ? <CheckCircle2 size={20} /> : <Sparkles size={20} />}
                        {msg.text}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Faculty Information */}
            <div className={sectionClass}>
                <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-100 rounded-lg">
                        <User size={18} className="text-indigo-600" />
                    </div>
                    Faculty Information
                </h3>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>
                                <Mail size={16} className="text-indigo-500" />
                                Email *
                            </label>
                            <input
                                required
                                type="email"
                                name="email"
                                value={formData.email || ''}
                                onChange={handleChange}
                                className={`${inputClass} ${validationErrors.email ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : ''}`}
                                placeholder={ALLOWED_EMAIL_DOMAINS.length > 0 ? `name@${ALLOWED_EMAIL_DOMAINS[0]}` : "name@example.com"}
                            />
                            {validationErrors.email && (
                                <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                                    <span className="font-semibold">⚠</span> {validationErrors.email}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelClass}>
                                <User size={16} className="text-indigo-500" />
                                Faculty Name *
                            </label>
                            <input
                                required
                                name="facultyName"
                                value={formData.facultyName || ''}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Dr. John Doe"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>
                                <Award size={16} className="text-indigo-500" />
                                Designation *
                            </label>
                            <select
                                required
                                name="designation"
                                value={showOtherDesignation ? 'Other' : (formData.designation || '')}
                                onChange={handleChange}
                                className={inputClass}
                            >
                                <option value="">Select Designation</option>
                                <option value="Professor">Professor</option>
                                <option value="Associate Professor">Associate Professor</option>
                                <option value="Assistant Professor">Assistant Professor</option>
                                <option value="Research Scholar">Research Scholar</option>
                                <option value="Other">Other</option>
                            </select>

                            <AnimatePresence>
                                {showOtherDesignation && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="mt-2"
                                    >
                                        <input
                                            required={showOtherDesignation}
                                            name="customDesignation"
                                            value={formData.customDesignation || ''}
                                            onChange={handleChange}
                                            className={inputClass}
                                            placeholder="Enter your designation"
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div>
                            <label className={labelClass}>
                                <Building2 size={16} className="text-indigo-500" />
                                Department *
                            </label>
                            <select
                                required
                                name="department"
                                value={formData.department || ''}
                                onChange={handleChange}
                                className={inputClass}
                            >
                                <option value="">Select Department</option>
                                <option value="CSE">CSE</option>
                                <option value="ECE">ECE</option>
                                <option value="EEE">EEE</option>
                                <option value="MECH">MECH</option>
                                <option value="CIVIL">CIVIL</option>
                                <option value="IT">IT</option>
                                <option value="AIML">AIML</option>
                                <option value="CSD">CSD</option>
                                <option value="CSM">CSM</option>
                                <option value="FED">FED</option>
                                <option value="MBA">MBA</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>
                            <Users size={16} className="text-indigo-500" />
                            Co-Applicants
                        </label>
                        <input
                            name="coApplicants"
                            value={formData.coApplicants || ''}
                            onChange={handleChange}
                            className={inputClass}
                            placeholder="John Smith, Jane Doe, Bob Johnson (separate with commas)"
                        />
                    </div>

                    <div>
                        <label className={labelClass}>
                            <Award size={16} className="text-indigo-500" />
                            Author Position *
                        </label>
                        <select
                            required
                            name="authors"
                            value={showOtherAuthors ? 'Others' : (formData.authors || '')}
                            onChange={handleChange}
                            className={inputClass}
                        >
                            <option value="">Select Author Position</option>
                            <option value="1st Author">1st Author</option>
                            <option value="2nd Author">2nd Author</option>
                            <option value="3rd Author">3rd Author</option>
                            <option value="4th Author">4th Author</option>
                            <option value="5th Author">5th Author</option>
                            <option value="Others">Others</option>
                        </select>

                        <AnimatePresence>
                            {showOtherAuthors && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-2"
                                >
                                    <input
                                        required={showOtherAuthors}
                                        name="customRole"
                                        value={formData.customRole || ''}
                                        onChange={handleChange}
                                        className={inputClass}
                                        placeholder="e.g., Research Contributor, Technical Advisor"
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Patent Details */}
            <div className={sectionClass}>
                <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <div className="p-1.5 bg-green-100 rounded-lg">
                        <FileText size={18} className="text-green-600" />
                    </div>
                    Patent Details
                </h3>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>
                                <FileText size={16} className="text-green-500" />
                                Patent ID Number *
                            </label>
                            <input
                                required
                                name="patentId"
                                value={formData.patentId || ''}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="US1234567"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                <Award size={16} className="text-green-500" />
                                Type of Approval *
                            </label>
                            <select
                                required
                                name="approvalType"
                                value={formData.approvalType || ''}
                                onChange={handleChange}
                                className={inputClass}
                            >
                                <option value="">Select Approval Type</option>
                                <option value="Granted">Granted</option>
                                <option value="Published">Published</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>
                            <FileText size={16} className="text-green-500" />
                            Patent Title *
                        </label>
                        <textarea
                            required
                            rows="2"
                            name="patentTitle"
                            value={formData.patentTitle || ''}
                            onChange={handleChange}
                            className={inputClass}
                            placeholder="Innovative Method for Renewable Energy Generation..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <CustomDatePicker
                                label="Date of Publication/Grant"
                                required={true}
                                value={formData.dateOfApproval}
                                onChange={(val) => setFormData(prev => ({ ...prev, dateOfApproval: val }))}
                                maxDate={new Date().toISOString().split('T')[0]}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                <Link size={16} className="text-green-500" />
                                Document Link *
                            </label>
                            <input
                                required
                                type="url"
                                name="documentLink"
                                value={formData.documentLink || ''}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="https://patents.google.com/patent/..."
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Submit Button */}
            <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {loading ? (
                    <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Submitting...
                    </>
                ) : (
                    <>
                        <Save size={20} />
                        {initialData ? 'Update Patent' : 'Submit Patent'}
                    </>
                )}
            </motion.button>

            {/* Success Popup */}
            <AnimatePresence>
                {showSuccessPopup && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className="fixed bottom-8 right-8 bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl z-50 flex items-center gap-3"
                    >
                        <CheckCircle2 size={24} />
                        <span className="font-semibold">{initialData ? 'Patent Updated!' : 'Patent Submitted!'}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </form>
    );
};

export default UploadForm;
