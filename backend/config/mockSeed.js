const bcrypt = require('bcryptjs');

const seedMockDb = () => {
  console.log('Seeding in-memory mock database...');

  // Reset database arrays
  global.inMemoryDb = {
    User: [],
    Class: [],
    Attendance: [],
    Grade: []
  };

  const hashPassword = (pw) => bcrypt.hashSync(pw, 10);

  // 1. Create Parent
  const parent = {
    _id: 'parent_smith_id_123',
    name: 'Robert Smith',
    email: 'parent.smith@campus.com',
    password: hashPassword('password123'),
    role: 'parent',
    children: [],
  };
  global.inMemoryDb.User.push(parent);

  // 2. Create Students
  const student1 = {
    _id: 'student_john_id_123',
    name: 'John Doe',
    email: 'student.john@campus.com',
    password: hashPassword('password123'),
    role: 'student',
    studentId: 'STU2001',
    gradeLevel: 'Grade 12',
    parent: parent._id,
  };

  const student2 = {
    _id: 'student_jane_id_123',
    name: 'Jane Smith',
    email: 'student.jane@campus.com',
    password: hashPassword('password123'),
    role: 'student',
    studentId: 'STU2002',
    gradeLevel: 'Grade 12',
    parent: parent._id,
  };

  global.inMemoryDb.User.push(student1);
  global.inMemoryDb.User.push(student2);

  // Link children back to parent
  parent.children = [student1._id, student2._id];

  // 3. Create Faculty
  const faculty1 = {
    _id: 'faculty_turing_id_123',
    name: 'Prof. Alan Turing',
    email: 'faculty.math@campus.com',
    password: hashPassword('password123'),
    role: 'faculty',
    facultyId: 'FAC1001',
    department: 'Mathematics',
  };

  const faculty2 = {
    _id: 'faculty_hopper_id_123',
    name: 'Prof. Grace Hopper',
    email: 'faculty.cs@campus.com',
    password: hashPassword('password123'),
    role: 'faculty',
    facultyId: 'FAC1002',
    department: 'Computer Science',
  };

  global.inMemoryDb.User.push(faculty1);
  global.inMemoryDb.User.push(faculty2);

  // 4. Create Admin
  const admin = {
    _id: 'admin_vance_id_123',
    name: 'Dr. Eleanor Vance',
    email: 'admin@campus.com',
    password: hashPassword('password123'),
    role: 'admin',
  };
  global.inMemoryDb.User.push(admin);

  // 5. Create Classes
  const class1 = {
    _id: 'class_math301_id',
    name: 'Advanced Calculus',
    code: 'MATH301',
    faculty: faculty1._id,
    students: [student1._id, student2._id],
    schedule: 'Mon/Wed 10:00 AM - 11:30 AM',
    room: 'Room 102',
    syllabus: 'Functions, limits, derivatives, integration, and multivariate calculus concepts.',
  };

  const class2 = {
    _id: 'class_cs101_id',
    name: 'Introduction to Python',
    code: 'CS101',
    faculty: faculty2._id,
    students: [student1._id, student2._id],
    schedule: 'Tue/Thu 2:00 PM - 3:30 PM',
    room: 'CS Lab 1',
    syllabus: 'Variables, loops, functions, object-oriented concepts, and basic data processing.',
  };

  const class3 = {
    _id: 'class_cs401_id',
    name: 'Artificial Intelligence',
    code: 'CS401',
    faculty: faculty2._id,
    students: [student2._id],
    schedule: 'Fri 1:00 PM - 4:00 PM',
    room: 'Seminar Room 3',
    syllabus: 'Search heuristics, game playing, neural networks, and prompt engineering methods.',
  };

  global.inMemoryDb.Class.push(class1);
  global.inMemoryDb.Class.push(class2);
  global.inMemoryDb.Class.push(class3);

  // 6. Create Attendance logs
  const dates = [
    new Date('2026-06-15'),
    new Date('2026-06-16'),
    new Date('2026-06-17'),
    new Date('2026-06-18'),
    new Date('2026-06-19'),
  ];

  const attendances = [
    // Math calculus class
    { _id: 'a1', student: student1._id, classId: class1._id, date: dates[0], status: 'present', markedBy: faculty1._id },
    { _id: 'a2', student: student1._id, classId: class1._id, date: dates[1], status: 'present', markedBy: faculty1._id },
    { _id: 'a3', student: student1._id, classId: class1._id, date: dates[2], status: 'late', remarks: 'Late by 10 mins', markedBy: faculty1._id },
    { _id: 'a4', student: student1._id, classId: class1._id, date: dates[3], status: 'present', markedBy: faculty1._id },
    { _id: 'a5', student: student1._id, classId: class1._id, date: dates[4], status: 'absent', remarks: 'Medical excuse', markedBy: faculty1._id },

    { _id: 'a6', student: student2._id, classId: class1._id, date: dates[0], status: 'present', markedBy: faculty1._id },
    { _id: 'a7', student: student2._id, classId: class1._id, date: dates[1], status: 'present', markedBy: faculty1._id },
    { _id: 'a8', student: student2._id, classId: class1._id, date: dates[2], status: 'present', markedBy: faculty1._id },
    { _id: 'a9', student: student2._id, classId: class1._id, date: dates[3], status: 'present', markedBy: faculty1._id },
    { _id: 'a10', student: student2._id, classId: class1._id, date: dates[4], status: 'present', markedBy: faculty1._id },

    // CS class
    { _id: 'a11', student: student1._id, classId: class2._id, date: dates[0], status: 'present', markedBy: faculty2._id },
    { _id: 'a12', student: student1._id, classId: class2._id, date: dates[1], status: 'absent', remarks: 'Missed bus', markedBy: faculty2._id },
    { _id: 'a13', student: student1._id, classId: class2._id, date: dates[2], status: 'absent', remarks: 'Unexcused', markedBy: faculty2._id },
    { _id: 'a14', student: student1._id, classId: class2._id, date: dates[3], status: 'present', markedBy: faculty2._id },
    { _id: 'a15', student: student1._id, classId: class2._id, date: dates[4], status: 'present', markedBy: faculty2._id },

    { _id: 'a16', student: student2._id, classId: class2._id, date: dates[0], status: 'present', markedBy: faculty2._id },
    { _id: 'a17', student: student2._id, classId: class2._id, date: dates[1], status: 'present', markedBy: faculty2._id },
    { _id: 'a18', student: student2._id, classId: class2._id, date: dates[2], status: 'present', markedBy: faculty2._id },
    { _id: 'a19', student: student2._id, classId: class2._id, date: dates[3], status: 'late', remarks: 'Overslept', markedBy: faculty2._id },
    { _id: 'a20', student: student2._id, classId: class2._id, date: dates[4], status: 'present', markedBy: faculty2._id },
  ];

  global.inMemoryDb.Attendance.push(...attendances);

  // 7. Create Grades
  const gradesList = [
    // Math grades
    { _id: 'g1', student: student1._id, classId: class1._id, examName: 'Midterm Exam', marksObtained: 78, maxMarks: 100, grade: 'B', feedback: 'Good conceptual knowledge, needs to practice integration.', markedBy: faculty1._id, createdAt: dates[2] },
    { _id: 'g2', student: student1._id, classId: class1._id, examName: 'Project 1', marksObtained: 85, maxMarks: 100, grade: 'A-', feedback: 'Excellent report layout and proofing.', markedBy: faculty1._id, createdAt: dates[4] },
    { _id: 'g3', student: student2._id, classId: class1._id, examName: 'Midterm Exam', marksObtained: 92, maxMarks: 100, grade: 'A', feedback: 'Superior exam performance. No issues.', markedBy: faculty1._id, createdAt: dates[2] },
    { _id: 'g4', student: student2._id, classId: class1._id, examName: 'Project 1', marksObtained: 96, maxMarks: 100, grade: 'A+', feedback: 'Flawless mathematical formulation.', markedBy: faculty1._id, createdAt: dates[4] },

    // CS grades
    { _id: 'g5', student: student1._id, classId: class2._id, examName: 'Midterm Exam', marksObtained: 55, maxMarks: 100, grade: 'D', feedback: 'Struggling with conditional loops and list comprehensions. Suggest official tutoring.', markedBy: faculty2._id, createdAt: dates[2] },
    { _id: 'g6', student: student1._id, classId: class2._id, examName: 'Project 1', marksObtained: 60, maxMarks: 100, grade: 'C-', feedback: 'Basic execution was complete, but lacks standard documentation.', markedBy: faculty2._id, createdAt: dates[4] },
    { _id: 'g7', student: student2._id, classId: class2._id, examName: 'Midterm Exam', marksObtained: 88, maxMarks: 100, grade: 'B+', feedback: 'Well structured solutions. Watch syntax errors.', markedBy: faculty2._id, createdAt: dates[2] },
    { _id: 'g8', student: student2._id, classId: class2._id, examName: 'Project 1', marksObtained: 91, maxMarks: 100, grade: 'A', feedback: 'Exceptional visual structure and testing checks.', markedBy: faculty2._id, createdAt: dates[4] },

    // AI grade for student 2
    { _id: 'g9', student: student2._id, classId: class3._id, examName: 'Midterm Exam', marksObtained: 94, maxMarks: 100, grade: 'A', feedback: 'Mastery of pathfinding algorithms and search networks.', markedBy: faculty2._id, createdAt: dates[3] },
  ];

  global.inMemoryDb.Grade.push(...gradesList);

  console.log('In-memory database seeding completed successfully.');
};

module.exports = { seedMockDb };
