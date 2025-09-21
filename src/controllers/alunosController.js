/**
 * @openapi
 * components:
 *   schemas:
 *     Aluno:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único do aluno
 *         nome:
 *           type: string
 *           description: Nome completo do aluno
 *         protocolo:
 *           type: string
 *           description: Número de matrícula/protocolo
 *         id_turma:
 *           type: integer
 *           description: ID da turma do aluno
 *         email:
 *           type: string
 *           description: Email do aluno
 *       example:
 *         id: 1
 *         nome: "João Silva"
 *         protocolo: "2023001"
 *         id_turma: 1
 *         email: "joao@email.com"
 */

const { studentRepository } = require('../models/alunosModel');
const { classRepository } = require('../models/turmasModel');

class StudentController {
  // GET /api/students
  async getAllStudents(req, res) {
    try {
      const { name, classId } = req.query;
      
      const filters = {};
      if (name) filters.name = name;
      if (classId) filters.classId = classId;

      const students = studentRepository.findAll(filters);
      
      res.json({
        success: true,
        data: students,
        total: students.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar alunos',
        message: error.message
      });
    }
  }

  // GET /api/students/:id
  async getStudentById(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      const student = studentRepository.findById(id);
      
      if (!student) {
        return res.status(404).json({
          success: false,
          error: 'Aluno não encontrado'
        });
      }

      // Buscar dados da turma se o aluno estiver matriculado
      if (student.classId) {
        const classData = classRepository.findById(student.classId);
        student.class = classData;
      }

      res.json({
        success: true,
        data: student
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar aluno',
        message: error.message
      });
    }
  }

  // POST /api/students
  async createStudent(req, res) {
    try {
      const student = studentRepository.create(req.body);
      
      res.status(201).json({
        success: true,
        message: 'Aluno criado com sucesso',
        data: student
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Erro ao criar aluno',
        message: error.message
      });
    }
  }

  // PUT /api/students/:id
  async updateStudent(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      const student = studentRepository.update(id, req.body);
      
      if (!student) {
        return res.status(404).json({
          success: false,
          error: 'Aluno não encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Aluno atualizado com sucesso',
        data: student
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Erro ao atualizar aluno',
        message: error.message
      });
    }
  }

  // DELETE /api/students/:id
  async deleteStudent(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      const deleted = studentRepository.delete(id);
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Aluno não encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Aluno deletado com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao deletar aluno',
        message: error.message
      });
    }
  }

  // POST /api/students/:id/assign-class
  async assignStudentToClass(req, res) {
    try {
      const { id } = req.params;
      const { classId } = req.body;
      
      if (isNaN(id) || isNaN(classId)) {
        return res.status(400).json({
          success: false,
          error: 'ID do aluno e ID da turma devem ser números válidos'
        });
      }

      // Verificar se o aluno existe
      const existingStudent = studentRepository.findById(id);
      if (!existingStudent) {
        return res.status(404).json({
          success: false,
          error: 'Aluno não encontrado'
        });
      }

      // Verificar se a turma existe e pode receber mais alunos
      const canAddResult = classRepository.canAddStudent(classId, studentRepository);
      if (!canAddResult.canAdd) {
        return res.status(400).json({
          success: false,
          error: canAddResult.reason
        });
      }

      const student = studentRepository.assignToClass(id, classId);
      
      res.json({
        success: true,
        message: 'Aluno matriculado na turma com sucesso',
        data: student
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Erro ao matricular aluno',
        message: error.message
      });
    }
  }

  // DELETE /api/students/:id/remove-class
  async removeStudentFromClass(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      const student = studentRepository.assignToClass(id, null);
      
      if (!student) {
        return res.status(404).json({
          success: false,
          error: 'Aluno não encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Aluno removido da turma com sucesso',
        data: student
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao remover aluno da turma',
        message: error.message
      });
    }
  }

  // GET /api/students/stats
  async getStats(req, res) {
    try {
      const stats = studentRepository.getStats();
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao obter estatísticas',
        message: error.message
      });
    }
  }
}

module.exports = new StudentController();