const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  profile: {
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    zipCode: { type: String, default: '' },
    previousexperience: { type: String, default: '' },
    bio: { type: String, default: '' },
    skills: [{ type: String }],
    experience: [{
      company: String,
      position: String,
      startDate: Date,
      endDate: Date,
      description: String,
      current: Boolean
    }],
    education: [{
      institution: String,
      degree: String,
      field: String,
      startDate: Date,
      endDate: Date,
      current: Boolean
    }]
  },

  // 👇 ADD THIS ENTIRE OBJECT FOR THE EMPLOYER DATA 👇
  employerProfile: {
    address: { type: String },
    companyWebsite: { type: String },
    companyPhone: { type: String },
    companyAddress: { type: String },
    companyLocation: { type: String },
    organization: { type: String },
    costCenter: { type: String },
    department: { type: String },
    projectSponsors: [{ type: String }],
    preferredCommunicationMode: { type: String, default: 'Email' },
    projects: [
      {
        projectName: { type: String },
        teamSize: { type: Number },
        teamMembers: [ // Keeping this flexible in case you add it back
          {
            firstName: { type: String },
            lastName: { type: String },
            email: { type: String },
            phone: { type: String },
            role: { type: String }
          }
        ]
      },
    ],
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare passwords
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);