const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper to sign JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_campus_key_123', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public (open for setup/demo purposes)
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, studentId, gradeLevel, parentEmail, department, facultyId } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Build user object base
    const userFields = {
      name,
      email,
      password,
      role,
    };

    // Role specific details
    if (role === 'student') {
      userFields.studentId = studentId || `STU${Math.floor(1000 + Math.random() * 9000)}`;
      userFields.gradeLevel = gradeLevel || 'Grade 10';
      
      if (parentEmail) {
        const parentUser = await User.findOne({ email: parentEmail, role: 'parent' });
        if (parentUser) {
          userFields.parent = parentUser._id;
        }
      }
    } else if (role === 'faculty') {
      userFields.facultyId = facultyId || `FAC${Math.floor(1000 + Math.random() * 9000)}`;
      userFields.department = department || 'General Education';
    }

    // Create user
    const user = await User.create(userFields);

    // If student was created with parent linked, update parent children array
    if (role === 'student' && userFields.parent) {
      await User.findByIdAndUpdate(userFields.parent, {
        $push: { children: user._id }
      });
    }

    // If parent registers and provides child emails
    if (role === 'parent' && req.body.childEmails && req.body.childEmails.length > 0) {
      const childrenUsers = await User.find({ email: { $in: req.body.childEmails }, role: 'student' });
      const childrenIds = childrenUsers.map(child => child._id);
      user.children = childrenIds;
      await user.save();

      // Update parent references on child student records
      await User.updateMany(
        { _id: { $in: childrenIds } },
        { $set: { parent: user._id } }
      );
    }

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: error.message || 'Server error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email }).populate('parent').populate('children');

    if (user && (await user.comparePassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        facultyId: user.facultyId,
        gradeLevel: user.gradeLevel,
        parent: user.parent,
        children: user.children,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('parent', 'name email role')
      .populate({
        path: 'children',
        select: 'name email role studentId gradeLevel',
      });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};
