const { getDB, saveDB } = require('../db');
const { addLog } = require('../utils/logUtil');

/**
 * 获取所有学生
 * @returns {array} 学生列表
 */
async function getAllStudents() {
  try {
    const db = await getDB();
    return db.data.students || [];
  } catch (error) {
    console.error('获取学生列表失败:', error);
    await addLog('系统', '获取学生列表', '获取学生列表失败', false);
    throw new Error('获取学生列表失败');
  }
}

/**
 * 添加学生
 * @param {string} name - 学生姓名
 * @returns {object} 新添加的学生
 */
async function addStudent(name) {
  try {
    const db = await getDB();
    
    // 生成学生ID
    const studentId = generateStudentId(db.data.students || []);
    
    // 创建学生对象
    const newStudent = {
      id: studentId,
      name,
      createTime: new Date().toISOString()
    };
    
    // 添加到学生列表
    if (!db.data.students) {
      db.data.students = [];
    }
    db.data.students.push(newStudent);
    
    // 保存数据库
    await saveDB();
    
    // 记录日志
    await addLog('系统', '添加学生', `添加学生: ${name}`);
    
    return newStudent;
  } catch (error) {
    console.error('添加学生失败:', error);
    await addLog('系统', '添加学生', `添加学生失败: ${name}`, false);
    throw new Error('添加学生失败');
  }
}

/**
 * 更新学生
 * @param {string} id - 学生ID
 * @param {string} name - 新姓名
 * @returns {object} 更新后的学生
 */
async function updateStudent(id, name) {
  try {
    const db = await getDB();
    const students = db.data.students || [];
    
    // 查找学生
    const student = students.find(s => s.id === id);
    if (!student) {
      throw new Error('学生不存在');
    }
    
    // 更新学生姓名
    student.name = name;
    student.updateTime = new Date().toISOString();
    
    // 保存数据库
    await saveDB();
    
    // 记录日志
    await addLog('系统', '更新学生', `更新学生: ${id} -> ${name}`);
    
    return student;
  } catch (error) {
    console.error('更新学生失败:', error);
    await addLog('系统', '更新学生', `更新学生失败: ${id}`, false);
    throw new Error('更新学生失败');
  }
}

/**
 * 删除学生
 * @param {string} id - 学生ID
 */
async function deleteStudent(id) {
  try {
    const db = await getDB();
    const students = db.data.students || [];
    
    // 查找学生
    const studentIndex = students.findIndex(s => s.id === id);
    if (studentIndex === -1) {
      throw new Error('学生不存在');
    }
    
    // 获取学生姓名用于日志
    const studentName = students[studentIndex].name;
    
    // 删除学生
    students.splice(studentIndex, 1);
    
    // 保存数据库
    await saveDB();
    
    // 记录日志
    await addLog('系统', '删除学生', `删除学生: ${studentName} (${id})`);
  } catch (error) {
    console.error('删除学生失败:', error);
    await addLog('系统', '删除学生', `删除学生失败: ${id}`, false);
    throw new Error('删除学生失败');
  }
}

/**
 * 生成学生ID
 * @param {array} students - 学生列表
 * @returns {string} 学生ID
 */
function generateStudentId(students) {
  // 确保 students 是数组
  if (!Array.isArray(students)) {
    return 'student_1';
  }
  
  const maxId = students.reduce((max, student) => {
    const idNum = parseInt(student.id.replace('student_', '')) || 0;
    return Math.max(max, idNum);
  }, 0);
  return `student_${maxId + 1}`;
}

module.exports = {
  getAllStudents,
  addStudent,
  updateStudent,
  deleteStudent
};