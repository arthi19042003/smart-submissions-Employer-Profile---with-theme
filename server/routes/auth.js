const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

// Register
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // Check if user already exists
      let existingUser = await User.findOne({ email }); // Renamed variable
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Create new user
      let newUser = new User({ // Renamed variable
        email,
        password
        // Mongoose automatically initializes profile and employerProfile based on schema defaults
      });

      await newUser.save();

      // Create JWT token
      const token = jwt.sign(
        { userId: newUser._id },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Fetch the saved user again without the password to send back
      const userToSend = await User.findById(newUser._id).select('-password');

      if (!userToSend) {
         // Should not happen, but handle defensively
         console.error('Registration: Could not find newly created user.');
         return res.status(500).json({ message: 'Server error during registration response' });
      }

      res.status(201).json({
        token,
        user: userToSend // Send the full user object (minus password)
        /* // Previous incorrect structure:
        user: {
          id: user._id,
          email: user.email,
          profile: user.profile
        }
        */
      });
    } catch (error) {
      console.error('Registration Error:', error);
      res.status(500).json({ message: 'Server error during registration' });
    }
  }
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').exists().withMessage('Password is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // Check if user exists - Fetch the user *excluding* the password first
      const user = await User.findOne({ email }).select('-password');
      if (!user) {
        console.log(`Login attempt failed: User not found for email ${email}`);
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Fetch user *with* password just for comparison
      const userWithPassword = await User.findOne({ email });
      if (!userWithPassword) {
         // This is redundant if the first find worked, but safe
         console.log(`Login attempt failed: Could not re-fetch user with password for ${email}`);
         return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Validate password
      const isMatch = await userWithPassword.comparePassword(password);
      if (!isMatch) {
         console.log(`Login attempt failed: Incorrect password for email ${email}`);
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Create JWT token
      const token = jwt.sign(
        { userId: user._id }, // Use user._id from the first query
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      // ** Send the user object fetched *without* the password **
      res.json({
        token,
        user: user // Send the complete user object (already excludes password)
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Server error during login' });
    }
  }
);

module.exports = router;