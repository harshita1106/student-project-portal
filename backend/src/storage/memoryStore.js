import { randomUUID } from 'crypto';
import { hashPassword } from '../utils/auth.js';

class MemoryStore {
  constructor() {
    // Seed password hashes dynamically at startup
    const defaultPasswordHash = hashPassword('password123');

    this.users = [
      {
        _id: 'u1',
        name: 'Harshita',
        email: 'harshita@portal.edu',
        password: defaultPasswordHash,
        role: 'Student',
        rollNumber: 'CS2023001',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'u2',
        name: 'Diya Sharma',
        email: 'diya@portal.edu',
        password: defaultPasswordHash,
        role: 'Student',
        rollNumber: 'CS2023015',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'u3',
        name: 'Dr. Ramesh Prasad',
        email: 'ramesh@portal.edu',
        password: defaultPasswordHash,
        role: 'Mentor',
        rollNumber: 'MENTOR001',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: 'u4',
        name: 'Dr. Ananya Rao',
        email: 'ananya@portal.edu',
        password: defaultPasswordHash,
        role: 'Mentor',
        rollNumber: 'MENTOR002',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    this.projects = [
      {
        _id: 'p1',
        title: 'Smart Agri-Tech IoT System',
        description: 'An IoT project monitoring soil moisture, temperature, and automated irrigation utilizing NodeMCU and Flask backend.',
        students: [
          { studentId: 'u1', name: 'Harshita', rollNumber: 'CS2023001' },
          { studentId: 'u2', name: 'Diya Sharma', rollNumber: 'CS2023015' }
        ],
        mentor: 'Dr. Ramesh Prasad',
        mentorId: 'u3',
        creatorId: 'u3', // Created by Dr. Ramesh
        status: 'In Progress',
        techStack: ['IoT', 'Flask', 'Python', 'C++', 'Raspberry Pi'],
        startDate: new Date('2026-05-01T00:00:00.000Z'),
        endDate: new Date('2026-08-30T00:00:00.000Z'),
        createdAt: new Date('2026-05-01T10:00:00.000Z'),
        updatedAt: new Date('2026-06-20T12:30:00.000Z')
      },
      {
        _id: 'p2',
        title: 'AI-Powered Medical Diagnosis Portal',
        description: 'A deep learning portal built to detect pneumonia and other chest infections from X-ray scans using PyTorch.',
        students: [
          { studentId: 'u1', name: 'Harshita', rollNumber: 'CS2023001' }
        ],
        mentor: 'Dr. Ananya Rao',
        mentorId: 'u4',
        creatorId: 'u4', // Created by Dr. Ananya
        status: 'Completed',
        techStack: ['PyTorch', 'React', 'FastAPI', 'TailwindCSS'],
        startDate: new Date('2026-01-10T00:00:00.000Z'),
        endDate: new Date('2026-04-15T00:00:00.000Z'),
        createdAt: new Date('2026-01-10T09:00:00.000Z'),
        updatedAt: new Date('2026-04-15T17:00:00.000Z')
      }
    ];

    this.tasks = [
      {
        _id: 't1',
        projectId: 'p1',
        title: 'Wire IoT Sensors',
        description: 'Connect soil moisture sensor and DHT11 temperature sensor to NodeMCU ESP8266.',
        assignedTo: 'Harshita',
        assignedToId: 'u1',
        creatorId: 'u3',
        status: 'Completed',
        priority: 'High',
        dueDate: new Date('2026-05-15T00:00:00.000Z'),
        createdAt: new Date('2026-05-02T11:00:00.000Z'),
        updatedAt: new Date('2026-05-14T16:00:00.000Z')
      },
      {
        _id: 't2',
        projectId: 'p1',
        title: 'Develop Flask API endpoints',
        description: 'Create endpoints to receive sensor logs and trigger motor status based on threshold parameters.',
        assignedTo: 'Diya Sharma',
        assignedToId: 'u2',
        creatorId: 'u3',
        status: 'In Progress',
        priority: 'Medium',
        dueDate: new Date('2026-07-10T00:00:00.000Z'),
        createdAt: new Date('2026-05-05T09:00:00.000Z'),
        updatedAt: new Date('2026-06-15T11:45:00.000Z')
      }
    ];
  }

  // Users CRUD
  async userFindOne(query = {}) {
    const { email, rollNumber } = query;
    const user = this.users.find(u => {
      if (email && u.email.toLowerCase() === email.toLowerCase()) return true;
      if (rollNumber && u.rollNumber && u.rollNumber.toUpperCase() === rollNumber.toUpperCase()) return true;
      return false;
    });
    return user ? { ...user } : null;
  }

  async userFindById(id) {
    const user = this.users.find(u => u._id === id);
    return user ? { ...user } : null;
  }

  async userCreate(data) {
    const newUser = {
      _id: randomUUID(),
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role || 'Student',
      rollNumber: data.rollNumber || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.push(newUser);
    return { ...newUser };
  }

  // Projects CRUD
  async projectFind(filterOptions = {}) {
    let result = [...this.projects];
    const { search, status, tech, sortBy, sortOrder } = filterOptions;

    // Search filter
    if (search) {
      const query = search.toLowerCase();
      result = result.filter(
        p =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.mentor.toLowerCase().includes(query) ||
          p.students.some(s => s.name.toLowerCase().includes(query) || s.rollNumber.toLowerCase().includes(query))
      );
    }

    // Status filter
    if (status) {
      result = result.filter(p => p.status === status);
    }

    // Tech filter
    if (tech) {
      result = result.filter(p => p.techStack.some(t => t.toLowerCase() === tech.toLowerCase()));
    }

    // Sorting
    if (sortBy) {
      result.sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA instanceof Date) valA = valA.getTime();
        if (valB instanceof Date) valB = valB.getTime();

        const orderMultiplier = sortOrder === 'desc' ? -1 : 1;
        if (valA < valB) return -1 * orderMultiplier;
        if (valA > valB) return 1 * orderMultiplier;
        return 0;
      });
    } else {
      result.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    }

    return result;
  }

  async projectFindById(id) {
    const project = this.projects.find(p => p._id === id);
    if (!project) return null;
    return { ...project };
  }

  async projectCreate(data, creatorId) {
    const newProject = {
      _id: randomUUID(),
      title: data.title,
      description: data.description,
      students: data.students || [],
      mentor: data.mentor,
      mentorId: data.mentorId || creatorId,
      creatorId: creatorId,
      status: data.status || 'Proposed',
      techStack: data.techStack || [],
      startDate: data.startDate ? new Date(data.startDate) : new Date(),
      endDate: data.endDate ? new Date(data.endDate) : new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.projects.push(newProject);
    return { ...newProject };
  }

  async projectFindByIdAndUpdate(id, data) {
    const index = this.projects.findIndex(p => p._id === id);
    if (index === -1) return null;

    const updated = {
      ...this.projects[index],
      ...data,
      updatedAt: new Date()
    };

    if (data.startDate) updated.startDate = new Date(data.startDate);
    if (data.endDate) updated.endDate = new Date(data.endDate);

    this.projects[index] = updated;
    return { ...updated };
  }

  async projectFindByIdAndDelete(id) {
    const index = this.projects.findIndex(p => p._id === id);
    if (index === -1) return null;

    const deleted = this.projects[index];
    this.projects.splice(index, 1);
    this.tasks = this.tasks.filter(t => t.projectId !== id);

    return deleted;
  }

  // Tasks CRUD
  async taskFind(filter = {}) {
    let result = [...this.tasks];
    if (filter.projectId) {
      result = result.filter(t => t.projectId === filter.projectId);
    }
    return result;
  }

  async taskFindById(id) {
    const task = this.tasks.find(t => t._id === id);
    if (!task) return null;
    return { ...task };
  }

  async taskCreate(data, creatorId) {
    const newTask = {
      _id: randomUUID(),
      projectId: data.projectId,
      title: data.title,
      description: data.description || '',
      assignedTo: data.assignedTo || '',
      assignedToId: data.assignedToId || null,
      creatorId: creatorId,
      status: data.status || 'To Do',
      priority: data.priority || 'Medium',
      dueDate: data.dueDate ? new Date(data.dueDate) : new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.tasks.push(newTask);
    return { ...newTask };
  }

  async taskFindByIdAndUpdate(id, data) {
    const index = this.tasks.findIndex(t => t._id === id);
    if (index === -1) return null;

    const updated = {
      ...this.tasks[index],
      ...data,
      updatedAt: new Date()
    };

    if (data.dueDate) updated.dueDate = new Date(data.dueDate);

    this.tasks[index] = updated;
    return { ...updated };
  }

  async taskFindByIdAndDelete(id) {
    const index = this.tasks.findIndex(t => t._id === id);
    if (index === -1) return null;

    const deleted = this.tasks[index];
    this.tasks.splice(index, 1);
    return deleted;
  }

  async getDistinctTechStack() {
    const tags = new Set();
    this.projects.forEach(p => {
      p.techStack.forEach(t => tags.add(t));
    });
    return Array.from(tags);
  }
}

export const memoryStore = new MemoryStore();
