import {aiLimit} from '../middleware/limits.js';
import {summarize} from '../summary.js';
import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { failure } from '../controllers/auth.controller.js';
import { requireJwt } from '../middleware/auth.middleware.js';
import { Workspace, Membership, Project, Task, statuses } from '../models/work.model.js';

export const workRoutes = Router();
const workspacePath = '/workspaces/:workspaceId/projects';
const taskPath = workspacePath + '/:projectId/tasks';
const id = z.string().regex(/^[a-f0-9]{24}$/);
const named = z.strictObject({ name: z.string().trim().min(1).max(100) });
const fields = {
  title: z.string().trim().min(1).max(200),
  description: z.string().max(4000),
  status: z.enum(statuses)
};
const createTask = z.strictObject({
  ...fields, description: fields.description.default(''), status: fields.status.default('TODO')
});
const updateTask = z.strictObject({ ...fields, version: z.number().int().min(0) });
const missing = res => failure(res, 404, 'NOT_FOUND', 'Resource unavailable.');
const invalid = res => failure(res, 400, 'INVALID_INPUT', 'Check the supplied fields.');

workRoutes.get('/workspaces', requireJwt, async (_req, res) => {
  const memberships = await Membership.find({ userId: res.locals.userId }).select('workspaceId');
  const items = await Workspace.find({ _id: { $in: memberships.map(row => row.workspaceId) } }).sort('_id');
  res.json({ items, nextCursor: null });
});

workRoutes.post('/workspaces', requireJwt, async (req, res) => {
  const input = named.safeParse(req.body);
  if (!input.success) return invalid(res);
  const userId = res.locals.userId;
  const workspace = await mongoose.connection.transaction(async session => {
    const [record] = await Workspace.create([{ ...input.data, createdBy: userId }], { session });
    await Membership.create([{ workspaceId: record.id, userId, role: 'Owner' }], { session });
    return record;
  });
  res.status(201).json(workspace);
});

async function checkWorkspace(req, res, next) {
  if (!id.safeParse(req.params.workspaceId).success) return missing(res);
  const member = await Membership.exists({
    workspaceId: req.params.workspaceId, userId: res.locals.userId, role: 'Owner'
  });
  if (!member) return missing(res);
  next();
}

workRoutes.get(workspacePath, requireJwt, checkWorkspace, async (req, res) => {
  const items = await Project.find({ workspaceId: req.params.workspaceId, archivedAt: null }).sort('_id');
  res.json({ items, nextCursor: null });
});

workRoutes.post(workspacePath, requireJwt, checkWorkspace, async (req, res) => {
  const input = named.safeParse(req.body);
  if (!input.success) return invalid(res);
  res.status(201).json(await Project.create({ ...input.data, workspaceId: req.params.workspaceId }));
});

async function checkProject(req, res, next) {
  const { workspaceId, projectId, taskId } = req.params;
  if (!id.safeParse(projectId).success || (taskId && !id.safeParse(taskId).success)) return missing(res);
  const project = await Project.findOne({ _id: projectId, workspaceId, archivedAt: null });
  if (!project) return missing(res);
  res.locals.project = project;
  res.locals.scope = { workspaceId, projectId, authorId: res.locals.userId, archivedAt: null };
  next();
}

const guards = [requireJwt, checkWorkspace, checkProject];
workRoutes.get(taskPath, guards, async (_req, res) => {
  const items = await Task.find(res.locals.scope).sort('position _id');
  res.json({ items, nextCursor: null, boardVersion: res.locals.project.boardVersion });
});

workRoutes.get(taskPath + '/:taskId', guards, async (req, res) => {
  const task = await Task.findOne({ ...res.locals.scope, _id: req.params.taskId });
  return task ? res.json(task) : missing(res);
});

// Write the project first to serialize updates to column positions.
async function changeBoard(res, change) {
  return mongoose.connection.transaction(async session => {
    const project = await Project.findOneAndUpdate({
      _id: res.locals.project.id, workspaceId: res.locals.scope.workspaceId, archivedAt: null
    }, { $inc: { boardVersion: 1 } }, { session });
    if (!project) return null;
    return change(session);
  });
}

async function appendPosition(scope, status, session) {
  const last = await Task.findOne({
    workspaceId: scope.workspaceId, projectId: scope.projectId, archivedAt: null, status
  }).sort('-position').session(session);
  return last ? last.position + 1 : 0;
}

workRoutes.post(taskPath, guards, aiLimit, async (req, res) => {
  const input = createTask.safeParse(req.body);
  if (!input.success) return invalid(res);
  const scope = res.locals.scope;
  const aiSummary = await summarize(input.data,res.locals.requestId);
  const task = await changeBoard(res, async session => {
    const position = await appendPosition(scope, input.data.status, session);
    const [record] = await Task.create([{ ...scope, ...input.data, aiSummary, position }], { session });
    return record;
  });
  return task ? res.status(201).json(task) : missing(res);
});

workRoutes.put(taskPath + '/:taskId', guards, async (req, res) => {
  const input = updateTask.safeParse(req.body);
  if (!input.success) return invalid(res);
  const scope = res.locals.scope;
  const { version, ...changes } = input.data;
  const query = { ...scope, _id: req.params.taskId };
  const result = await changeBoard(res, async session => {
    const task = await Task.findOne(query).session(session);
    if (!task) throw new WorkConflict(404);
    if (task.version !== version) throw new WorkConflict(409);
    if (task.status !== changes.status) task.position = await appendPosition(scope, changes.status, session);
    Object.assign(task, changes);
    task.version += 1;
    return task.save({ session });
  }).catch(handleConflict(res));
  if (res.headersSent) return;
  return result ? res.json(result) : missing(res);
});

class WorkConflict extends Error {
  constructor(status) {
    super('Task update rejected');
    this.status = status;
  }
}

function handleConflict(res) {
  return error => {
    if (!(error instanceof WorkConflict)) throw error;
    if (error.status === 404) return missing(res);
    return failure(res, 409, 'VERSION_CONFLICT', 'Task changed. Reload and try again.');
  };
}

workRoutes.delete(taskPath + '/:taskId', guards, async (req, res) => {
  const result = await changeBoard(res, async session => {
    const task = await Task.findOneAndUpdate({ ...res.locals.scope, _id: req.params.taskId },
      { $set: { archivedAt: new Date() }, $inc: { version: 1 } }, { session });
    if (!task) throw new WorkConflict(404);
    return task;
  }).catch(handleConflict(res));
  if (res.headersSent) return;
  return result ? res.sendStatus(204) : missing(res);
});
