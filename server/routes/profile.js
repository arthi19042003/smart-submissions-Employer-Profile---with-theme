const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// =================================================================
// === ROUTE FOR EMPLOYER PROFILE ===
// =================================================================
// @route   PUT api/profile/employer
// @desc    Create or update an employer's profile
// @access  Private
router.put('/employer', auth, async (req, res) => {
  console.log('--- PUT /api/profile/employer ---'); // Log route entry
  console.log('Received req.body:', JSON.stringify(req.body, null, 2)); // Log incoming data

  try {
    // Find the user by the ID from the auth token, exclude password
    let user = await User.findById(req.user.id).select('-password');

    if (!user) {
      console.log('User not found for ID:', req.user.id);
      return res.status(404).json({ msg: 'User not found' });
    }

    console.log('User found:', user.email);

    // Ensure employerProfile object exists
    if (!user.employerProfile) {
        console.log('Initializing user.employerProfile');
        user.employerProfile = {};
    }

    // Assign allowed fields from request body to employerProfile
    const allowedEmployerFields = [
        'address', 'companyWebsite', 'companyPhone', 'companyAddress',
        'companyLocation', 'organization', 'costCenter', 'department',
        'projectSponsors', 'preferredCommunicationMode' // Exclude projects for now, handle separately
    ];

    allowedEmployerFields.forEach(field => {
        if (req.body[field] !== undefined) {
             console.log(`Assigning ${field}:`, req.body[field]);
            user.employerProfile[field] = req.body[field];
        }
    });

    // Handle projects separately - ensure it's an array
    if (req.body.projects !== undefined && Array.isArray(req.body.projects)) {
        console.log('Assigning projects:', req.body.projects);
        user.employerProfile.projects = req.body.projects;
    } else {
         console.log('req.body.projects is missing or not an array, initializing/keeping empty.');
         if (!user.employerProfile.projects) {
            user.employerProfile.projects = [];
         }
    }


    console.log('User object before save:', JSON.stringify(user.employerProfile, null, 2)); // Log data before save

    // Mark the path as modified if necessary (sometimes needed for nested objects)
    user.markModified('employerProfile');

    // Save the updated user document
    await user.save();
    console.log('User.save() completed.');

    // Fetch the user again AFTER saving to ensure it persisted correctly
    const updatedUser = await User.findById(req.user.id).select('-password');
    if (!updatedUser) {
        console.error('CRITICAL: User not found after save!');
        return res.status(500).send('Server Error: Failed to retrieve user after update');
    }
    console.log('User object after save (re-fetched):', JSON.stringify(updatedUser.employerProfile, null, 2)); // Log data after save

    // Send back the re-fetched user object
    res.json({
        message: 'Employer profile updated successfully',
        user: updatedUser // Send the re-fetched user object
    });

  } catch (err) {
    console.error('Error in PUT /employer route:', err); // Log the full error
    res.status(500).send(`Server Error: ${err.message}`);
  }
});


// =================================================================
// === STANDARD USER PROFILE ROUTES ===
// =================================================================

// @route   GET api/profile
// @desc    Get user profile
// @access  Private
router.get('/', auth, async (req, res) => {
  console.log('--- GET /api/profile ---');
  try {
    if (!req.user) {
         console.log('GET /api/profile: User data not found in request');
         return res.status(404).json({ message: 'User data not found in request' });
    }
    console.log('GET /api/profile: Returning user:', req.user.email);
    res.json(req.user); // Send the user object attached by the auth middleware
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
});

// @route   PUT api/profile
// @desc    Update standard user profile
// @access  Private
router.put('/', auth, async (req, res) => {
  console.log('--- PUT /api/profile ---');
  console.log('Received req.body:', JSON.stringify(req.body, null, 2));

  try {
    const {
      firstName, lastName, phone, address, city, state, zipCode,
      previousexperience, bio, skills, experience, education
    } = req.body;

    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
       console.log('PUT /api/profile: User not found for ID:', req.user.id);
      return res.status(404).json({ message: 'User not found' });
    }
    console.log('PUT /api/profile: User found:', user.email);


    // Ensure user.profile exists
    if (!user.profile) {
      console.log('PUT /api/profile: Initializing user.profile');
      user.profile = {};
    }

    // Update profile fields safely
    if (firstName !== undefined) user.profile.firstName = firstName;
    if (lastName !== undefined) user.profile.lastName = lastName;
    if (phone !== undefined) user.profile.phone = phone;
    if (address !== undefined) user.profile.address = address;
    if (city !== undefined) user.profile.city = city;
    if (state !== undefined) user.profile.state = state;
    if (zipCode !== undefined) user.profile.zipCode = zipCode;
    if (previousexperience !== undefined) user.profile.previousexperience = previousexperience;
    if (bio !== undefined) user.profile.bio = bio;
    if (skills !== undefined && Array.isArray(skills)) user.profile.skills = skills;
    if (experience !== undefined && Array.isArray(experience)) user.profile.experience = experience;
    if (education !== undefined && Array.isArray(education)) user.profile.education = education;

    console.log('PUT /api/profile: User profile object before save:', JSON.stringify(user.profile, null, 2));

     // Mark the path as modified if necessary
    user.markModified('profile');

    await user.save();
    console.log('PUT /api/profile: User.save() completed.');

     // Re-fetch after save to be absolutely sure (optional but good for debugging)
    const updatedUser = await User.findById(req.user.id).select('-password');
     if (!updatedUser) {
        console.error('CRITICAL: User not found after save (standard profile)!');
        return res.status(500).send('Server Error: Failed to retrieve user after update');
    }
     console.log('PUT /api/profile: User profile after save (re-fetched):', JSON.stringify(updatedUser.profile, null, 2));

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser // Send the complete, re-fetched user object
    });

  } catch (error) {
    console.error('Error updating standard profile:', error);
    res.status(500).json({ message: 'Server error during profile update' });
  }
});

// --- Experience Routes ---
router.post('/experience', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
     if (!user) return res.status(404).json({ message: 'User not found' });
     if (!user.profile) user.profile = {};
     if (!user.profile.experience) user.profile.experience = [];
    user.profile.experience.push(req.body);
    await user.save();
    res.json(user.profile.experience);
  } catch (error) {
    console.error('Error adding experience:', error);
    res.status(500).json({ message: 'Server error adding experience' });
  }
});

router.put('/experience/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
     if (!user || !user.profile || !user.profile.experience) {
        return res.status(404).json({ message: 'User profile or experience not found' });
    }
    const experience = user.profile.experience.id(req.params.id);
    if (!experience) {
      return res.status(404).json({ message: 'Specific experience entry not found' });
    }
    Object.assign(experience, req.body);
    await user.save();
    res.json(user.profile.experience);
  } catch (error) {
    console.error('Error updating experience:', error);
    res.status(500).json({ message: 'Server error updating experience' });
  }
});

router.delete('/experience/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
     if (!user || !user.profile || !user.profile.experience) {
        return res.status(404).json({ message: 'User profile or experience not found' });
    }
    user.profile.experience.pull({ _id: req.params.id });
    await user.save();
    res.json(user.profile.experience);
  } catch (error) {
    console.error('Error deleting experience:', error);
    res.status(500).json({ message: 'Server error deleting experience' });
  }
});


// --- Education Routes ---
router.post('/education', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!user.profile) user.profile = {};
    if (!user.profile.education) user.profile.education = [];
    user.profile.education.push(req.body);
    await user.save();
    res.json(user.profile.education);
  } catch (error) {
    console.error('Error adding education:', error);
    res.status(500).json({ message: 'Server error adding education' });
  }
});

router.put('/education/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
     if (!user || !user.profile || !user.profile.education) {
        return res.status(404).json({ message: 'User profile or education not found' });
    }
    const education = user.profile.education.id(req.params.id);
    if (!education) {
      return res.status(404).json({ message: 'Specific education entry not found' });
    }
    Object.assign(education, req.body);
    await user.save();
    res.json(user.profile.education);
  } catch (error) {
    console.error('Error updating education:', error);
    res.status(500).json({ message: 'Server error updating education' });
  }
});

router.delete('/education/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
     if (!user || !user.profile || !user.profile.education) {
        return res.status(404).json({ message: 'User profile or education not found' });
    }
    user.profile.education.pull({ _id: req.params.id });
    await user.save();
    res.json(user.profile.education);
  } catch (error) {
    console.error('Error deleting education:', error);
    res.status(500).json({ message: 'Server error deleting education' });
  }
});

module.exports = router;