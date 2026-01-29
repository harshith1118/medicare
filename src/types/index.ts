import type { Timestamp } from "firebase/firestore";

export type User = {
  uid: string;
  email: string | null;
  name: string | null;
  provider: string;
  photoUrl: string | null;
  createdAt: Timestamp;
};

export type TestCase = {
  id: string;
  title: string;
  requirement: string;
  steps: { id: number; action: string; expectedResult: string }[];
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Pass' | 'Fail';
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
