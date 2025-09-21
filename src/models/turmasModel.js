class Class {
  constructor(id, name, description, maxStudents = 30, schedule, createdAt = new Date()) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.maxStudents = maxStudents;
    this.schedule = schedule; // Ex: "Segunda e Quarta - 19h às 21h"
    this.createdAt = createdAt;
    this.updatedAt = new Date();
    this.isActive = true;
  }

  static validate(classData) {
    const errors = [];

    if (!classData.name || classData.name.trim().length === 0) {
      errors.push('Nome da turma é obrigatório');
    }

    if (classData.name && classData.name.length > 100) {
      errors.push('Nome da turma deve ter no máximo 100 caracteres');
    }

    if (!classData.description || classData.description.trim().length === 0) {
      errors.push('Descrição é obrigatória');
    }

    if (classData.maxStudents && (classData.maxStudents < 1 || classData.maxStudents > 50)) {
      errors.push('Máximo de alunos deve estar entre 1 e 50');
    }

    if (!classData.schedule || classData.schedule.trim().length === 0) {
      errors.push('Horário é obrigatório');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      maxStudents: this.maxStudents,
      schedule: this.schedule,
      isActive: this.isActive,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

class ClassRepository {
  constructor() {
    this.classes = [];
    this.nextId = 1;
    this.initializeWithSampleData();
  }

  initializeWithSampleData() {
    const sampleClasses = [
      {
        name: 'Desenvolvimento Web - Turma A',
        description: 'Curso completo de desenvolvimento web com HTML, CSS, JavaScript e Node.js',
        maxStudents: 25,
        schedule: 'Segunda e Quarta - 19h às 22h'
      },
      {
        name: 'Python para Iniciantes',
        description: 'Introdução à programação com Python',
        maxStudents: 30,
        schedule: 'Terça e Quinta - 18h às 21h'
      },
      {
        name: 'React Avançado',
        description: 'Desenvolvimento de aplicações web com React.js',
        maxStudents: 20,
        schedule: 'Sábado - 8h às 17h'
      }
    ];

    sampleClasses.forEach(classData => {
      const classObj = new Class(
        this.nextId++,
        classData.name,
        classData.description,
        classData.maxStudents,
        classData.schedule
      );
      this.classes.push(classObj);
    });
  }

  findAll(filters = {}) {
    let result = [...this.classes];

    if (filters.name) {
      const searchName = filters.name.toLowerCase();
      result = result.filter(classObj => 
        classObj.name.toLowerCase().includes(searchName)
      );
    }

    if (filters.isActive !== undefined) {
      result = result.filter(classObj => classObj.isActive === filters.isActive);
    }

    return result.map(classObj => classObj.toJSON());
  }

  findById(id) {
    const classObj = this.classes.find(classObj => classObj.id === parseInt(id));
    return classObj ? classObj.toJSON() : null;
  }

  findByName(name) {
    const classObj = this.classes.find(classObj => 
      classObj.name.toLowerCase() === name.toLowerCase()
    );
    return classObj ? classObj.toJSON() : null;
  }

  create(classData) {
    const validation = Class.validate(classData);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    if (this.findByName(classData.name)) {
      throw new Error('Já existe uma turma com este nome');
    }

    const classObj = new Class(
      this.nextId++,
      classData.name.trim(),
      classData.description.trim(),
      parseInt(classData.maxStudents) || 30,
      classData.schedule.trim()
    );

    this.classes.push(classObj);
    return classObj.toJSON();
  }

  update(id, classData) {
    const classIndex = this.classes.findIndex(classObj => classObj.id === parseInt(id));
    
    if (classIndex === -1) {
      return null;
    }

    const existingClass = this.classes[classIndex];
    
    if (classData.name && classData.name !== existingClass.name) {
      const nameExists = this.classes.find(c => 
        c.name.toLowerCase() === classData.name.toLowerCase() && c.id !== parseInt(id)
      );
      if (nameExists) {
        throw new Error('Já existe uma turma com este nome');
      }
    }

    const dataToValidate = {
      name: classData.name || existingClass.name,
      description: classData.description || existingClass.description,
      maxStudents: classData.maxStudents || existingClass.maxStudents,
      schedule: classData.schedule || existingClass.schedule
    };

    const validation = Class.validate(dataToValidate);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    if (classData.name !== undefined) existingClass.name = classData.name.trim();
    if (classData.description !== undefined) existingClass.description = classData.description.trim();
    if (classData.maxStudents !== undefined) existingClass.maxStudents = parseInt(classData.maxStudents);
    if (classData.schedule !== undefined) existingClass.schedule = classData.schedule.trim();
    if (classData.isActive !== undefined) existingClass.isActive = classData.isActive;
    existingClass.updatedAt = new Date();

    return existingClass.toJSON();
  }

  delete(id) {
    const classIndex = this.classes.findIndex(classObj => classObj.id === parseInt(id));
    
    if (classIndex === -1) {
      return false;
    }

    this.classes.splice(classIndex, 1);
    return true;
  }

  deactivate(id) {
    const classIndex = this.classes.findIndex(classObj => classObj.id === parseInt(id));
    
    if (classIndex === -1) {
      return null;
    }

    this.classes[classIndex].isActive = false;
    this.classes[classIndex].updatedAt = new Date();
    
    return this.classes[classIndex].toJSON();
  }

  activate(id) {
    const classIndex = this.classes.findIndex(classObj => classObj.id === parseInt(id));
    
    if (classIndex === -1) {
      return null;
    }

    this.classes[classIndex].isActive = true;
    this.classes[classIndex].updatedAt = new Date();
    
    return this.classes[classIndex].toJSON();
  }

  getStudentsInClass(classId, studentRepository) {
    const students = studentRepository.findAll({ classId: parseInt(classId) });
    return students;
  }

  canAddStudent(classId, studentRepository) {
    const classObj = this.findById(classId);
    if (!classObj || !classObj.isActive) {
      return { canAdd: false, reason: 'Turma não encontrada ou inativa' };
    }

    const currentStudents = studentRepository.findAll({ classId: parseInt(classId) });
    
    if (currentStudents.length >= classObj.maxStudents) {
      return { 
        canAdd: false, 
        reason: `Turma já atingiu o limite máximo de ${classObj.maxStudents} alunos` 
      };
    }

    return { 
      canAdd: true, 
      availableSpots: classObj.maxStudents - currentStudents.length 
    };
  }

  getStats(studentRepository) {
    const total = this.classes.length;
    const active = this.classes.filter(c => c.isActive).length;
    const inactive = total - active;

    // Calcular ocupação das turmas
    const classesWithStudents = this.classes.map(classObj => {
      const studentsCount = studentRepository.findAll({ classId: classObj.id }).length;
      return {
        className: classObj.name,
        currentStudents: studentsCount,
        maxStudents: classObj.maxStudents,
        occupationRate: Math.round((studentsCount / classObj.maxStudents) * 100)
      };
    });

    return {
      total,
      active,
      inactive,
      classesWithStudents
    };
  }
}

const classRepository = new ClassRepository();

module.exports = {
  Class,
  classRepository
};