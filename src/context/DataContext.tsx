import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { Job, Proposal, Message, Earning, Portfolio, Review, Notification, Conversation, Wallet, User, Escrow, Transaction } from '../types';
import { getAvatarUrl } from '../lib/utils';

interface DataContextType {
  jobs: Job[];
  proposals: Proposal[];
  messages: Message[];
  earnings: Earning[];
  portfolios: Portfolio[];
  reviews: Review[];
  notifications: Notification[];
  conversations: Conversation[];
  wallets: Wallet[];
  escrows: Escrow[];
  transactions: Transaction[];
  isLoading: boolean;
  addJob: (job: Partial<Job>) => Promise<Job | null>;
  addProposal: (proposal: Partial<Proposal>) => Promise<Proposal | null>;
  addMessage: (message: Partial<Message>) => Promise<Message | null>;
  updateJobStatus: (jobId: string, status: Job['status']) => Promise<void>;
  updateProposalStatus: (proposalId: string, status: Proposal['status']) => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;
  refreshData: () => Promise<void>;
  profiles: Record<string, User>;
  getProfile: (userId: string) => User | null;
  ensureConversation: (otherUserId: string, jobId: string) => Promise<Conversation | null>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [escrows, setEscrows] = useState<Escrow[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [profiles, setProfiles] = useState<Record<string, User>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Map Supabase row to Job type
  const mapJob = (row: Record<string, unknown>): Job => ({
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    category: row.category as string,
    price: row.price as number,
    deadline: row.deadline as string,
    status: row.status as Job['status'],
    clientId: row.client_id as string,
    freelancerId: row.freelancer_id as string | undefined,
    attachments: row.attachments as string[] | undefined,
    requirements: row.requirements as string[] | undefined,
    progress: (row.progress as number) || 0,
    revisionStatus: (row.revision_status as string) || 'none',
    revisionNotes: (row.revision_notes as string) || '',
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  });

  const mapProposal = (row: Record<string, unknown>): Proposal => ({
    id: row.id as string,
    jobId: row.job_id as string,
    freelancerId: row.freelancer_id as string,
    proposalText: row.proposal_text as string,
    price: row.price as number,
    estimatedDays: row.estimated_days as number,
    status: row.status as Proposal['status'],
    createdAt: row.created_at as string,
  });

  const mapMessage = (row: Record<string, unknown>): Message => ({
    id: row.id as string,
    senderId: row.sender_id as string,
    receiverId: row.receiver_id as string,
    jobId: row.job_id as string,
    content: row.content as string,
    timestamp: row.created_at as string,
    isRead: row.is_read as boolean,
  });

  const mapEarning = (row: Record<string, unknown>): Earning => ({
    id: row.id as string,
    userId: row.user_id as string,
    jobId: row.job_id as string,
    amount: row.amount as number,
    status: row.status as Earning['status'],
    transactionId: row.transaction_id as string,
    createdAt: row.created_at as string,
  });

  const mapPortfolio = (row: Record<string, unknown>): Portfolio => ({
    id: row.id as string,
    userId: row.user_id as string,
    title: row.title as string,
    description: (row.description as string) || '',
    category: (row.category as string) || '',
    imageUrl: (row.image_url as string) || '',
    tags: (row.tags as string[]) || [],
    createdAt: row.created_at as string,
  });

  const mapReview = (row: Record<string, unknown>): Review => ({
    id: row.id as string,
    jobId: row.job_id as string,
    reviewerId: row.reviewer_id as string,
    reviewedUserId: row.reviewed_user_id as string,
    rating: row.rating as number,
    comment: (row.comment as string) || '',
    createdAt: row.created_at as string,
  });

  const mapNotification = (row: Record<string, unknown>): Notification => ({
    id: row.id as string,
    userId: row.user_id as string,
    type: row.type as Notification['type'],
    title: row.title as string,
    message: row.message as string,
    isRead: row.is_read as boolean,
    createdAt: row.created_at as string,
  });

  const mapWallet = (row: Record<string, unknown>): Wallet => ({
    userId: row.user_id as string,
    balance: row.balance as number,
    totalEarned: row.total_earned as number,
    totalWithdrawn: row.total_withdrawn as number,
  });

  // Load initial data from cache to avoid blank loading screen
  useEffect(() => {
    if (isAuthenticated && user) {
      const cached = sessionStorage.getItem(`mfk_cache_${user.id}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed.profiles) setProfiles(parsed.profiles);
          if (parsed.jobs) setJobs(parsed.jobs);
          if (parsed.proposals) setProposals(parsed.proposals);
          if (parsed.messages) setMessages(parsed.messages);
          if (parsed.earnings) setEarnings(parsed.earnings);
          if (parsed.portfolios) setPortfolios(parsed.portfolios);
          if (parsed.reviews) setReviews(parsed.reviews);
          if (parsed.notifications) setNotifications(parsed.notifications);
          if (parsed.conversations) setConversations(parsed.conversations);
          if (parsed.wallets) setWallets(parsed.wallets);
          if (parsed.escrows) setEscrows(parsed.escrows);
          if (parsed.transactions) setTransactions(parsed.transactions);
          setIsLoading(false); // Skip loading screen if cache exists!
        } catch (e) {}
      }
    }
  }, [isAuthenticated, user]);

  // Fetch all data from Supabase (Parallel & Stale-While-Revalidate)
  const refreshData = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setIsLoading(false);
      return;
    }

    // Only show loading spinner if we don't have cached data
    if (!sessionStorage.getItem(`mfk_cache_${user.id}`)) {
      setIsLoading(true);
    }

    try {
      // Parallel Data Fetching for massive speedup
      const [
        { data: profilesData },
        { data: jobsData },
        { data: proposalsData },
        { data: messagesData },
        { data: earningsData },
        { data: portfoliosData },
        { data: reviewsData },
        { data: notifsData },
        { data: convsData },
        { data: walletData },
        { data: escrowsData },
        { data: txData },
      ] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('jobs').select('*').order('created_at', { ascending: false }),
        supabase.from('proposals').select('*').order('created_at', { ascending: false }),
        supabase.from('messages').select('*').or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`).order('created_at', { ascending: true }),
        supabase.from('earnings').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('portfolios').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('reviews').select('*').or(`reviewer_id.eq.${user.id},reviewed_user_id.eq.${user.id}`).order('created_at', { ascending: false }),
        supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('conversations').select('*').contains('participants', [user.id]).order('last_timestamp', { ascending: false }),
        supabase.from('wallets').select('*').eq('user_id', user.id).single(),
        supabase.from('escrows').select('*').or(`client_id.eq.${user.id},freelancer_id.eq.${user.id}`).order('created_at', { ascending: false }),
        supabase.from('transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      ]);

      const newState: any = {};

      if (profilesData) {
        const profileMap: Record<string, User> = {};
        profilesData.forEach((p: Record<string, unknown>) => {
          profileMap[p.id as string] = {
            id: p.id as string,
            username: p.username as string,
            email: p.email as string,
            password: '',
            fullName: p.full_name as string,
            role: p.role as User['role'],
            avatar: (p.avatar as string) || getAvatarUrl((p.full_name as string) || 'User'),
            phone: p.phone as string | undefined,
            address: p.address as string | undefined,
            skills: p.skills as string[] | undefined,
            bio: p.bio as string | undefined,
            rating: p.rating as number | undefined,
            totalJobs: p.total_jobs as number | undefined,
            createdAt: p.created_at as string,
            updatedAt: p.updated_at as string,
          };
        });
        setProfiles(profileMap);
        newState.profiles = profileMap;
      }

      if (jobsData) { const parsed = jobsData.map(mapJob); setJobs(parsed); newState.jobs = parsed; }
      if (proposalsData) { const parsed = proposalsData.map(mapProposal); setProposals(parsed); newState.proposals = parsed; }
      if (messagesData) { const parsed = messagesData.map(mapMessage); setMessages(parsed); newState.messages = parsed; }
      if (earningsData) { const parsed = earningsData.map(mapEarning); setEarnings(parsed); newState.earnings = parsed; }
      if (portfoliosData) { const parsed = portfoliosData.map(mapPortfolio); setPortfolios(parsed); newState.portfolios = parsed; }
      if (reviewsData) { const parsed = reviewsData.map(mapReview); setReviews(parsed); newState.reviews = parsed; }
      if (notifsData) { const parsed = notifsData.map(mapNotification); setNotifications(parsed); newState.notifications = parsed; }
      if (convsData) {
        const parsed = convsData.map((row: Record<string, unknown>): Conversation => ({
          id: row.id as string,
          participants: row.participants as string[],
          jobId: row.job_id as string,
          lastMessage: (row.last_message as string) || '',
          lastTimestamp: row.last_timestamp as string,
          unreadCount: row.unread_count as number,
        }));
        setConversations(parsed);
        newState.conversations = parsed;
      }
      // Single queries might return null if not found
      if (walletData) { const parsed = [mapWallet(walletData as unknown as Record<string, unknown>)]; setWallets(parsed); newState.wallets = parsed; }
      if (escrowsData) {
        const parsed = escrowsData.map((row: Record<string, unknown>): Escrow => ({
          id: row.id as string,
          jobId: row.job_id as string,
          clientId: row.client_id as string,
          freelancerId: row.freelancer_id as string,
          totalAmount: row.total_amount as number,
          paidAmount: row.paid_amount as number,
          paymentType: (row.payment_type as string) as Escrow['paymentType'],
          status: row.status as Escrow['status'],
          paymentMethod: row.payment_method as Escrow['paymentMethod'],
          frozenAt: row.frozen_at as string,
          releasedAt: row.released_at as string | undefined,
          refundedAt: row.refunded_at as string | undefined,
          notes: row.notes as string | undefined,
          createdAt: row.created_at as string,
        }));
        setEscrows(parsed);
        newState.escrows = parsed;
      }
      if (txData) {
        const parsed = txData.map((row: Record<string, unknown>): Transaction => ({
          id: row.id as string,
          userId: row.user_id as string,
          jobId: row.job_id as string | undefined,
          type: row.type as Transaction['type'],
          amount: row.amount as number,
          paymentMethod: row.payment_method as Transaction['paymentMethod'],
          description: row.description as string | undefined,
          status: row.status as string,
          referenceId: row.reference_id as string | undefined,
          createdAt: row.created_at as string,
        }));
        setTransactions(parsed);
        newState.transactions = parsed;
      }

      // Save to session cache for instant subsequent loads
      sessionStorage.setItem(`mfk_cache_${user.id}`, JSON.stringify(newState));

    } catch (err) {
      console.error('Error fetching data:', err);
    }

    setIsLoading(false);
  }, [isAuthenticated, user]);

  // Load data on mount and when user changes
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // CRUD Operations
  const addJob = async (job: Partial<Job>): Promise<Job | null> => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .insert({
          title: job.title,
          description: job.description,
          category: job.category,
          price: job.price,
          deadline: job.deadline,
          status: 'open',
          client_id: user?.id,
          requirements: job.requirements || [],
          attachments: job.attachments || [],
        })
        .select()
        .single();

      if (error) { console.error('Add job error:', error); return null; }
      const newJob = mapJob(data as unknown as Record<string, unknown>);
      setJobs(prev => [newJob, ...prev]);
      return newJob;
    } catch (err) {
      console.error('Add job error:', err);
      return null;
    }
  };

  const addProposal = async (proposal: Partial<Proposal>): Promise<Proposal | null> => {
    try {
      const { data, error } = await supabase
        .from('proposals')
        .insert({
          job_id: proposal.jobId,
          freelancer_id: user?.id,
          proposal_text: proposal.proposalText,
          price: proposal.price,
          estimated_days: proposal.estimatedDays,
          status: 'pending',
        })
        .select()
        .single();

      if (error) { console.error('Add proposal error:', error); return null; }
      const newProposal = mapProposal(data as unknown as Record<string, unknown>);
      setProposals(prev => [newProposal, ...prev]);
      return newProposal;
    } catch (err) {
      console.error('Add proposal error:', err);
      return null;
    }
  };

  const addMessage = async (message: Partial<Message>): Promise<Message | null> => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: user?.id,
          receiver_id: message.receiverId,
          job_id: message.jobId,
          content: message.content,
          is_read: false,
        })
        .select()
        .single();

      if (error) { console.error('Add message error:', error); return null; }
      const newMessage = mapMessage(data as unknown as Record<string, unknown>);
      setMessages(prev => [...prev, newMessage]);

      // Update conversation last_message preview
      if (message.jobId && message.receiverId) {
        const now = new Date().toISOString();
        const preview = (message.content || '').slice(0, 80);
        const relatedConv = conversations.find(
          c => c.jobId === message.jobId &&
               c.participants.includes(user?.id || '') &&
               c.participants.includes(message.receiverId || '')
        );
        if (relatedConv) {
          await supabase
            .from('conversations')
            .update({ last_message: preview, last_timestamp: now })
            .eq('id', relatedConv.id);
          setConversations(prev =>
            prev.map(c => c.id === relatedConv.id
              ? { ...c, lastMessage: preview, lastTimestamp: now }
              : c
            )
          );
        }
      }

      return newMessage;
    } catch (err) {
      console.error('Add message error:', err);
      return null;
    }
  };

  const updateJobStatus = async (jobId: string, status: Job['status']) => {
    try {
      await supabase.from('jobs').update({ status }).eq('id', jobId);
      setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status } : j));
    } catch (err) {
      console.error('Update job status error:', err);
    }
  };

  const updateProposalStatus = async (proposalId: string, status: Proposal['status']) => {
    try {
      await supabase.from('proposals').update({ status }).eq('id', proposalId);
      setProposals(prev => prev.map(p => p.id === proposalId ? { ...p, status } : p));
    } catch (err) {
      console.error('Update proposal status error:', err);
    }
  };

  const markNotificationRead = async (notifId: string) => {
    try {
      await supabase.from('notifications').update({ is_read: true }).eq('id', notifId);
      setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Mark notification read error:', err);
    }
  };

  const getProfile = (userId: string): User | null => {
    return profiles[userId] || null;
  };

  const ensureConversation = async (otherUserId: string, jobId: string): Promise<Conversation | null> => {
    if (!user) return null;
    // Check if conversation already exists in local state
    const existing = conversations.find(
      c => c.jobId === jobId && c.participants.includes(user.id) && c.participants.includes(otherUserId)
    );
    if (existing) return existing;

    try {
      // Check in DB
      const { data: existingData } = await supabase
        .from('conversations')
        .select('*')
        .eq('job_id', jobId)
        .contains('participants', [user.id, otherUserId])
        .maybeSingle();

      if (existingData) {
        const conv: Conversation = {
          id: existingData.id,
          participants: existingData.participants,
          jobId: existingData.job_id,
          lastMessage: existingData.last_message || '',
          lastTimestamp: existingData.last_timestamp,
          unreadCount: existingData.unread_count,
        };
        setConversations(prev => {
          if (prev.find(c => c.id === conv.id)) return prev;
          return [conv, ...prev];
        });
        return conv;
      }

      // Create new conversation
      const { data: newData, error } = await supabase
        .from('conversations')
        .insert({
          participants: [user.id, otherUserId],
          job_id: jobId,
          last_message: '',
          last_timestamp: new Date().toISOString(),
          unread_count: 0,
        })
        .select()
        .single();

      if (error) { console.error('Create conversation error:', error); return null; }

      const conv: Conversation = {
        id: newData.id,
        participants: newData.participants,
        jobId: newData.job_id,
        lastMessage: newData.last_message || '',
        lastTimestamp: newData.last_timestamp,
        unreadCount: newData.unread_count,
      };
      setConversations(prev => [conv, ...prev]);
      return conv;
    } catch (err) {
      console.error('ensureConversation error:', err);
      return null;
    }
  };

  if (isLoading && isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Memuat data...</p>
        </div>
      </div>
    );
  }

  return (
    <DataContext.Provider value={{
      jobs, proposals, messages, earnings, portfolios, reviews, notifications, conversations, wallets, escrows, transactions,
      isLoading, addJob, addProposal, addMessage, updateJobStatus, updateProposalStatus, markNotificationRead, refreshData, profiles, getProfile, ensureConversation
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
}
