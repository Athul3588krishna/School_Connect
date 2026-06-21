const { GoogleGenerativeAI } = require('@google/generative-ai');
const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');
const Class = require('../models/Class');
const User = require('../models/User');

// Helper to run fallback heuristics when API key is missing
const generateHeuristicReport = (studentName, grades, attendancePercent) => {
  const reports = [];
  let riskLevel = 'Low';
  let advice = [];

  const averageGrade = grades.length > 0 
    ? grades.reduce((acc, curr) => acc + (curr.marksObtained / curr.maxMarks) * 100, 0) / grades.length
    : 85; // Default if no grades

  if (attendancePercent < 75) {
    riskLevel = 'High';
    reports.push(`Critical: ${studentName}'s attendance is currently at ${attendancePercent}%, which is below the minimum required 75%.`);
    advice.push("Coordinate a parent-teacher meeting immediately to discuss attendance issues.");
    advice.push("Recommend the student to catch up on missed lectures and study materials via peer study sessions.");
  } else if (attendancePercent < 85) {
    riskLevel = 'Medium';
    reports.push(`Warning: ${studentName}'s attendance is at ${attendancePercent}%, hovering near the warning threshold.`);
    advice.push("Remind the student of the school's strict attendance requirement to prevent future grades drop.");
  } else {
    reports.push(`${studentName} maintains a healthy class attendance rate of ${attendancePercent}%.`);
  }

  if (averageGrade < 60) {
    riskLevel = 'High';
    reports.push(`Critical Academic Alert: Cumulative test score average is ${Math.round(averageGrade)}%, which indicates academic struggles.`);
    advice.push("Recommend remedial classes or official tutoring assistance.");
    advice.push("Enable close monitoring of homework completion and classroom participation.");
  } else if (averageGrade < 75) {
    if (riskLevel !== 'High') riskLevel = 'Medium';
    reports.push(`Moderate Academic Warning: Average grade score is ${Math.round(averageGrade)}%. Additional support is advised.`);
    advice.push("Suggest targeted study guides and practice quizzes before the upcoming exams.");
  } else {
    reports.push(`${studentName} is performing well academically with an average mark of ${Math.round(averageGrade)}%.`);
  }

  if (grades.length === 0) {
    reports.push("No grades have been entered yet for this academic period.");
    advice.push("Ensure test scores and coursework marks are logged regularly to populate insights.");
  }

  if (advice.length === 0) {
    advice.push("Keep doing what you are doing! Maintain this high standard of performance.");
    advice.push("Consider participating in extracurricular projects or mentor peers to build leadership skills.");
  }

  return {
    riskLevel,
    insights: reports,
    recommendations: advice,
    generatedBy: "Antigravity Smart Heuristics Engine (Offline Fallback)",
  };
};

// @desc    Generate AI Academic Insights for a student
// @route   GET /api/ai/insights/:studentId
// @access  Private/Faculty & Student & Parent
const getStudentInsights = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    // Authorization check: Make sure parent accesses child, faculty accesses any, or student accesses self
    if (req.user.role === 'student' && req.user._id.toString() !== studentId) {
      return res.status(401).json({ message: 'Unauthorized profile access' });
    }
    if (req.user.role === 'parent' && !req.user.children.includes(studentId)) {
      return res.status(401).json({ message: 'Unauthorized child access' });
    }

    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Fetch grades & attendance for context
    const grades = await Grade.find({ student: studentId }).populate('classId', 'name code');
    const attendanceRecords = await Attendance.find({ student: studentId });

    // Calculate attendance percentage
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(r => r.status === 'present').length;
    const late = attendanceRecords.filter(r => r.status === 'late').length;
    const attendancePercent = total > 0 ? Math.round(((present + (late * 0.5)) / total) * 100) : 90;

    // Try Gemini API first
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `
          Analyze the following student academic records and return a JSON object with:
          1. "riskLevel": "Low" | "Medium" | "High"
          2. "insights": String array of bulleted critical findings on grades or attendance
          3. "recommendations": String array of specific actionable advice for this student

          Student Name: ${student.name}
          Grade Level: ${student.gradeLevel || 'Grade 10'}
          Attendance Rate: ${attendancePercent}% (Present: ${present}, Absent: ${attendanceRecords.filter(r => r.status === 'absent').length}, Late: ${late})
          
          Grades Logged:
          ${grades.map(g => `- Class: ${g.classId ? g.classId.name : 'Unknown'}, Exam: ${g.examName}, Score: ${g.marksObtained}/${g.maxMarks} (Grade: ${g.grade || 'N/A'}), Feedback: ${g.feedback}`).join('\n')}

          Return ONLY a valid JSON block containing "riskLevel" (string), "insights" (array of strings), and "recommendations" (array of strings). Do not write anything else.
        `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        
        // Parse JSON safely
        const cleanJSON = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsedReport = JSON.parse(cleanJSON);
        
        return res.json({
          ...parsedReport,
          generatedBy: "Google Gemini 1.5 Flash API",
        });
      } catch (geminiError) {
        console.warn('Gemini API call failed, falling back to heuristics:', geminiError.message);
      }
    }

    // Heuristics Fallback
    const fallbackReport = generateHeuristicReport(student.name, grades, attendancePercent);
    res.json(fallbackReport);

  } catch (error) {
    console.error('AI Insights generation error:', error);
    res.status(500).json({ message: 'Server error generating academic insights' });
  }
};

// @desc    Interactive Academic Advisory Chatbot
// @route   POST /api/ai/chat
// @access  Private/Student & Parent
const chatAdvisor = async (req, res) => {
  try {
    const { message, studentId } = req.body;
    if (!message) {
      return res.status(400).json({ message: 'Message content required' });
    }

    const targetStudentId = studentId || req.user._id;

    // Auth validation
    if (req.user.role === 'student' && req.user._id.toString() !== targetStudentId.toString()) {
      return res.status(401).json({ message: 'Unauthorized chat context' });
    }
    if (req.user.role === 'parent' && !req.user.children.includes(targetStudentId)) {
      return res.status(401).json({ message: 'Unauthorized child chat context' });
    }

    const student = await User.findById(targetStudentId);
    if (!student) {
      return res.status(404).json({ message: 'Student record not found' });
    }

    // Fetch context
    const grades = await Grade.find({ student: targetStudentId }).populate('classId', 'name code');
    const attendanceRecords = await Attendance.find({ student: targetStudentId });
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(r => r.status === 'present').length;
    const late = attendanceRecords.filter(r => r.status === 'late').length;
    const attendancePercent = total > 0 ? Math.round(((present + (late * 0.5)) / total) * 100) : 92;

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `
          You are an expert AI Academic Advisor Chatbot helper for the school's smart ERP.
          The user asking questions is either the student (${student.name}) or their parent.
          
          Student Context:
          - Name: ${student.name}
          - Grade: ${student.gradeLevel || 'Grade 10'}
          - Current Attendance Rate: ${attendancePercent}%
          - Grades recorded:
          ${grades.map(g => `  * ${g.classId ? g.classId.name : 'Class'}: ${g.examName} scored ${g.marksObtained}/${g.maxMarks} (Grade ${g.grade || 'N/A'}). feedback: ${g.feedback}`).join('\n')}

          User Query: "${message}"

          Instructions:
          - Provide a helpful, warm, encouraging, and detailed response addressing their query in markdown.
          - Incorporate their attendance and grade data directly to give concrete evidence-based advice.
          - If they are doing well, celebrate it. If they are falling behind, give a structured study plan (e.g. key subjects to focus on).
          - Be conversational and concise. Keep responses under 4 paragraphs.
        `;

        const result = await model.generateContent(prompt);
        return res.json({
          reply: result.response.text(),
          generatedBy: "Google Gemini 1.5 Flash API",
        });
      } catch (geminiError) {
        console.warn('Gemini Chat call failed, falling back to heuristic answers:', geminiError.message);
      }
    }

    // Fallback heuristic chat responses
    const averageGrade = grades.length > 0 
      ? grades.reduce((acc, curr) => acc + (curr.marksObtained / curr.maxMarks) * 100, 0) / grades.length
      : 80;

    let reply = `Hello! I am your Antigravity Academic Advisor (Offline Engine). 

Based on my analysis, you are currently enrolled in **${grades.length > 0 ? [...new Set(grades.map(g => g.classId ? g.classId.name : ''))].filter(Boolean).length : 2} classes**. 
* Your overall average score is **${Math.round(averageGrade)}%**.
* Your class attendance stands at **${attendancePercent}%**.

`;

    if (message.toLowerCase().includes('grade') || message.toLowerCase().includes('exam') || message.toLowerCase().includes('score') || message.toLowerCase().includes('mark')) {
      if (averageGrade < 70) {
        reply += `I notice that your grades are below optimal levels. To raise your marks:
1. **Request Review Sessions**: Contact your teachers for Math or Science to review key concepts.
2. **Prioritize Coursework**: Ensure you submit all homework assignments on time. Even minor grades accumulate to impact your final scores.
3. **Practice Regularly**: Set aside 30 minutes daily to complete past papers and quiz questions.`;
      } else {
        reply += `You are maintaining a strong academic record! To build on this success:
1. **Extracurricular Projects**: Try to take up research or projects to deepen your learning.
2. **Peer Mentoring**: Helping classmates with complex topics is a powerful way to reinforce your own knowledge.`;
      }
    } else if (message.toLowerCase().includes('attendance') || message.toLowerCase().includes('absent') || message.toLowerCase().includes('present')) {
      if (attendancePercent < 75) {
        reply += `Your attendance is currently **${attendancePercent}%**, which falls below our campus standard of 75%. This is seriously impacting your performance. I recommend discussing makeup assignments with your teachers and scheduling regular alarms to avoid tardiness.`;
      } else {
        reply += `Your attendance of **${attendancePercent}%** is in excellent standing. Consistent presence in class is a major driver of understanding. Keep up this disciplined routine!`;
      }
    } else {
      reply += `Thank you for reaching out! To excel in your studies, I recommend making a weekly revision schedule, attending all scheduled classes, and completing all tutorial exercises. Let me know if you want detailed suggestions on raising your grades or attendance!`;
    }

    res.json({
      reply,
      generatedBy: "Antigravity Smart Heuristics Engine (Offline Fallback)",
    });

  } catch (error) {
    console.error('AI Chat advisor error:', error);
    res.status(500).json({ message: 'Server error compiling AI response' });
  }
};

module.exports = {
  getStudentInsights,
  chatAdvisor,
};
