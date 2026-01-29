const { getDB, saveDB } = require('../db');
const { addLog } = require('../utils/logUtil');

/**
 * 获取所有违规类型
 * @returns {array} 违规类型列表
 */
async function getAllTypes() {
  try {
    const db = await getDB();
    return db.data.violationTypes || [];
  } catch (error) {
    console.error('获取违规类型列表失败:', error);
    await addLog('系统', '获取违规类型列表', '获取违规类型列表失败', false);
    throw new Error('获取违规类型列表失败');
  }
}

/**
 * 添加违规类型
 * @param {string} name - 类型名称
 * @param {number} defaultScore - 默认扣分数
 * @returns {object} 新添加的违规类型
 */
async function addType(name, defaultScore = 1) {
  try {
    const db = await getDB();
    
    // 生成违规类型ID
    const typeId = generateTypeId(db.data.violationTypes || []);
    
    // 创建违规类型
    const newType = {
      id: typeId,
      name,
      defaultScore: defaultScore || 1,
      createTime: new Date().toISOString()
    };
    
    // 添加到违规类型列表
    if (!db.data.violationTypes) {
      db.data.violationTypes = [];
    }
    db.data.violationTypes.push(newType);
    
    // 保存数据库
    await saveDB();
    
    // 记录日志
    await addLog('系统', '添加违规类型', `添加违规类型: ${name} (默认扣分: ${defaultScore})`);
    
    return newType;
  } catch (error) {
    console.error('添加违规类型失败:', error);
    await addLog('系统', '添加违规类型', `添加违规类型失败: ${name}`, false);
    throw new Error('添加违规类型失败');
  }
}

/**
 * 更新违规类型
 * @param {string} id - 类型ID
 * @param {string} name - 新名称
 * @param {number} defaultScore - 新默认扣分数
 * @returns {object} 更新后的违规类型
 */
async function updateType(id, name, defaultScore) {
  try {
    const db = await getDB();
    const violationTypes = db.data.violationTypes || [];
    
    // 查找违规类型
    const type = violationTypes.find(t => t.id === id);
    if (!type) {
      throw new Error('违规类型不存在');
    }
    
    // 更新违规类型
    type.name = name;
    if (defaultScore !== undefined) {
      type.defaultScore = defaultScore;
    }
    type.updateTime = new Date().toISOString();
    
    // 保存数据库
    await saveDB();
    
    // 记录日志
    await addLog('系统', '更新违规类型', `更新违规类型: ${id} -> ${name}`);
    
    return type;
  } catch (error) {
    console.error('更新违规类型失败:', error);
    await addLog('系统', '更新违规类型', `更新违规类型失败: ${id}`, false);
    throw new Error('更新违规类型失败');
  }
}

/**
 * 删除违规类型
 * @param {string} id - 类型ID
 */
async function deleteType(id) {
  try {
    const db = await getDB();
    const violationTypes = db.data.violationTypes || [];
    
    // 查找违规类型
    const typeIndex = violationTypes.findIndex(t => t.id === id);
    if (typeIndex === -1) {
      throw new Error('违规类型不存在');
    }
    
    // 获取违规类型名称用于日志
    const typeName = violationTypes[typeIndex].name;
    
    // 删除违规类型
    violationTypes.splice(typeIndex, 1);
    
    // 保存数据库
    await saveDB();
    
    // 记录日志
    await addLog('系统', '删除违规类型', `删除违规类型: ${typeName} (${id})`);
  } catch (error) {
    console.error('删除违规类型失败:', error);
    await addLog('系统', '删除违规类型', `删除违规类型失败: ${id}`, false);
    throw new Error('删除违规类型失败');
  }
}

/**
 * 生成违规类型ID
 * @param {array} types - 违规类型列表
 * @returns {string} 违规类型ID
 */
function generateTypeId(types) {
  // 确保 types 是数组
  if (!Array.isArray(types)) {
    return '1';
  }
  
  const maxId = types.reduce((max, type) => {
    const idNum = parseInt(type.id) || 0;
    return Math.max(max, idNum);
  }, 0);
  return String(maxId + 1);
}

module.exports = {
  getAllTypes,
  addType,
  updateType,
  deleteType
};