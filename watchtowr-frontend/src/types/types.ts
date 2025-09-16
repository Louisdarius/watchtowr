export enum PriorityEnum {
  low = "LOW",
  medium = "MEDIUM",
  hign = "HIGH",
}

export enum TaskStatusEnum {
  todo = "TODO",
  inProgress = "IN_PROGRESS",
  done = "DONE",
}

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: PriorityEnum;
  status: TaskStatusEnum;
  created_at: Date;
  due_date: Date;
}

export interface SidebarTask {
  name: string;
  user: User;
}

export enum UserStatusEnum {
  active = "ACTIVE",
  inactive = "INACTIVE",
}

export enum RoleLevelEnum {
  admin = "ADMIN",
  user = "USER",
}

export interface User {
  id: number;
  name: string;
  email: string;
  photo_url?: string;
  role: RoleLevelEnum;
  status: UserStatusEnum;
  created_at: Date | null;
}

export interface ChangeActiveUserPassword {
  password: string;
  confirmPassword: string;
  currentPassword: string;
}
