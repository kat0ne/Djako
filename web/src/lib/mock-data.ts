export const currentUser = {
  id: 'user-1',
  name: 'Aminata Diallo',
  phone: '+22507000001',
};

export type MockMember = {
  id: string; name: string; phone: string;
  status: 'paid' | 'pending' | 'late'; amount_paid: number;
};

export type MockGroup = {
  id: string; name: string; amount: number; frequency: 'monthly' | 'weekly';
  total_members: number; current_cycle: number; total_cycles: number;
  total_saved: number; next_payment_date: string; members: MockMember[];
};

export const mockGroups: MockGroup[] = [
  {
    id: 'g1', name: 'Épargne Famille', amount: 25000, frequency: 'monthly',
    total_members: 8, current_cycle: 3, total_cycles: 8, total_saved: 600000,
    next_payment_date: '2026-05-15',
    members: [
      { id: 'm1', name: 'Aminata Diallo',  phone: '+22507000001', status: 'paid',    amount_paid: 25000 },
      { id: 'm2', name: 'Kofi Mensah',     phone: '+22507000002', status: 'paid',    amount_paid: 25000 },
      { id: 'm3', name: 'Awa Koné',        phone: '+22507000003', status: 'pending', amount_paid: 0 },
      { id: 'm4', name: 'Ibrahim Traoré',  phone: '+22507000004', status: 'late',    amount_paid: 0 },
      { id: 'm5', name: 'Fatou Bamba',     phone: '+22507000005', status: 'paid',    amount_paid: 25000 },
      { id: 'm6', name: 'Moussa Coulibaly',phone: '+22507000006', status: 'pending', amount_paid: 0 },
      { id: 'm7', name: 'Grace Asante',    phone: '+22507000007', status: 'paid',    amount_paid: 25000 },
      { id: 'm8', name: 'Adja Touré',      phone: '+22507000008', status: 'pending', amount_paid: 0 },
    ],
  },
  {
    id: 'g2', name: 'Collègues Bureau', amount: 10000, frequency: 'monthly',
    total_members: 5, current_cycle: 2, total_cycles: 5, total_saved: 100000,
    next_payment_date: '2026-05-20',
    members: [
      { id: 'm9',  name: 'Aminata Diallo', phone: '+22507000001', status: 'paid',    amount_paid: 10000 },
      { id: 'm10', name: 'Marie Dupont',   phone: '+22507000009', status: 'pending', amount_paid: 0 },
      { id: 'm11', name: 'David Asante',   phone: '+22507000010', status: 'paid',    amount_paid: 10000 },
      { id: 'm12', name: 'Yao Koffi',      phone: '+22507000011', status: 'late',    amount_paid: 0 },
      { id: 'm13', name: 'Aïcha Diarra',   phone: '+22507000012', status: 'pending', amount_paid: 0 },
    ],
  },
];

export const totalSaved = mockGroups.reduce((s, g) => s + g.total_saved, 0);

export const transactions = [
  { id: 't1',  groupName: 'Épargne Famille',  type: 'contribution', amount: 25000,  date: '2026-04-10' },
  { id: 't2',  groupName: 'Collègues Bureau', type: 'contribution', amount: 10000,  date: '2026-04-11' },
  { id: 't3',  groupName: 'Épargne Famille',  type: 'payout',       amount: 150000, date: '2026-03-20' },
  { id: 't4',  groupName: 'Collègues Bureau', type: 'contribution', amount: 10000,  date: '2026-04-04' },
  { id: 't5',  groupName: 'Épargne Famille',  type: 'contribution', amount: 25000,  date: '2026-03-10' },
  { id: 't6',  groupName: 'Collègues Bureau', type: 'payout',       amount: 40000,  date: '2026-03-28' },
  { id: 't7',  groupName: 'Épargne Famille',  type: 'contribution', amount: 25000,  date: '2026-02-10' },
  { id: 't8',  groupName: 'Collègues Bureau', type: 'contribution', amount: 10000,  date: '2026-02-05' },
  { id: 't9',  groupName: 'Épargne Famille',  type: 'payout',       amount: 200000, date: '2026-01-20' },
  { id: 't10', groupName: 'Collègues Bureau', type: 'contribution', amount: 10000,  date: '2026-01-08' },
];
