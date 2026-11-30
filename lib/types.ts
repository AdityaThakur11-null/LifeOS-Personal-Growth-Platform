export type Priority = "high" | "medium" | "low";
export type GoalCategory = "Career" | "Learning" | "Health" | "Finance" | "Personal" | "Project";
export type ProjectStatus = "idea" | "building" | "shipped";

export interface Milestone {
  id: string;
  text: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  category: GoalCategory;
  /** Manual progress (0-100). Ignored when the goal has milestones. */
  progress: number;
  deadline?: string;
  milestones: Milestone[];
  createdAt: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  level: number;
  target: number;
}

export interface Task {
  id: string;
  text: string;
  done: boolean;
  priority: Priority;
  due?: string;
  goalId?: string;
  createdAt: string;
  completedAt?: string;
}

export interface RoadmapItem {
  id: string;
  text: string;
  done: boolean;
}

export interface RoadmapStage {
  id: string;
  title: string;
  description: string;
  items: RoadmapItem[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  tech: string[];
  progress: number;
  status: ProjectStatus;
  link?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  source?: "local" | "claude";
  at: string;
}

export interface Profile {
  name: string;
  career: string;
  study: string;
  hoursPerDay: number;
  bio: string;
  targetDate?: string;
  trackId: string;
  avatar?: string;
}

export interface Workspace {
  version: 2;
  profile: Profile;
  goals: Goal[];
  skills: Skill[];
  tasks: Task[];
  roadmap: RoadmapStage[];
  projects: Project[];
  /** Count of completed actions per local day, keyed YYYY-MM-DD. */
  activity: Record<string, number>;
  chat: ChatMessage[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  isDemo?: boolean;
}

export type ThemePref = "dark" | "light" | "system";

export const GOAL_CATEGORIES: GoalCategory[] = ["Career", "Learning", "Project", "Health", "Finance", "Personal"];
