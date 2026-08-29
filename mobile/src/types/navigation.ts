import { Task } from './task';

/**
 * Root Navigation Stack Parameter List
 */
export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  Home: undefined;
  AddTask: undefined;
  EditTask: { task: Task };
  TaskDetails: { taskId: string };
};
