export type User = {
  id: string;
  email: string;
  name: string | null;
};

export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "DONE"
  | "CANCELLED";

export type TaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "URGENT";

export type TaskAssignee = {
  id: string;
  taskId: string;
  userId: string;
  assignedAt: string;
  user: User;
};

export type Comment = {
  id: string;
  content: string;
  taskId: string;
  authorId: string;
  author: User;
  createdAt: string;
  updatedAt: string;
};

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  creatorId: string;
  creator: User;
  projectId: string;
  project: {
    id: string;
    name: string;
  };
  assignees: TaskAssignee[];
  comments: Comment[];
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
};

export type DashboardProject = {
  id: string;
  name: string;
  description: string | null;
  tasks: Task[];
};

export type ProjectRole = "ADMIN" | "CONTRIBUTOR";

export type ProjectMember = {
  id: string;
  role: ProjectRole;
  joinedAt: string;
  userId: string;
  projectId: string;
  user: User;
};

export type Project = {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  owner: User;
  members: ProjectMember[];
  userRole: ProjectRole;
  createdAt: string;
  updatedAt: string;
  _count: {
    tasks: number;
  };
};