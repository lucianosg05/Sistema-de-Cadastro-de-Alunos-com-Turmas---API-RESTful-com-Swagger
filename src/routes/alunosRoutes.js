const express = require('express');
const router = express.Router();
const alunoController = require('../controllers/alunosController');

/**
 * @openapi
 * tags:
 *   name: Alunos
 *   description: Operações relacionadas a alunos
 */

/**
 * @openapi
 * /api/students:
 *   get:
 *     summary: Retorna alunos com filtros opcionais
 *     tags: [Alunos]
 */
router.get('/', alunoController.getAllStudents);

/**
 * @openapi
 * /api/students/{id}:
 *   get:
 *     summary: Retorna um aluno pelo ID
 *     tags: [Alunos]
 */
router.get('/:id', alunoController.getStudentById);

/**
 * @openapi
 * /api/students:
 *   post:
 *     summary: Cria um novo aluno
 *     tags: [Alunos]
 */
router.post('/', alunoController.createStudent);

/**
 * @openapi
 * /api/students/{id}:
 *   put:
 *     summary: Atualiza um aluno existente
 *     tags: [Alunos]
 */
router.put('/:id', alunoController.updateStudent);

/**
 * @openapi
 * /api/students/{id}:
 *   delete:
 *     summary: Remove um aluno pelo ID
 *     tags: [Alunos]
 */
router.delete('/:id', alunoController.deleteStudent);

/**
 * @openapi
 * /api/students/{id}/assign-class:
 *   post:
 *     summary: Matricula um aluno em uma turma
 *     tags: [Alunos]
 */
router.post('/:id/assign-class', alunoController.assignStudentToClass);

/**
 * @openapi
 * /api/students/{id}/remove-class:
 *   delete:
 *     summary: Remove um aluno de sua turma
 *     tags: [Alunos]
 */
router.delete('/:id/remove-class', alunoController.removeStudentFromClass);

/**
 * @openapi
 * /api/students/stats:
 *   get:
 *     summary: Retorna estatísticas dos alunos
 *     tags: [Alunos]
 */
router.get('/stats/data', alunoController.getStats);

module.exports = router;
