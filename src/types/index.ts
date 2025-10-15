export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    createdAt: string;
    updatedAt: string;
  }
  
  export interface Service {
    id: string;
    title: string;
    description: string;
    status: 'pending' | 'validated' | 'rejected';
    userId: string;
    createdAt: string;
  }