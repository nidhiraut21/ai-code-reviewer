export interface User {
  id: number;
  email: string;
}

export interface ReviewResult {
  status: 'error' | 'success' | 'suggestion';
  message: string;
  details: {
    type: 'syntax' | 'logic' | 'practice' | 'improvement';
    description: string;
    line?: number;
    suggestion?: string;
  }[];
}

export interface Review {
  id: number;
  code: string;
  language: string;
  result: ReviewResult;
  created_at: string;
}
