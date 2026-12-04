import mongoose from 'mongoose';

const { Schema } = mongoose;
const ref = (model, required = true) => ({ type: Schema.Types.ObjectId, ref: model, required, default: required ? undefined : null });
const name = { type: String, required: true, trim: true, maxlength: 100 };
const options = { timestamps: true };
export const statuses = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];

const workspace = new Schema({ name, createdBy: ref('User') }, options);
workspace.index({ createdBy: 1, createdAt: 1 });
export const Workspace = mongoose.model('Workspace', workspace);

const membership = new Schema({
  workspaceId: ref('Workspace'), userId: ref('User'),
  role: { type: String, enum: ['Owner', 'Admin', 'Member', 'Viewer'], required: true }
}, options);
membership.index({ workspaceId: 1, userId: 1 }, { unique: true });
export const Membership = mongoose.model('Membership', membership);

export const Project = mongoose.model('Project', new Schema({
  name, workspaceId: ref('Workspace'), boardVersion: { type: Number, default: 0 },
  archivedAt: { type: Date, default: null }
}, options));

const task = new Schema({
  workspaceId: ref('Workspace'), projectId: ref('Project'), authorId: ref('User'),
  aiSummary: {type:String,maxlength:480},
  sprintId: ref('Sprint', false), assigneeId: ref('User', false),
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, default: '', maxlength: 4000 },
  status: { type: String, enum: statuses, default: 'TODO' },
  position: { type: Number, required: true }, version: { type: Number, default: 0 },
  archivedAt: { type: Date, default: null }
}, options);
task.index({ workspaceId: 1, projectId: 1, status: 1, position: 1, _id: 1 });
export const Task = mongoose.model('Task', task);
