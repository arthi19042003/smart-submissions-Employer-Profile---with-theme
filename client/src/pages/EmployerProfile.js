import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './EmployerProfile.css';

const EmployerProfile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    address: '',
    companyWebsite: '',
    companyPhone: '',
    companyAddress: '',
    companyLocation: '',
    organization: '',
    costCenter: '',
    department: '',
    projectSponsors: [],
    preferredCommunicationMode: 'Email'
  });

  const [projects, setProjects] = useState([]);
  const [sponsorInput, setSponsorInput] = useState('');

  useEffect(() => {
    if (user?.employerProfile) {
      setFormData({
        address: user.employerProfile.address || '',
        companyWebsite: user.employerProfile.companyWebsite || '',
        companyPhone: user.employerProfile.companyPhone || '',
        companyAddress: user.employerProfile.companyAddress || '',
        companyLocation: user.employerProfile.companyLocation || '',
        organization: user.employerProfile.organization || '',
        costCenter: user.employerProfile.costCenter || '',
        department: user.employerProfile.department || '',
        projectSponsors: user.employerProfile.projectSponsors || [],
        preferredCommunicationMode: user.employerProfile.preferredCommunicationMode || 'Email'
      });
      setProjects(user.employerProfile.projects || []);
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddSponsor = () => {
    if (sponsorInput.trim() && !formData.projectSponsors.includes(sponsorInput.trim())) {
      setFormData({
        ...formData,
        projectSponsors: [...formData.projectSponsors, sponsorInput.trim()]
      });
      setSponsorInput('');
    }
  };

  const handleRemoveSponsor = (sponsor) => {
    setFormData({
      ...formData,
      projectSponsors: formData.projectSponsors.filter(s => s !== sponsor)
    });
  };

  const handleAddProject = () => {
    setProjects([...projects, {
      projectName: '',
      teamSize: 0,
      teamMembers: []
    }]);
  };

  const handleProjectChange = (index, field, value) => {
    const updatedProjects = [...projects];
    updatedProjects[index][field] = value;
    setProjects(updatedProjects);
  };

  const handleRemoveProject = (index) => {
    setProjects(projects.filter((_, i) => i !== index));
  };

  const handleAddTeamMember = (projectIndex) => {
    const updatedProjects = [...projects];
    updatedProjects[projectIndex].teamMembers.push({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: ''
    });
    setProjects(updatedProjects);
  };

  const handleTeamMemberChange = (projectIndex, memberIndex, field, value) => {
    const updatedProjects = [...projects];
    updatedProjects[projectIndex].teamMembers[memberIndex][field] = value;
    setProjects(updatedProjects);
  };

  const handleRemoveTeamMember = (projectIndex, memberIndex) => {
    const updatedProjects = [...projects];
    updatedProjects[projectIndex].teamMembers = updatedProjects[projectIndex].teamMembers.filter((_, i) => i !== memberIndex);
    setProjects(updatedProjects);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await axios.put('/api/profile/employer', {
        ...formData,
        projects
      });

      updateUser(response.data.user);
      setMessage({ type: 'success', text: 'Employer profile updated successfully!' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update profile'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="employer-profile-container">
        <h1>Employer Profile</h1>
        <p className="subtitle">Manage your company information and projects</p>

        <form onSubmit={handleSubmit}>
          {/* Company Information */}
          <div className="card">
            <h2>Company Information</h2>

            <div className="form-group">
              <label>Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter address"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Company Website</label>
                <input
                  type="url"
                  name="companyWebsite"
                  value={formData.companyWebsite}
                  onChange={handleChange}
                  placeholder="https://www.company.com"
                />
              </div>

              <div className="form-group">
                <label>Company Phone</label>
                <input
                  type="tel"
                  name="companyPhone"
                  value={formData.companyPhone}
                  onChange={handleChange}
                  placeholder="(123) 456-7890"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Company Address</label>
                <input
                  type="text"
                  name="companyAddress"
                  value={formData.companyAddress}
                  onChange={handleChange}
                  placeholder="Street address"
                />
              </div>

              <div className="form-group">
                <label>Company Location</label>
                <input
                  type="text"
                  name="companyLocation"
                  value={formData.companyLocation}
                  onChange={handleChange}
                  placeholder="City, State, Country"
                />
              </div>
            </div>
          </div>

          {/* Organization Details */}
          <div className="card">
            <h2>Organization Details</h2>

            <div className="form-row">
              <div className="form-group">
                <label>Organization</label>
                <input
                  type="text"
                  name="organization"
                  value={formData.organization}
                  onChange={handleChange}
                  placeholder="Organization name"
                />
              </div>

              <div className="form-group">
                <label>Cost Center</label>
                <input
                  type="text"
                  name="costCenter"
                  value={formData.costCenter}
                  onChange={handleChange}
                  placeholder="Cost center code"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Department</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="Department name"
              />
            </div>

            <div className="form-group">
              <label>Preferred Communication Mode</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="preferredCommunicationMode"
                    value="Email"
                    checked={formData.preferredCommunicationMode === 'Email'}
                    onChange={handleChange}
                  />
                  <span>Email</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="preferredCommunicationMode"
                    value="Phone"
                    checked={formData.preferredCommunicationMode === 'Phone'}
                    onChange={handleChange}
                  />
                  <span>Phone</span>
                </label>
              </div>
            </div>
          </div>

          {/* Project Sponsors */}
          <div className="card">
            <h2>Project Sponsors</h2>
            <p className="field-hint">Add key stakeholders and sponsors</p>
            <div className="tag-input-section">
              <div className="tag-input-wrapper">
                <input
                  type="text"
                  value={sponsorInput}
                  onChange={(e) => setSponsorInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSponsor())}
                  placeholder="Add sponsor name"
                />
                <button type="button" onClick={handleAddSponsor} className="btn btn-secondary">
                  Add
                </button>
              </div>
              <div className="tags-list">
                {formData.projectSponsors.map((sponsor, index) => (
                  <span key={index} className="tag sponsor-tag">
                    {sponsor}
                    <button type="button" onClick={() => handleRemoveSponsor(sponsor)}>×</button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Projects */}
          <div className="card">
            <h2>Projects</h2>
            <p className="field-hint">Manage your projects and team members</p>

            <div className="projects-list">
              {projects.map((project, projectIndex) => (
                <div key={projectIndex} className="project-card">
                  <div className="project-header">
                    <h3>Project {projectIndex + 1}</h3>
                    <button
                      type="button"
                      onClick={() => handleRemoveProject(projectIndex)}
                      className="btn btn-danger btn-sm"
                    >
                      Remove Project
                    </button>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Project Name</label>
                      <input
                        type="text"
                        value={project.projectName}
                        onChange={(e) => handleProjectChange(projectIndex, 'projectName', e.target.value)}
                        placeholder="Enter project name"
                      />
                    </div>

                    <div className="form-group">
                      <label>Team Size</label>
                      <input
                        type="number"
                        value={project.teamSize}
                        onChange={(e) => handleProjectChange(projectIndex, 'teamSize', e.target.value)}
                        placeholder="0"
                        min="0"
                      />
                    </div>
                  </div>

                  {/* Team Members */}
                  <div className="team-members-section">
                    <h4>Team Members</h4>
                    {project.teamMembers.map((member, memberIndex) => (
                      <div key={memberIndex} className="team-member-card">
                        <div className="team-member-header">
                          <span>Member {memberIndex + 1}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTeamMember(projectIndex, memberIndex)}
                            className="btn btn-danger btn-xs"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="form-row">
                          <div className="form-group">
                            <label>First Name</label>
                            <input
                              type="text"
                              value={member.firstName}
                              onChange={(e) => handleTeamMemberChange(projectIndex, memberIndex, 'firstName', e.target.value)}
                              placeholder="First name"
                            />
                          </div>

                          <div className="form-group">
                            <label>Last Name</label>
                            <input
                              type="text"
                              value={member.lastName}
                              onChange={(e) => handleTeamMemberChange(projectIndex, memberIndex, 'lastName', e.target.value)}
                              placeholder="Last name"
                            />
                          </div>
                        </div>

                        <div className="form-row">
                          <div className="form-group">
                            <label>Email</label>
                            <input
                              type="email"
                              value={member.email}
                              onChange={(e) => handleTeamMemberChange(projectIndex, memberIndex, 'email', e.target.value)}
                              placeholder="email@company.com"
                            />
                          </div>

                          <div className="form-group">
                            <label>Phone</label>
                            <input
                              type="tel"
                              value={member.phone}
                              onChange={(e) => handleTeamMemberChange(projectIndex, memberIndex, 'phone', e.target.value)}
                              placeholder="(123) 456-7890"
                            />
                          </div>
                        </div>

                        <div className="form-group">
                          <label>Role</label>
                          <input
                            type="text"
                            value={member.role}
                            onChange={(e) => handleTeamMemberChange(projectIndex, memberIndex, 'role', e.target.value)}
                            placeholder="e.g., Project Manager, Developer"
                          />
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => handleAddTeamMember(projectIndex)}
                      className="btn btn-outline btn-sm"
                    >
                      + Add Team Member
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button type="button" onClick={handleAddProject} className="btn btn-secondary">
              + Add Project
            </button>
          </div>

          {message.text && (
            <div className={message.type === 'success' ? 'success' : 'error'}>
              {message.text}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Employer Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EmployerProfile;