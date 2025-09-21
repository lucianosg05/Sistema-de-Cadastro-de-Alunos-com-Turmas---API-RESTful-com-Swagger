const express = require('express');
const router = express.Router();
const turmaController = require('../controllers/turmasController');

/**
 * @openapi
 * tags:
 *   name: Turmas
 *   description: Operações relacionadas a turmas
 */

/**
 * @openapi
 * /api/classes:
 *   get:
 *     summary: Retorna todas as turmas
 *     tags: [Turmas]
 *     responses:
 *       200:
 *         description: Lista de todas as turmas
 */
router.get('/', turmaController.getAllClasses);

/**
 * @openapi
 * /api/classes:
 *   post:
 *     summary: Cria uma nova turma
 *     tags: [Turmas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *             properties:
 *               nome:
 *                 type: string
 *             example:
 *               nome: "INFO4"
 *     responses:
 *       201:
 *         description: Turma criada com sucesso
 *       400:
 *         description: Dados inválidos ou turma já existe
 */
router.post('/', turmaController.createClass);

/**
 * @openapi
 * /api/classes/{id}:
 *   delete:
 *     summary: Remove uma turma pelo ID
 *     tags: [Turmas]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *     responses:
 *       204:
 *         description: Turma removida com sucesso
 *       404:
 *         description: Turma não encontrada
 */
router.delete('/:id', turmaController.deleteClass);

module.exports = router;
