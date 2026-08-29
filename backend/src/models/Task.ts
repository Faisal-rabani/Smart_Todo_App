import mongoose, { Document, Schema } from 'mongoose';
import { TaskPriority, TaskStatus } from '../types';

/**
 * Task Interface extending Mongoose Document
 */
export interface ITask extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  dateTime: Date;
  deadline: Date;
  priority: TaskPriority;
  status: TaskStatus;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task must belong to a user'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Task description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    dateTime: {
      type: Date,
      required: [true, 'Task date and time is required'],
    },
    deadline: {
      type: Date,
      required: [true, 'Task deadline date is required'],
      index: true,
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: '{VALUE} is not a valid priority (low, medium, high)',
      },
      default: 'medium',
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'completed'],
        message: '{VALUE} is not a valid status (pending, completed)',
      },
      default: 'pending',
      index: true,
    },
    completed: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: any) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

/**
 * Pre-save hook to synchronize `status` and `completed` fields
 */
TaskSchema.pre<ITask>('save', function (next) {
  if (this.isModified('status')) {
    this.completed = this.status === 'completed';
  } else if (this.isModified('completed')) {
    this.status = this.completed ? 'completed' : 'pending';
  }
  next();
});

// Compound index for querying user tasks quickly by status and priority
TaskSchema.index({ userId: 1, status: 1, priority: 1 });
TaskSchema.index({ userId: 1, deadline: 1 });

export const Task = mongoose.model<ITask>('Task', TaskSchema);
