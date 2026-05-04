export interface User {
  id: string;
  phone: string;
  name?: string;
  avatar_color?: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  admin_id: string;
  admin_name?: string;
  contribution_amount: number;
  cycle_day: number;
  max_members: number;
  invite_code: string;
  status: string;
  current_cycle: number;
  created_at: string;
  member_count?: number;
  payments_this_cycle?: number;
  my_position?: number;
  is_admin?: boolean;
  beneficiary_this_cycle?: Member;
}

export interface Member {
  id: string;
  name?: string;
  phone: string;
  avatar_color?: string;
  order_position: number;
  paid_this_cycle?: boolean;
  paid_amount?: number;
}

export interface Payment {
  id: string;
  group_id: string;
  payer_id: string;
  payer_name?: string;
  payer_phone?: string;
  recorded_by: string;
  amount: number;
  cycle_number: number;
  notes?: string;
  payment_date: string;
  created_at: string;
  group_name?: string;
}

export interface CycleSummary {
  cycle: number;
  total_members: number;
  paid_count: number;
  unpaid_count: number;
  total_collected: number;
  expected_total: number;
  beneficiary?: Member;
  members: Member[];
}

export interface CreateGroupData {
  name: string;
  contribution_amount: number;
  max_members: number;
  cycle_day: number;
  description?: string;
}

export interface CreatePaymentData {
  payer_id: string;
  amount: number;
  cycle_number: number;
  notes?: string;
  payment_date?: string;
}
