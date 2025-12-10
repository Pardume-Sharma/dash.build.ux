import { Router } from 'express';
import { componentController } from '../controllers/component.controller';
import { componentDataController } from '../controllers/componentData.controller';
import { authenticate, requirePermission } from '../middleware/auth';

const router = Router();

/**
 * @swagger
 * /api/components/{id}:
 *   get:
 *     summary: Get component by ID with data
 *     tags: [Components]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Component details with data
 */
router.get('/:id', authenticate, componentController.getById);

/**
 * @swagger
 * /api/components/{id}:
 *   put:
 *     summary: Update component
 *     tags: [Components]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Component updated
 */
router.put('/:id', authenticate, requirePermission('dashboards:write'), componentController.update);
router.patch('/:id', authenticate, requirePermission('dashboards:write'), componentController.update);

/**
 * @swagger
 * /api/components/{id}:
 *   delete:
 *     summary: Delete component
 *     tags: [Components]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Component deleted
 */
router.delete('/:id', authenticate, requirePermission('dashboards:write'), componentController.delete);

/**
 * @swagger
 * /api/components/{id}/duplicate:
 *   post:
 *     summary: Duplicate component
 *     tags: [Components]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Component duplicated
 */
router.post('/:id/duplicate', componentController.duplicate);

/**
 * @swagger
 * /api/components/{id}/data:
 *   post:
 *     summary: Insert single data record
 *     tags: [Component Data]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Data inserted
 */
router.post('/:id/data', componentDataController.insertOne);

/**
 * @swagger
 * /api/components/{id}/data/bulk:
 *   post:
 *     summary: Insert bulk data records
 *     tags: [Component Data]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Bulk data inserted
 */
router.post('/:id/data/bulk', componentDataController.insertBulk);

/**
 * @swagger
 * /api/components/{id}/data:
 *   get:
 *     summary: Get component data with filtering and pagination
 *     tags: [Component Data]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: filter
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Component data
 */
router.get('/:id/data', componentDataController.getData);

/**
 * @swagger
 * /api/components/{id}/data/{recordId}:
 *   put:
 *     summary: Update data record
 *     tags: [Component Data]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: recordId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Record updated
 */
router.put('/:id/data/:recordId', componentDataController.updateOne);

/**
 * @swagger
 * /api/components/{id}/data/{recordId}:
 *   delete:
 *     summary: Delete data record
 *     tags: [Component Data]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: recordId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Record deleted
 */
router.delete('/:id/data/:recordId', componentDataController.deleteOne);

/**
 * @swagger
 * /api/components/{id}/data/aggregate:
 *   get:
 *     summary: Aggregate component data
 *     tags: [Component Data]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: operation
 *         schema:
 *           type: string
 *           enum: [count, sum, avg, min, max]
 *       - in: query
 *         name: field
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Aggregated data
 */
router.get('/:id/data/aggregate', componentDataController.aggregate);

/**
 * @swagger
 * /api/components/{id}/schema:
 *   put:
 *     summary: Update component field schema
 *     tags: [Components]
 */
router.put('/:id/schema', componentController.updateSchema);

/**
 * @swagger
 * /api/components/{id}/schema:
 *   get:
 *     summary: Get component schema
 *     tags: [Components]
 */
router.get('/:id/schema', componentController.getSchema);

export default router;
