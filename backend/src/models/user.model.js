import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  displayName: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  passwordHash: { type: String, required: true, select: false }
}, { timestamps: true, collection: 'users' });

export const User = mongoose.model('User', userSchema);

export function publicUser(user) {
  return { id: user._id.toString(), displayName: user.displayName, email: user.email };
}
