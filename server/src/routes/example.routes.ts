import { Router } from 'express';
import { exampleController } from '../controllers/example.controller';

const router = Router();

/**
 * @swagger
 * /api/v1/examples:
 *   get:
 *     summary: Get all examples
 *     tags: [Examples]
 *     responses:
 *       200:
 *         description: List of examples
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 */
router.get('/', exampleController.getAll);

/**
 * @swagger
 * /api/v1/examples/{id}:
 *   get:
 *     summary: Get example by ID
 *     tags: [Examples]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Example details
 *       404:
 *         description: Example not found
 */
router.get('/:id', exampleController.getById);

/**
 * @swagger
 * /api/v1/examples:
 *   post:
 *     summary: Create a new example
 *     tags: [Examples]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Example created
 */
router.post('/', exampleController.create);

export default router;
