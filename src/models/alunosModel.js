class Student {
  constructor(id, name, email, age, phone, enrollmentDate = new Date()) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.age = age;
    this.phone = phone;
    this.enrollmentDate = enrollmentDate;
    this.classId = null; // ID da turma
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  static validate(studentData) {
    const errors = [];

    if (!studentData.name || studentData.name.trim().length === 0) {
      errors.push('Nome é obrigatório');
    }

    if (studentData.name && studentData.name.length > 100) {
      errors.push('Nome deve ter no máximo 100 caracteres');
    }

    if (!studentData.email || !studentData.email.includes('@')) {
      errors.push('Email válido é obrigatório');
    }

    if (!studentData.age || studentData.age < 16 || studentData.age > 100) {
      errors.push('Idade deve estar entre 16 e 100 anos');
    }

    if (!studentData.phone || studentData.phone.trim().length < 10) {
      errors.push('Telefone é obrigatório (mínimo 10 caracteres)');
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
      email: this.email,
      age: this.age,
      phone: this.phone,
      classId: this.classId,
      enrollmentDate: this.enrollmentDate,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

class StudentRepository {
  constructor() {
    this.students = [];
    this.nextId = 1;
    this.initializeWithSampleData();
  }

  initializeWithSampleData() {
    const sampleStudents = [
      {
        name: 'João Silva',
        email: 'joao@email.com',
        age: 20,
        phone: '(11) 99999-1234'
      },
      {
        name: 'Maria Santos',
        email: 'maria@email.com',
        age: 22,
        phone: '(11) 88888-5678'
      },
      {
        name: 'Carlos Oliveira',
        email: 'carlos@email.com',
        age: 19,
        phone: '(11) 77777-9012'
      }
    ];

    sampleStudents.forEach(studentData => {
      const student = new Student(
        this.nextId++,
        studentData.name,
        studentData.email,
        studentData.age,
        studentData.phone
      );
      this.students.push(student);
    });
  }

  findAll(filters = {}) {
    let result = [...this.students];

    if (filters.name) {
      const searchName = filters.name.toLowerCase();
      result = result.filter(student => 
        student.name.toLowerCase().includes(searchName)
      );
    }

    if (filters.classId) {
      result = result.filter(student => student.classId == filters.classId);
    }

    return result.map(student => student.toJSON());
  }

  findById(id) {
    const student = this.students.find(student => student.id === parseInt(id));
    return student ? student.toJSON() : null;
  }

  findByEmail(email) {
    const student = this.students.find(student => student.email === email);
    return student ? student.toJSON() : null;
  }

  create(studentData) {
    const validation = Student.validate(studentData);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    if (this.findByEmail(studentData.email)) {
      throw new Error('Email já está em uso');
    }

    const student = new Student(
      this.nextId++,
      studentData.name.trim(),
      studentData.email.trim().toLowerCase(),
      parseInt(studentData.age),
      studentData.phone.trim()
    );

    this.students.push(student);
    return student.toJSON();
  }

  update(id, studentData) {
    const studentIndex = this.students.findIndex(student => student.id === parseInt(id));
    
    if (studentIndex === -1) {
      return null;
    }

    const existingStudent = this.students[studentIndex];
    
    if (studentData.email && studentData.email !== existingStudent.email) {
      const emailExists = this.students.find(s => 
        s.email === studentData.email.toLowerCase() && s.id !== parseInt(id)
      );
      if (emailExists) {
        throw new Error('Email já está em uso');
      }
    }

    const dataToValidate = {
      name: studentData.name || existingStudent.name,
      email: studentData.email || existingStudent.email,
      age: studentData.age || existingStudent.age,
      phone: studentData.phone || existingStudent.phone
    };

    const validation = Student.validate(dataToValidate);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    if (studentData.name !== undefined) existingStudent.name = studentData.name.trim();
    if (studentData.email !== undefined) existingStudent.email = studentData.email.trim().toLowerCase();
    if (studentData.age !== undefined) existingStudent.age = parseInt(studentData.age);
    if (studentData.phone !== undefined) existingStudent.phone = studentData.phone.trim();
    if (studentData.classId !== undefined) existingStudent.classId = studentData.classId;
    existingStudent.updatedAt = new Date();

    return existingStudent.toJSON();
  }

  delete(id) {
    const studentIndex = this.students.findIndex(student => student.id === parseInt(id));
    
    if (studentIndex === -1) {
      return false;
    }

    this.students.splice(studentIndex, 1);
    return true;
  }

  assignToClass(studentId, classId) {
    const studentIndex = this.students.findIndex(student => student.id === parseInt(studentId));
    
    if (studentIndex === -1) {
      return null;
    }

    this.students[studentIndex].classId = classId;
    this.students[studentIndex].updatedAt = new Date();
    
    return this.students[studentIndex].toJSON();
  }

  getStats() {
    const total = this.students.length;
    const withClass = this.students.filter(student => student.classId).length;
    const withoutClass = total - withClass;

    return {
      total,
      withClass,
      withoutClass,
      averageAge: total > 0 ? Math.round(
        this.students.reduce((sum, student) => sum + student.age, 0) / total
      ) : 0
    };
  }
}

const studentRepository = new StudentRepository();

module.exports = {
  Student,
  studentRepository
};