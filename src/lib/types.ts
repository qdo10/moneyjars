export interface User {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  is_pro: boolean;
  stripe_customer_id: string | null;
  created_at: string;
}

export interface Jar {
  id: string;
  owner_id: string;
  name: string;
  emoji: string;
  color: string;
  balance: number;
  target_amount: number | null;
  is_shared: boolean;
  position: number;
  created_at: string;
}

export interface JarMember {
  id: string;
  jar_id: string;
  user_id: string;
  role: 'owner' | 'editor' | 'viewer';
  invited_at: string;
  accepted_at: string | null;
  user?: User;
}

export interface Transaction {
  id: string;
  jar_id: string;
  user_id: string;
  type: 'fill' | 'spend' | 'transfer_in' | 'transfer_out';
  amount: number;
  note: string | null;
  date: string;
  created_at: string;
  user?: User;
}

export interface Invite {
  id: string;
  jar_id: string;
  email: string;
  token: string;
  role: 'editor' | 'viewer';
  created_at: string;
  expires_at: string;
  accepted_at: string | null;
}

export type JarColor = 
  | 'coral'
  | 'teal'
  | 'yellow'
  | 'purple'
  | 'blue'
  | 'green'
  | 'pink'
  | 'orange';

export const JAR_COLORS: Record<JarColor, string> = {
  coral: '#FF6B6B',
  teal: '#4ECDC4',
  yellow: '#FFE66D',
  purple: '#A78BFA',
  blue: '#60A5FA',
  green: '#34D399',
  pink: '#F472B6',
  orange: '#FB923C',
};

export const JAR_EMOJIS = [
  '🏠', '🍕', '✈️', '🎮', '👗', '🚗', '💊', '🎁',
  '💰', '📚', '🎬', '🍿', '☕', '🛒', '💡', '🎉',
  '🐕', '🌴', '💍', '👶', '🎓', '🏋️', '🎸', '📱',
];
