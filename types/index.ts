// User Profile
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Task
export interface Task {
  id?: string;
  uid: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  dueTime?: string;
  projectId?: string;
  tags: string[];
  reminder?: Date;
  recurrence?: RecurrenceType;
  subtasks: Subtask[];
  notes?: string;
  estimatedDuration?: number; // in minutes
  createdAt: Date;
  updatedAt: Date;
}

export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}


