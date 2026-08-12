// My Core - Data Modelsvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv
// All documents are user-scoped under users/{uid}/...

export type Timestamp = {
  seconds: number;
  nanoseconds: number;
};

export interface BaseEntity {
  id: string;
  createdAt: Timestamp | Date | null;
  updatedAt: Timestamp | Date | null;
}

// --- TASKS ---
export type TaskStatus = "backlog" | "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task extends BaseEntity {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  dueTime?: string | null;
  projectId?: string | null;
  tags: string[];
  reminder?: boolean;
  recurrence?: "none" | "daily" | "weekly" | "monthly" | "custom" | null;
  recurrenceRule?: string | null;
  subtasks?: Subtask[];
  notes?: string;
  estimatedMinutes?: number;
  completedAt?: Timestamp | Date | null;
}

// --- REMINDERS ---
export type ReminderType =
  | "one_time"
  | "daily"
  | "weekly"
  | "monthly"
  | "custom"
  | "deadline"
  | "follow_up";

export interface Reminder extends BaseEntity {
  title: string;
  description?: string;
  type: ReminderType;
  dueAt: string;
  channel: ("browser" | "in_app" | "email" | "calendar")[];
  fired: boolean;
  recurrenceRule?: string | null;
  taskId?: string | null;
  projectId?: string | null;
  clientId?: string | null;
}

// --- MONEY ---
export type TransactionType = "income" | "expense";
export type TransactionCategory =
  | "Food" | "Travel" | "Shopping" | "Education" | "Bills" | "Subscriptions"
  | "Business" | "Personal" | "Investment" | "Other";
export type TransactionScope = "personal" | "business";

export interface Transaction extends BaseEntity {
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  date: string;
  paymentMethod?: string;
  notes?: string;
  scope: TransactionScope;
  clientId?: string | null;
  projectId?: string | null;
  pending?: boolean;
  recurring?: boolean;
  recurrenceRule?: string | null;
}

// --- IDEAS ---
export type IdeaStatus = "IDEA" | "RESEARCH" | "VALIDATING" | "BUILDING" | "LAUNCHED" | "ARCHIVED";
export type IdeaPotential = "low" | "medium" | "high" | "gamechanger";

export interface Idea extends BaseEntity {
  title: string;
  description?: string;
  category: string;
  tags: string[];
  potential: IdeaPotential;
  status: IdeaStatus;
  projectId?: string | null;
  processed: boolean;
}

// --- VAULT ---
export type VaultCategory =
  | "Websites" | "Servers" | "APIs" | "Social Media" | "Developer"
  | "Hosting" | "WiFi" | "Software Licenses" | "Other";

export interface VaultItem extends BaseEntity {
  nameCiphertext: string;
  usernameCiphertext: string;
  passwordCiphertext: string;
  urlCiphertext: string;
  notesCiphertext: string;
  category: VaultCategory;
  tags: string[];
  lastAccessedAt?: Timestamp | Date | null;
}

export interface VaultKeyDocument {
  id: string;
  salt: string;
  iterations: number;
  encryptedDataKey: string;
}

// --- PROJECTS / GOALS / CLIENTS ---
export interface Project extends BaseEntity {
  name: string;
  description?: string;
  status: "planning" | "active" | "on_hold" | "completed" | "archived";
  priority: TaskPriority;
  startDate?: string | null;
  deadline?: string | null;
  progress: number;
  tags: string[];
  clientId?: string | null;
  goalId?: string | null;
}

export interface Goal extends BaseEntity {
  title: string;
  description?: string;
  type: "business" | "financial" | "education" | "technical" | "personal" | "content";
  target?: string;
  deadline?: string | null;
  progress: number;
  status: "active" | "completed" | "archived";
}

export interface Client extends BaseEntity {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  website?: string;
  status: "lead" | "negotiation" | "active" | "payment_pending" | "completed" | "archived";
  notes?: string;
  tags: string[];
}

// --- ACTIVITY LOG ---
export type ActivityAction =
  | "login" | "logout" | "vault_access" | "vault_modification"
  | "transaction_created" | "task_created" | "task_completed"
  | "document_uploaded" | "document_deleted";

export interface ActivityEntry extends BaseEntity {
  action: ActivityAction;
  entityType?: string;
  entityId?: string;
  detail?: string;
}

// --- USER PROFILE ---
export interface UserProfile extends BaseEntity {
  displayName: string;
  email: string;
  photoURL?: string;
  timezone: string;
  defaultCurrency: string;
  theme: "dark" | "light" | "system";
}