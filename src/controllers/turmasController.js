
/**
 * @openapi
 * components:
 *   schemas:
 *     Turma:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único da turma
 *         nome:
 *           type: string
 *           description: Nome/código da turma
 *         quantidadeAlunos:
 *           type: integer
 *           description: Quantidade de alunos na turma
 *       example:
 *         id: 1
 *         nome: "INFO1"
 *         quantidadeAlunos: 25
 */

const { classRepository } = require('../models/turmasModel');
const { studentRepository } = require('../models/alunosModel');

class ClassController {
  // GET /api/classes
  async getAllClasses(req, res) {
    try {
      const { name, isActive } = req.query;
      
      const filters = {};
      if (name) filters.name = name;
      if (isActive !== undefined) filters.isActive = isActive === 'true';

      const classes = classRepository.findAll(filters);
      
      res.json({
        success: true,
        data: classes,
        total: classes.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar turmas',
        message: error.message
      });
    }
  }

  // GET /api/classes/:id
  async getClassById(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      const classData = classRepository.findById(id);
      
      if (!classData) {
        return res.status(404).json({
          success: false,
          error: 'Turma não encontrada'
        });
      }

      // Buscar alunos da turma
      const students = classRepository.getStudentsInClass(id, studentRepository);
      classData.students = students;
      classData.currentStudents = students.length;
      classData.availableSpots = classData.maxStudents - students.length;

      res.json({
        success: true,
        data: classData
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar turma',
        message: error.message
      });
    }
  }

  // POST /api/classes
  async createClass(req, res) {
    try {
      const classData = classRepository.create(req.body);
      
      res.status(201).json({
        success: true,
        message: 'Turma criada com sucesso',
        data: classData
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Erro ao criar turma',
        message: error.message
      });
    }
  }

  // PUT /api/classes/:id
  async updateClass(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      const classData = classRepository.update(id, req.body);
      
      if (!classData) {
        return res.status(404).json({
          success: false,
          error: 'Turma não encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Turma atualizada com sucesso',
        data: classData
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Erro ao atualizar turma',
        message: error.message
      });
    }
  }

  // DELETE /api/classes/:id
  async deleteClass(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      // Verificar se há alunos matriculados
      const students = classRepository.getStudentsInClass(id, studentRepository);
      if (students.length > 0) {
        return res.status(400).json({
          success: false,
          error: `Não é possível deletar turma com ${students.length} aluno(s) matriculado(s). Remova os alunos primeiro ou use a opção de desativar.`
        });
      }

      const deleted = classRepository.delete(id);
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Turma não encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Turma deletada com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao deletar turma',
        message: error.message
      });
    }
  }

  // PUT /api/classes/:id/deactivate
  async deactivateClass(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      const classData = classRepository.deactivate(id);
      
      if (!classData) {
        return res.status(404).json({
          success: false,
          error: 'Turma não encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Turma desativada com sucesso',
        data: classData
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao desativar turma',
        message: error.message
      });
    }
  }

  // PUT /api/classes/:id/activate
  async activateClass(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      const classData = classRepository.activate(id);
      
      if (!classData) {
        return res.status(404).json({
          success: false,
          error: 'Turma não encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Turma ativada com sucesso',
        data: classData
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao ativar turma',
        message: error.message
      });
    }
  }

  // GET /api/classes/:id/students
  async getClassStudents(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      // Verificar se a turma existe
      const classData = classRepository.findById(id);
      if (!classData) {
        return res.status(404).json({
          success: false,
          error: 'Turma não encontrada'
        });
      }

      const students = classRepository.getStudentsInClass(id, studentRepository);
      
      res.json({
        success: true,
        data: {
          classId: parseInt(id),
          className: classData.name,
          students: students,
          totalStudents: students.length,
          maxStudents: classData.maxStudents,
          availableSpots: classData.maxStudents - students.length
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar alunos da turma',
        message: error.message
      });
    }
  }

  // GET /api/classes/stats
  async getStats(req, res) {
    try {
      const stats = classRepository.getStats(studentRepository);
      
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

  // GET /api/classes/:id/availability
  async checkAvailability(req, res) {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: 'ID deve ser um número válido'
        });
      }

      const availability = classRepository.canAddStudent(id, studentRepository);
      
      res.json({
        success: true,
        data: availability
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao verificar disponibilidade',
        message: error.message
      });
    }
  }
}

module.exports = new ClassController();