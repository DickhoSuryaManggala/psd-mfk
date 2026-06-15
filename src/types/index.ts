// ===== DATABASE TYPES / SCHEMA =====

export type UserRole = 'penjoki' | 'pencari_jasa' | 'admin';
export type JobStatus = 'open' | 'applied' | 'active' | 'completed' | 'cancelled';
export type ProposalStatus = 'pending' | 'accepted' | 'rejected';
export type PaymentStatus = 'paid' | 'pending' | 'withdrawn';
export type PaymentMethod = 'bank_transfer' | 'ewallet' | 'qris' | 'manual';
export type EscrowStatus = 'frozen' | 'released' | 'refunded' | 'disputed';
export type TransactionType = 'topup' | 'payment' | 'escrow_hold' | 'escrow_release' | 'escrow_refund' | 'withdrawal';

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  avatar: string;
  phone?: string;
  address?: string;
  skills?: string[];
  bio?: string;
  rating?: number;
  totalJobs?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  deadline: string;
  status: JobStatus;
  clientId: string;
  freelancerId?: string;
  attachments?: string[];
  requirements?: string[];
  progress?: number;
  revisionStatus?: string;
  revisionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Proposal {
  id: string;
  jobId: string;
  freelancerId: string;
  proposalText: string;
  price: number;
  estimatedDays: number;
  status: ProposalStatus;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  jobId: string;
  content: string;
  timestamp: string;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  participants: string[];
  jobId: string;
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
}

export interface Earning {
  id: string;
  userId: string;
  jobId: string;
  amount: number;
  status: PaymentStatus;
  transactionId: string;
  createdAt: string;
}

export interface Wallet {
  userId: string;
  balance: number;
  totalEarned: number;
  totalWithdrawn: number;
}

export interface Portfolio {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  tags: string[];
  createdAt: string;
}

export interface Review {
  id: string;
  jobId: string;
  reviewerId: string;
  reviewedUserId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'new_job' | 'new_proposal' | 'proposal_accepted' | 'proposal_rejected' | 'payment_received' | 'new_message' | 'job_completed';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  jobId?: string;
  type: TransactionType;
  amount: number;
  paymentMethod?: PaymentMethod;
  description?: string;
  status: string;
  referenceId?: string;
  createdAt: string;
}

export interface Escrow {
  id: string;
  jobId: string;
  clientId: string;
  freelancerId: string;
  totalAmount: number;
  paidAmount: number;
  paymentType: 'dp' | 'full';
  status: EscrowStatus;
  paymentMethod?: PaymentMethod;
  frozenAt: string;
  releasedAt?: string;
  refundedAt?: string;
  notes?: string;
  createdAt: string;
}
