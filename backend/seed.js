require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Class = require('./models/Class');
const Attendance = require('./models/Attendance');
const Grade = require('./models/Grade');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/school_connect', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected for seeding...');

    // Clean databases
    await User.deleteMany();
    await Class.deleteMany();
    await Attendance.deleteMany();
    await Grade.deleteMany();
    console.log('Old records deleted.');

    // 1. Create Parent
    const parent = new User({
      name: 'Robert Smith',
      email: 'parent.smith@campus.com',
      password: 'password123',
      role: 'parent',
      children: [],
    });
    await parent.save();

    // 2. Create Students
    const student1 = new User({
      name: 'John Doe',
      email: 'student.john@campus.com',
      password: 'password123',
      role: 'student',
      studentId: 'STU2001',
      gradeLevel: 'Grade 12',
      parent: parent._id,
    });

    const student2 = new User({
      name: 'Jane Smith',
      email: 'student.jane@campus.com',
      password: 'password123',
      role: 'student',
      studentId: 'STU2002',
      gradeLevel: 'Grade 12',
      parent: parent._id,
    });

    await student1.save();
    await student2.save();

    // Update parent with child links
    parent.children = [student1._id, student2._id];
    await parent.save();

    // 3. Create Faculty
    const faculty1 = new User({
      name: 'Prof. Alan Turing',
      email: 'faculty.math@campus.com',
      password: 'password123',
      role: 'faculty',
      facultyId: 'FAC1001',
      department: 'Mathematics',
    });

    const faculty2 = new User({
      name: 'Prof. Grace Hopper',
      email: 'faculty.cs@campus.com',
      password: 'password123',
      role: 'faculty',
      facultyId: 'FAC1002',
      department: 'Computer Science',
    });

    await faculty1.save();
    await faculty2.save();

    // 4. Create Admin
    const admin = new User({
      name: 'Dr. Eleanor Vance',
      email: 'admin@campus.com',
      password: 'password123',
      role: 'admin',
    });
    await admin.save();

    console.log('Users created successfully.');

    // 5. Create Classes
    const class1 = await Class.create({
      name: 'Advanced Calculus',
      code: 'MATH301',
      faculty: faculty1._id,
      students: [student1._id, student2._id],
      schedule: 'Mon/Wed 10:00 AM - 11:30 AM',
      room: 'Room 102',
      syllabus: 'Functions, limits, derivatives, integration, and multivariate calculus concepts.',
    });

    const class2 = await Class.create({
      name: 'Introduction to Python',
      code: 'CS101',
      faculty: faculty2._id,
      students: [student1._id, student2._id],
      schedule: 'Tue/Thu 2:00 PM - 3:30 PM',
      room: 'CS Lab 1',
      syllabus: 'Variables, loops, functions, object-oriented concepts, and basic data processing.',
    });

    const class3 = await Class.create({
      name: 'Artificial Intelligence',
      code: 'CS401',
      faculty: faculty2._id,
      students: [student2._id],
      schedule: 'Fri 1:00 PM - 4:00 PM',
      room: 'Seminar Room 3',
      syllabus: 'Search heuristics, game playing, neural networks, and prompt engineering methods.',
    });

    console.log('Classes created successfully.');

    // 6. Create Attendance Logs (MATH301)
    const dates = [
      new Date('2026-06-15'),
      new Date('2026-06-16'),
      new Date('2026-06-17'),
      new Date('2026-06-18'),
      new Date('2026-06-19'),
    ];

    // Math attendance
    await Attendance.create([
      { student: student1._id, classId: class1._id, date: dates[0], status: 'present', markedBy: faculty1._id },
      { student: student1._id, classId: class1._id, date: dates[1], status: 'present', markedBy: faculty1._id },
      { student: student1._id, classId: class1._id, date: dates[2], status: 'late', remarks: 'Late by 10 mins', markedBy: faculty1._id },
      { student: student1._id, classId: class1._id, date: dates[3], status: 'present', markedBy: faculty1._id },
      { student: student1._id, classId: class1._id, date: dates[4], status: 'absent', remarks: 'Medical excuse', markedBy: faculty1._id },
      
      { student: student2._id, classId: class1._id, date: dates[0], status: 'present', markedBy: faculty1._id },
      { student: student2._id, classId: class1._id, date: dates[1], status: 'present', markedBy: faculty1._id },
      { student: student2._id, classId: class1._id, date: dates[2], status: 'present', markedBy: faculty1._id },
      { student: student2._id, classId: class1._id, date: dates[3], status: 'present', markedBy: faculty1._id },
      { student: student2._id, classId: class1._id, date: dates[4], status: 'present', markedBy: faculty1._id },
    ]);

    // CS attendance
    await Attendance.create([
      { student: student1._id, classId: class2._id, date: dates[0], status: 'present', markedBy: faculty2._id },
      { student: student1._id, classId: class2._id, date: dates[1], status: 'absent', remarks: 'Missed bus', markedBy: faculty2._id },
      { student: student1._id, classId: class2._id, date: dates[2], status: 'absent', remarks: 'Unexcused', markedBy: faculty2._id },
      { student: student1._id, classId: class2._id, date: dates[3], status: 'present', markedBy: faculty2._id },
      { student: student1._id, classId: class2._id, date: dates[4], status: 'present', markedBy: faculty2._id },

      { student: student2._id, classId: class2._id, date: dates[0], status: 'present', markedBy: faculty2._id },
      { student: student2._id, classId: class2._id, date: dates[1], status: 'present', markedBy: faculty2._id },
      { student: student2._id, classId: class2._id, date: dates[2], status: 'present', markedBy: faculty2._id },
      { student: student2._id, classId: class2._id, date: dates[3], status: 'late', remarks: 'Overslept', markedBy: faculty2._id },
      { student: student2._id, classId: class2._id, date: dates[4], status: 'present', markedBy: faculty2._id },
    ]);

    console.log('Attendance seeded successfully.');

    // 7. Create Grades
    await Grade.create([
      // Math grades
      { student: student1._id, classId: class1._id, examName: 'Midterm Exam', marksObtained: 78, maxMarks: 100, grade: 'B', feedback: 'Good conceptual knowledge, needs to practice integration.', markedBy: faculty1._id },
      { student: student1._id, classId: class1._id, examName: 'Project 1', marksObtained: 85, maxMarks: 100, grade: 'A-', feedback: 'Excellent report layout and proofing.', markedBy: faculty1._id },
      { student: student2._id, classId: class1._id, examName: 'Midterm Exam', marksObtained: 92, maxMarks: 100, grade: 'A', feedback: 'Superior exam performance. No issues.', markedBy: faculty1._id },
      { student: student2._id, classId: class1._id, examName: 'Project 1', marksObtained: 96, maxMarks: 100, grade: 'A+', feedback: 'Flawless mathematical formulation.', markedBy: faculty1._id },

      // CS grades
      { student: student1._id, classId: class2._id, examName: 'Midterm Exam', marksObtained: 55, maxMarks: 100, grade: 'D', feedback: 'Struggling with conditional loops and list comprehensions. Suggest official tutoring.', markedBy: faculty2._id },
      { student: student1._id, classId: class2._id, examName: 'Project 1', marksObtained: 60, maxMarks: 100, grade: 'C-', feedback: 'Basic execution was complete, but lacks standard documentation.', markedBy: faculty2._id },
      { student: student2._id, classId: class2._id, examName: 'Midterm Exam', marksObtained: 88, maxMarks: 100, grade: 'B+', feedback: 'Well structured solutions. Watch syntax errors.', markedBy: faculty2._id },
      { student: student2._id, classId: class2._id, examName: 'Project 1', marksObtained: 91, maxMarks: 100, grade: 'A', feedback: 'Exceptional visual structure and testing checks.', markedBy: faculty2._id },

      // AI grade for student 2
      { student: student2._id, classId: class3._id, examName: 'Midterm Exam', marksObtained: 94, maxMarks: 100, grade: 'A', feedback: 'Mastery of pathfinding algorithms and search networks.', markedBy: faculty2._id },
    ]);

    console.log('Grades seeded successfully.');
    console.log('Database Seeding Completed.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
