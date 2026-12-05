const APP_NOW = 'Nov 28, 2026, 2:31 PM';

const accounts = [
  { id: 'chq', name: 'Everyday Chequing', last4: '4417', balance: 2340.55 },
  { id: 'sav', name: 'Savings', last4: '9082', balance: 5120.00 }
];

const transfers = [
  { id: 't1', to: 'Alex Morgan', amount: 150, status: 'pending', from: 'chq',
    sentAt: 'Nov 28, 2026, 2:14 PM', ref: 'CAx7Kq2' },
  { id: 't2', to: 'Jamie Chen', amount: 100, status: 'deposited', from: 'chq',
    sentAt: 'Nov 28, 2026, 1:40 PM', ref: 'CAb4Wd9' },
  { id: 't3', to: 'Northside Supplies', amount: 250, status: 'pending', from: 'chq',
    sentAt: 'Nov 28, 2026, 10:02 AM', ref: 'CAm3Pz8' },
  { id: 't4', to: 'Northside Supplies', amount: 250, status: 'pending', from: 'chq',
    sentAt: 'Nov 28, 2026, 10:05 AM', ref: 'CAn9Rt4' },
  { id: 't5', to: 'Priya Shah', amount: 45, status: 'deposited', from: 'chq',
    sentAt: 'Nov 20, 2026, 6:30 PM', ref: 'CAq2Lv5' },
  { id: 't6', to: 'Taylor Brooks', amount: 60, status: 'pending', from: 'chq',
    sentAt: 'Nov 28, 2026, 11:20 AM', ref: 'CAv8Hs3', raceFail: true }
];