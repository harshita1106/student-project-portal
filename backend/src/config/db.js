import mongoose from 'mongoose';
import { memoryStore } from '../storage/memoryStore.js';

let isConnected = false;
let dbMode = 'In-Memory Fallback';

// Define Mongoose User Schema
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Student', 'Mentor'], default: 'Student' },
  rollNumber: { type: String, default: null } // Optional, populated for Students
}, { timestamps: true });

// Define Mongoose Project Schema
const StudentSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  rollNumber: { type: String, required: true }
});

const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  students: [StudentSchema],
  mentor: { type: String, required: true },
  mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Proposed', 'In Progress', 'Completed'], default: 'Proposed' },
  techStack: [String],
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, default: Date.now }
}, { timestamps: true });

// Define Mongoose Task Schema
const TaskSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  assignedTo: { type: String, default: '' },
  assignedToId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['To Do', 'In Progress', 'Under Review', 'Completed'], default: 'To Do' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  dueDate: { type: Date, default: Date.now }
}, { timestamps: true });

const UserModel = mongoose.model('User', UserSchema);
const ProjectModel = mongoose.model('Project', ProjectSchema);
const TaskModel = mongoose.model('Task', TaskSchema);

// Database Adapter Interface
export const db = {
  getMode: () => dbMode,
  isConnected: () => isConnected,

  User: {
    findOne: async (query = {}) => {
      if (isConnected) {
        const mongoQuery = {};
        if (query.email) mongoQuery.email = query.email.toLowerCase();
        if (query.rollNumber) mongoQuery.rollNumber = query.rollNumber.toUpperCase();
        return await UserModel.findOne(mongoQuery).exec();
      } else {
        return await memoryStore.userFindOne(query);
      }
    },

    findById: async (id) => {
      if (isConnected) {
        return await UserModel.findById(id).exec();
      } else {
        return await memoryStore.userFindById(id);
      }
    },

    create: async (data) => {
      if (isConnected) {
        const user = new UserModel(data);
        return await user.save();
      } else {
        return await memoryStore.userCreate(data);
      }
    }
  },

  Project: {
    find: async (filterOptions = {}) => {
      if (isConnected) {
        const { search, status, tech, sortBy, sortOrder } = filterOptions;
        const query = {};

        if (search) {
          const regex = new RegExp(search, 'i');
          query.$or = [
            { title: regex },
            { description: regex },
            { mentor: regex },
            { 'students.name': regex },
            { 'students.rollNumber': regex }
          ];
        }

        if (status) {
          query.status = status;
        }

        if (tech) {
          query.techStack = { $in: [new RegExp(`^${tech}$`, 'i')] };
        }

        let mongoQuery = ProjectModel.find(query);

        if (sortBy) {
          const order = sortOrder === 'desc' ? -1 : 1;
          mongoQuery = mongoQuery.sort({ [sortBy]: order });
        } else {
          mongoQuery = mongoQuery.sort({ updatedAt: -1 });
        }

        return await mongoQuery.exec();
      } else {
        return await memoryStore.projectFind(filterOptions);
      }
    },

    findById: async (id) => {
      if (isConnected) {
        return await ProjectModel.findById(id).exec();
      } else {
        return await memoryStore.projectFindById(id);
      }
    },

    create: async (data, creatorId) => {
      if (isConnected) {
        const project = new ProjectModel({ ...data, creatorId });
        return await project.save();
      } else {
        return await memoryStore.projectCreate(data, creatorId);
      }
    },

    findByIdAndUpdate: async (id, data) => {
      if (isConnected) {
        return await ProjectModel.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
      } else {
        return await memoryStore.projectFindByIdAndUpdate(id, data);
      }
    },

    findByIdAndDelete: async (id) => {
      if (isConnected) {
        const deletedProject = await ProjectModel.findByIdAndDelete(id).exec();
        if (deletedProject) {
          await TaskModel.deleteMany({ projectId: id }).exec();
        }
        return deletedProject;
      } else {
        return await memoryStore.projectFindByIdAndDelete(id);
      }
    },

    getDistinctTechStack: async () => {
      if (isConnected) {
        return await ProjectModel.distinct('techStack').exec();
      } else {
        return await memoryStore.getDistinctTechStack();
      }
    }
  },

  Task: {
    find: async (filter = {}) => {
      if (isConnected) {
        return await TaskModel.find(filter).sort({ dueDate: 1 }).exec();
      } else {
        return await memoryStore.taskFind(filter);
      }
    },

    findById: async (id) => {
      if (isConnected) {
        return await TaskModel.findById(id).exec();
      } else {
        return await memoryStore.taskFindById(id);
      }
    },

    create: async (data, creatorId) => {
      if (isConnected) {
        const task = new TaskModel({ ...data, creatorId });
        return await task.save();
      } else {
        return await memoryStore.taskCreate(data, creatorId);
      }
    },

    findByIdAndUpdate: async (id, data) => {
      if (isConnected) {
        return await TaskModel.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
      } else {
        return await memoryStore.taskFindByIdAndUpdate(id, data);
      }
    },

    findByIdAndDelete: async (id) => {
      if (isConnected) {
        return await TaskModel.findByIdAndDelete(id).exec();
      } else {
        return await memoryStore.taskFindByIdAndDelete(id);
      }
    }
  }
};

// Database Connection Helper
export const connectDatabase = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('\n⚠️  [DATABASE] MONGODB_URI environment variable is not defined.');
    console.warn('⚠️  [DATABASE] Falling back to high-fidelity In-Memory Storage mode.\n');
    isConnected = false;
    dbMode = 'In-Memory Fallback';
    return;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000
    });
    isConnected = true;
    dbMode = 'MongoDB Connected';
    console.log(`\n🚀 [DATABASE] Successfully connected to MongoDB at ${uri.split('@').pop() || uri}\n`);
  } catch (error) {
    console.warn(`\n⚠️  [DATABASE] Failed to connect to MongoDB: ${error.message}`);
    console.warn('⚠️  [DATABASE] Falling back to high-fidelity In-Memory Storage mode.\n');
    isConnected = false;
    dbMode = 'In-Memory Fallback';
  }
};
