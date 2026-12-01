export type Status = "TODO" | "IN_PROGRESS" | "DONE";
export type Priority = "LOW" | "MEDIUM" | "HIGH";
export type Role = "ADMIN" | "USER";

export interface UserRef {
  id: number;
  name: string;
}
export interface User extends UserRef {
  email: string;
  role: Role;
  createdAt: string;
}
export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  dueDate: string | null;
  overdue: boolean;
  assignedTo: UserRef | null;
  createdBy: UserRef | null;
  createdAt: string;
  updatedAt: string;
  permissions: { canEdit: boolean; canDelete: boolean; canChangeStatus: boolean };
}
export interface TaskPage {
  items: Task[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}
export interface Stats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
  scope: "all" | "mine";
}

export const STATUS_LABEL: Record<Status, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  DONE: "Complete",
};
export const STATUS_CLASS: Record<Status, string> = {
  TODO: "to-do",
  IN_PROGRESS: "in-progress",
  DONE: "complete",
};
export const PRIORITY_LABEL: Record<Priority, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High" };
