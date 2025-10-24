import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="container">
      <div className="dashboard">
        <h1>Welcome to Your Dashboard</h1>
        <p>Email: {user?.email}</p>

        <div className="dashboard-grid">
          {/* Card for User Profile */}
          <div className="card">
            <h3>Profile</h3>
            <p>Manage your personal information and work experience</p>
            <Link to="/profile" className="btn btn-primary">
              Edit Profile
            </Link>
          </div>

          {/* Card for Resume */}
          <div className="card">
            <h3>Resume</h3>
            <p>Upload and manage your resume documents</p>
            <Link to="/resume" className="btn btn-primary">
              Manage Resume
            </Link>
          </div>

          {/* 👇 THIS IS THE NEW CARD YOU NEED TO ADD 👇 */}
          <div className="card">
            <h3>Employer Profile</h3>
            <p>Manage your company details, projects, and sponsors.</p>
            <Link to="/employer/profile" className="btn btn-primary">
              Manage Company Profile
            </Link>
          </div>

          {/* Your existing Profile Completion card */}
          <div className="card">
            <h3>Profile Completion</h3>
            {user?.profile?.firstName ? (
              <p className="success">Profile information added</p>
            ) : (
              <p className="error">Complete your profile to get started</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;