import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Wallet, 
  Users, 
  CheckCircle, 
  Clock, 
  ChevronRight, 
  ArrowLeft,
  Trophy,
  LogOut,
  ShieldCheck,
  History,
  LayoutDashboard,
  UserPlus,
  X,
  UserCheck,
  Search,
  UserMinus,
  UsersRound,
  MoreVertical,
  Layers,
  Trash2,
  DollarSign,
  AlertCircle,
  Settings2,
  ShieldAlert,
  CreditCard,
  Zap,
  Flag,
  ThumbsUp,
  Medal,
  UserX,
  AlertTriangle,
  Phone,
  Mail,
  Share2,
  AtSign
} from 'lucide-react';

/**
 * AESTHETIC BACKGROUND COMPONENTS
 */
const AmbientBackground = () => (
  <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-slate-50">
    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-200/40 rounded-full blur-[120px] animate-pulse" />
    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-200/40 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
    <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] bg-emerald-100/30 rounded-full blur-[100px]" />
    <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none" 
         style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
  </div>
);

const PayUpLogo = ({ inverted = false, size = "md" }) => {
  const sizes = {
    sm: "text-2xl",
    md: "text-4xl",
    lg: "text-6xl",
    xl: "text-8xl",
    sidebar: "text-3xl md:text-[2.5rem]"
  };
  return (
    <div className={`font-black tracking-tighter ${sizes[size]}`}>
      <span className="text-amber-500 drop-shadow-sm">Pay</span>
      <span className={inverted ? "text-white" : "text-slate-900"}>Up</span>
    </div>
  );
};

/**
 * MOCK DATA
 */
const INITIAL_USERS = [
  { id: 'u1', name: 'You (Creator)', email: 'me@example.com', balance: 500 },
  { id: 'u2', name: 'PJ', email: 'pj@example.com', balance: 420 },
  { id: 'u3', name: 'Brian', email: 'brian@example.com', balance: 680 },
  { id: 'u4', name: 'Mark', email: 'mark@example.com', balance: 250 }, 
  { id: 'u5', name: 'Noly', email: 'noly@example.com', balance: 500 },
  { id: 'u6', name: 'Paul', email: 'paul@example.com', balance: 500 },
  { id: 'u7', name: 'Roy', email: 'roy@example.com', balance: 310 },
  { id: 'u8', name: 'Kevin', email: 'kevin@example.com', balance: 500 },
  { id: 'u9', name: 'Jody', email: 'jody@example.com', balance: 500 },
  { id: 'u10', name: 'Sun', email: 'sun@example.com', balance: 900 },
];

const INITIAL_GROUPS = [
  { id: 'g1', name: 'Golf Buddies', members: ['u2', 'u3', 'u5'] },
  { id: 'g2', name: 'Bowling Crew', members: ['u7', 'u8', 'u9', 'u10'] }
];

const INITIAL_WAGERS = [
  {
    id: 'w1',
    title: 'Masters Sunday Score',
    description: 'Closest to pin on hole 12.',
    stake: 50,
    status: 'ACTIVE', 
    creatorId: 'u1',
    createdAt: new Date().toISOString(),
    participants: [
      { userId: 'u1', status: 'FUNDED', verified: false },
      { userId: 'u2', status: 'FUNDED', verified: false },
      { userId: 'u3', status: 'FUNDED', verified: false }
    ],
    payoutStructure: [{ rank: 1, amount: 150 }], 
    announcedWinners: [], 
  }
];

const formatCurrency = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

/**
 * APP ROOT
 */
export default function App() {
  const [view, setView] = useState('SPLASH'); 
  const [users, setUsers] = useState(INITIAL_USERS);
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [wagers, setWagers] = useState(INITIAL_WAGERS);
  const [currentUser, setCurrentUser] = useState(INITIAL_USERS[0]);
  const [selectedWagerId, setSelectedWagerId] = useState(null);
  const [notification, setNotification] = useState(null);
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);

  useEffect(() => {
    if (view === 'SPLASH') {
      const timer = setTimeout(() => setView('DASHBOARD'), 1500);
      return () => clearTimeout(timer);
    }
  }, [view]);

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreateWager = (data) => {
    const newWager = {
      id: `w${Date.now()}`,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      creatorId: currentUser.id,
      announcedWinners: [],
      ...data
    };
    setWagers([newWager, ...wagers]);
    setView('DASHBOARD');
    showNotification('Contest created! Invites dispatched.');
  };

  const handleFundWager = (wagerId) => {
    setWagers(prevWagers => {
      const nextWagers = prevWagers.map(w => {
        if (w.id === wagerId) {
          if (currentUser.balance < w.stake) {
            showNotification("Insufficient balance to fund this stake.");
            return w;
          }
          const updatedParticipants = w.participants.map(p => 
            p.userId === currentUser.id ? { ...p, status: 'FUNDED' } : p
          );
          const allFunded = updatedParticipants.every(p => p.status === 'FUNDED');
          if (allFunded) showNotification("All participants funded! Contest is now ACTIVE.");
          else showNotification("Stake funded successfully!");
          return { ...w, status: allFunded ? 'ACTIVE' : w.status, participants: updatedParticipants };
        }
        return w;
      });

      const oldWager = prevWagers.find(w => w.id === wagerId);
      const newWager = nextWagers.find(w => w.id === wagerId);
      const oldP = oldWager.participants.find(p => p.userId === currentUser.id);
      const newP = newWager.participants.find(p => p.userId === currentUser.id);

      if (oldP.status === 'PENDING' && newP.status === 'FUNDED') {
        setUsers(prevUsers => prevUsers.map(u => u.id === currentUser.id ? { ...u, balance: u.balance - oldWager.stake } : u));
        setCurrentUser(prev => ({ ...prev, balance: prev.balance - oldWager.stake }));
      }
      return nextWagers;
    });
  };

  const handleAnnounceWinners = (wagerId, winners) => {
    setWagers(prev => prev.map(w => {
      if (w.id === wagerId) {
        return {
          ...w,
          status: 'VERIFYING',
          announcedWinners: winners, 
        };
      }
      return w;
    }));
    showNotification("Winners reported! Awaiting participant verification.");
  };

  const handleVerifyResults = (wagerId) => {
    setWagers(prev => prev.map(w => {
      if (w.id === wagerId) {
        const updatedParticipants = w.participants.map(p => 
          p.userId === currentUser.id ? { ...p, verified: true } : p
        );
        const allVerified = updatedParticipants.every(p => p.verified);
        
        if (allVerified) {
          const winners = w.announcedWinners;
          winners.forEach(winner => {
            const payout = w.payoutStructure.find(ps => ps.rank === winner.rank)?.amount || 0;
            setUsers(uPrev => uPrev.map(u => u.id === winner.userId ? { ...u, balance: u.balance + payout } : u));
            if (winner.userId === currentUser.id) {
              setCurrentUser(prevC => ({...prevC, balance: prevC.balance + payout}));
            }
          });
          showNotification("Results verified! Payouts distributed.");
          return { ...w, status: 'COMPLETED', participants: updatedParticipants };
        }
        
        showNotification("Verification recorded.");
        return { ...w, participants: updatedParticipants };
      }
      return w;
    }));
  };

  const switchUser = (user) => {
    setCurrentUser(user);
    setShowUserSwitcher(false);
    setView('DASHBOARD');
    showNotification(`Switched to ${user.name}`);
  };

  const handleRemoveFriend = (userId) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
    setGroups(prev => prev.map(g => ({
      ...g,
      members: g.members.filter(id => id !== userId)
    })));
    showNotification("Friend removed from platform.");
  };

  const handleRemoveFromGroup = (groupId, userId) => {
    setGroups(prev => prev.map(g => {
      if (g.id === groupId) {
        return { ...g, members: g.members.filter(id => id !== userId) };
      }
      return g;
    }));
    showNotification("Removed from group.");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex overflow-hidden">
      <AmbientBackground />
      
      <aside className="w-20 md:w-64 bg-emerald-600/95 backdrop-blur-xl flex flex-col py-8 shrink-0 shadow-2xl z-30 border-r border-emerald-500/20">
        <div className="px-4 md:px-6 mb-12">
          <PayUpLogo inverted size="sidebar" />
        </div>
        
        <nav className="flex-1 space-y-2 px-3 md:px-4">
          <SidebarItem icon={<Plus />} label="Create Contest" active={view === 'CREATE'} onClick={() => setView('CREATE')} />
          <SidebarItem icon={<LayoutDashboard />} label="Dashboard" active={view === 'DASHBOARD' || view === 'DETAIL'} onClick={() => setView('DASHBOARD')} />
          <SidebarItem icon={<History />} label="Archive" active={view === 'HISTORY'} onClick={() => setView('HISTORY')} />
          <SidebarItem icon={<Users />} label="Friends" active={view === 'FRIENDS'} onClick={() => setView('FRIENDS')} />
        </nav>

        <div className="px-4 mt-auto pt-4 border-t border-emerald-500/20">
          <button 
            onClick={() => setShowUserSwitcher(true)}
            className="w-full flex items-center space-x-3 p-3 rounded-xl bg-emerald-700/50 hover:bg-emerald-700 transition-all text-emerald-100"
          >
            <Settings2 className="w-4 h-4 shrink-0" />
            <span className="hidden md:block font-black text-[9px] uppercase tracking-widest">Admin Switcher</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <header className="bg-white/40 backdrop-blur-md border-b border-white p-4 shrink-0 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <h2 className="font-black text-xl text-slate-700 px-4 uppercase tracking-tight">
              {view === 'FRIENDS' ? 'Friends' : view === 'CREATE' ? 'Create Contest' : view}
            </h2>
          </div>
          <div className="flex items-center space-x-4 pr-4">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] text-slate-400 uppercase font-black">Balance</div>
              <div className="font-black text-emerald-600">{formatCurrency(currentUser.balance)}</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-emerald-600 font-black shadow-sm border border-slate-100 ring-2 ring-emerald-500/20">
              {currentUser.name.charAt(0)}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-4xl mx-auto">
            {notification && (
              <div className="fixed bottom-8 right-8 z-[200] p-4 bg-slate-900 text-white rounded-2xl flex items-center shadow-2xl animate-in slide-in-from-bottom-4">
                <CheckCircle className="w-5 h-5 mr-3 text-emerald-400" />
                <span className="font-bold text-sm">{notification}</span>
              </div>
            )}

            {view === 'DASHBOARD' && (
              <Dashboard 
                wagers={wagers.filter(w => w.status !== 'COMPLETED')} 
                onSelect={(id) => { setSelectedWagerId(id); setView('DETAIL'); }} 
                currentUser={currentUser}
              />
            )}

            {view === 'HISTORY' && (
              <Dashboard 
                wagers={wagers.filter(w => w.status === 'COMPLETED')} 
                onSelect={(id) => { setSelectedWagerId(id); setView('DETAIL'); }} 
                currentUser={currentUser}
                title="Archived Contests"
              />
            )}
            
            {view === 'CREATE' && (
              <CreateWagerWizard 
                users={users} 
                groups={groups} 
                currentUser={currentUser}
                onCancel={() => setView('DASHBOARD')} 
                onSubmit={handleCreateWager}
              />
            )}

            {view === 'FRIENDS' && (
              <NetworkView 
                users={users} 
                groups={groups} 
                onCreateGroup={(name, members) => {
                  setGroups([...groups, { id: `g${Date.now()}`, name, members }]);
                  showNotification("Group created!");
                }}
                onDeleteGroup={(id) => {
                  setGroups(groups.filter(g => g.id !== id));
                  showNotification("Group deleted.");
                }}
                onRemoveFriend={handleRemoveFriend}
                onRemoveFromGroup={handleRemoveFromGroup}
                onAddFriend={(method, value) => {
                  showNotification(`Friend request sent via ${method}!`);
                }}
              />
            )}

            {view === 'DETAIL' && (
              <WagerDetail 
                wager={wagers.find(w => w.id === selectedWagerId)} 
                users={users}
                currentUser={currentUser}
                onBack={() => setView('DASHBOARD')}
                onFund={() => handleFundWager(selectedWagerId)}
                onAnnounce={(winners) => handleAnnounceWinners(selectedWagerId, winners)}
                onVerify={() => handleVerifyResults(selectedWagerId)}
              />
            )}
          </div>
        </main>
      </div>

      {showUserSwitcher && (
        <div className="fixed inset-0 z-[300] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95">
            <div className="p-8 bg-amber-50 border-b border-amber-100">
               <div className="flex items-center space-x-2 mb-2">
                 <ShieldAlert className="text-amber-600 w-5 h-5" />
                 <h3 className="font-black text-amber-900 uppercase tracking-tight">Development Tools</h3>
               </div>
               <p className="text-amber-800/60 text-xs font-bold">Select a user to simulate their account view and balance.</p>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-2 custom-scrollbar">
              {users.map(u => (
                <button 
                  key={u.id}
                  onClick={() => switchUser(u)}
                  className={`w-full p-4 rounded-2xl border transition-all flex items-center justify-between ${currentUser.id === u.id ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-700 hover:border-emerald-300'}`}
                >
                  <div className="flex items-center space-x-3 text-left">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs ${currentUser.id === u.id ? 'bg-white/20' : 'bg-white shadow-sm'}`}>
                      {u.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-black text-sm">{u.name}</div>
                      <div className={`text-[10px] font-bold ${currentUser.id === u.id ? 'text-emerald-100' : 'text-slate-400'}`}>{u.email}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-sm">{formatCurrency(u.balance)}</div>
                  </div>
                </button>
              ))}
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button onClick={() => setShowUserSwitcher(false)} className="px-6 py-3 font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-slate-600">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center space-x-3 p-4 rounded-2xl transition-all ${active ? 'bg-white/20 text-white shadow-inner' : 'text-emerald-100 hover:bg-white/10 hover:text-white'}`}>
      <span className="w-5 h-5 shrink-0">{icon}</span>
      <span className="hidden md:block font-black text-[10px] uppercase tracking-widest">{label}</span>
    </button>
  );
}

/**
 * DASHBOARD VIEW
 */
function Dashboard({ wagers, onSelect, currentUser, title = "Active Contests" }) {
  const myWagers = wagers.filter(w => w.participants.some(p => p.userId === currentUser.id) || w.creatorId === currentUser.id);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-8">
        <h3 className="font-black text-3xl tracking-tighter">{title}</h3>
      </div>
      
      {myWagers.length === 0 ? (
        <div className="bg-white/50 border-2 border-dashed border-slate-200 rounded-[2.5rem] p-20 text-center">
          <p className="text-slate-400 font-bold">No contests found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {myWagers.map(w => {
            const myParticipant = w.participants.find(p => p.userId === currentUser.id);
            const needsFunding = myParticipant?.status === 'PENDING';
            const needsVerification = w.status === 'VERIFYING' && myParticipant && !myParticipant.verified;
            const isLive = w.status === 'ACTIVE';
            const isVerifying = w.status === 'VERIFYING';
            
            return (
              <button key={w.id} onClick={() => onSelect(w.id)} className={`bg-white/80 backdrop-blur-sm p-6 rounded-[2rem] border transition-all text-left flex items-center group shadow-xl ${needsFunding || needsVerification ? 'border-amber-400/50 shadow-amber-100/50' : 'border-white shadow-slate-200/20'}`}>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    {w.status === 'COMPLETED' ? (
                       <span className="px-2 py-0.5 text-[8px] font-black uppercase rounded-full bg-slate-900 text-white">Completed</span>
                    ) : isLive ? (
                      <span className="flex items-center px-2 py-0.5 text-[8px] font-black uppercase rounded-full bg-emerald-600 text-white">
                        <Zap className="w-2 h-2 mr-1 fill-white" /> Live
                      </span>
                    ) : isVerifying ? (
                      <span className="flex items-center px-2 py-0.5 text-[8px] font-black uppercase rounded-full bg-blue-600 text-white">
                        <ShieldCheck className="w-2 h-2 mr-1" /> Verifying
                      </span>
                    ) : (
                      <span className={`px-2 py-0.5 text-[8px] font-black uppercase rounded-full ${needsFunding ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                        {needsFunding ? 'Payment Required' : 'Awaiting Funding'}
                      </span>
                    )}
                    <span className="text-[10px] font-bold text-slate-300">{new Date(w.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="font-black text-xl text-slate-800">{w.title}</h4>
                </div>
                <div className="text-right px-6 border-r border-slate-100 mr-6">
                  <div className="text-2xl font-black text-slate-800 tracking-tighter">{formatCurrency(w.stake)}</div>
                  <div className="text-[10px] font-black text-emerald-600 uppercase">Stake</div>
                </div>
                <div className="flex items-center">
                  {(needsFunding || needsVerification) && <AlertCircle className="w-5 h-5 text-amber-500 mr-4 animate-bounce" />}
                  <ChevronRight className="w-6 h-6 text-slate-200 group-hover:text-emerald-500 transition-colors" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * CREATE WAGER WIZARD
 */
function CreateWagerWizard({ users, groups, currentUser, onCancel, onSubmit }) {
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [stake, setStake] = useState(20);
  const [desc, setDesc] = useState('');
  const [selectedIds, setSelectedIds] = useState([currentUser.id]);
  const [showPicker, setShowPicker] = useState(false);
  const [payouts, setPayouts] = useState([{ rank: 1, amount: 0 }]);

  const totalPot = (parseFloat(stake) || 0) * selectedIds.length;
  const currentTotalPayout = payouts.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  const isValidPayout = Math.abs(currentTotalPayout - totalPot) < 0.01;

  useEffect(() => {
    if (payouts.length === 1) {
      setPayouts([{ rank: 1, amount: totalPot }]);
    }
  }, [totalPot]);

  const addWinnerRank = () => {
    if (payouts.length < selectedIds.length) {
      setPayouts([...payouts, { rank: payouts.length + 1, amount: 0 }]);
    }
  };

  const removeWinnerRank = (index) => {
    setPayouts(payouts.filter((_, i) => i !== index).map((p, i) => ({ ...p, rank: i + 1 })));
  };

  const updatePayoutAmount = (index, val) => {
    const next = [...payouts];
    next[index].amount = parseFloat(val) || 0;
    setPayouts(next);
  };

  const handleToggleGroup = (group) => {
    const isAllSelected = group.members.every(id => selectedIds.includes(id));
    if (isAllSelected) {
      setSelectedIds(prev => prev.filter(id => !group.members.includes(id) || id === currentUser.id));
    } else {
      setSelectedIds(prev => {
        const next = [...prev];
        group.members.forEach(id => {
          if (!next.includes(id)) next.push(id);
        });
        return next;
      });
    }
  };

  const handleToggleIndividual = (id) => {
    if (id === currentUser.id) return;
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div className="bg-white/90 backdrop-blur-xl rounded-[3rem] p-8 md:p-10 shadow-2xl border border-white max-w-lg mx-auto relative animate-in zoom-in-95 duration-300">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl md:text-3xl font-black tracking-tighter uppercase">New Contest</h2>
        <button onClick={onCancel} className="text-slate-300 hover:text-slate-500"><X /></button>
      </div>

      {step === 1 ? (
        <div className="space-y-6">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Contest Name</label>
            <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold" value={title} onChange={e => setTitle(e.target.value)} placeholder="Sunday Golf Outing" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stake per Person</label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="number" className="w-full p-4 pl-10 bg-slate-50 border border-slate-100 rounded-2xl font-black text-2xl tracking-tighter" value={stake} onChange={e => setStake(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Participants</label>
            <button onClick={() => setShowPicker(true)} className="w-full p-5 border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-between text-slate-400 hover:border-emerald-500 transition-all">
              <span className="font-bold">{selectedIds.length - 1} Selected</span>
              <Plus className="w-5 h-5 text-emerald-600" />
            </button>
          </div>
          <button disabled={!title || selectedIds.length < 2} onClick={() => setStep(2)} className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl disabled:opacity-20 transition-all active:scale-95">Set Rules & Payouts</button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Description (Optional)</label>
            <textarea className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl italic text-sm" rows="3" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Example: Lowest stroke play score wins." />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-end">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Payout Structure</label>
              <button onClick={addWinnerRank} className="text-[9px] font-black text-emerald-600 uppercase flex items-center hover:underline">
                <Plus className="w-3 h-3 mr-1" /> Add Winner
              </button>
            </div>
            
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              {payouts.map((p, idx) => (
                <div key={idx} className="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-[10px] font-black text-emerald-700">#{p.rank}</div>
                  <div className="flex-1 relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                    <input 
                      type="number" 
                      className="w-full bg-transparent p-1 pl-7 font-black text-lg focus:outline-none" 
                      value={p.amount} 
                      onChange={(e) => updatePayoutAmount(idx, e.target.value)}
                    />
                  </div>
                  {payouts.length > 1 && (
                    <button onClick={() => removeWinnerRank(idx)} className="text-slate-300 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                  )}
                </div>
              ))}
            </div>

            <div className={`p-4 rounded-2xl flex justify-between items-center transition-all ${isValidPayout ? 'bg-slate-900 text-white' : 'bg-amber-50 border border-amber-200 text-amber-800'}`}>
               <div>
                 <div className="text-[9px] font-black uppercase opacity-60">Pot Allocation</div>
                 <div className="font-black text-xl">{formatCurrency(currentTotalPayout)} / {formatCurrency(totalPot)}</div>
               </div>
               {!isValidPayout && <AlertCircle className="w-5 h-5 text-amber-500 animate-pulse" />}
               {isValidPayout && <CheckCircle className="w-5 h-5 text-emerald-400" />}
            </div>
          </div>

          <div className="flex gap-4">
            <button onClick={() => setStep(1)} className="flex-1 bg-slate-100 py-4 rounded-2xl font-black uppercase text-xs">Back</button>
            <button 
              disabled={!isValidPayout}
              onClick={() => onSubmit({ 
                title, stake, description: desc, 
                payoutStructure: payouts,
                participants: selectedIds.map(id => ({ userId: id, status: id === currentUser.id ? 'FUNDED' : 'PENDING', verified: false })) 
              })} 
              className="flex-[2] bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase text-xs shadow-xl active:scale-95 transition-all disabled:opacity-30"
            >
              Launch Contest
            </button>
          </div>
        </div>
      )}

      {showPicker && (
        <div className="fixed inset-0 z-[400] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-black text-lg uppercase tracking-tight">Invite Friends</h3>
              <button onClick={() => setShowPicker(false)}><X className="text-slate-300" /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Quick Add Groups</label>
                <div className="flex flex-wrap gap-2">
                  {groups.map(g => {
                    const isAllSelected = g.members.every(id => selectedIds.includes(id));
                    return (
                      <button key={g.id} onClick={() => handleToggleGroup(g)} className={`px-4 py-2 rounded-xl flex items-center space-x-2 border transition-all text-[10px] font-black uppercase ${isAllSelected ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' : 'bg-white border-slate-200 text-slate-500 hover:border-emerald-300'}`}>
                        <Layers className="w-3 h-3" />
                        <span>{g.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">All Friends</label>
                <div className="space-y-2">
                  {users.filter(u => u.id !== currentUser.id).map(user => (
                    <button key={user.id} onClick={() => handleToggleIndividual(user.id)} className={`w-full p-4 rounded-2xl flex items-center justify-between border transition-all ${selectedIds.includes(user.id) ? 'bg-emerald-50 border-emerald-600 text-emerald-800' : 'bg-white border-slate-100 text-slate-600 hover:border-emerald-200'}`}>
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${selectedIds.includes(user.id) ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'}`}>{user.name.charAt(0)}</div>
                        <span className="font-bold text-sm">{user.name}</span>
                      </div>
                      {selectedIds.includes(user.id) ? <UserCheck className="w-5 h-5 text-emerald-600" /> : <Plus className="w-5 h-5 text-slate-200" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <button disabled={selectedIds.length < 2} onClick={() => setShowPicker(false)} className={`w-full py-4 rounded-xl font-black uppercase text-xs shadow-lg transition-all duration-200 ${selectedIds.length > 1 ? 'bg-slate-900 text-white active:scale-[0.98]' : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-70'}`}>
                {selectedIds.length > 1 ? `Done (${selectedIds.length - 1} Added)` : 'Invite 1+ Friend'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * FRIENDS VIEW (Network)
 */
function NetworkView({ users, groups, onCreateGroup, onDeleteGroup, onRemoveFriend, onRemoveFromGroup, onAddFriend }) {
  const [activeTab, setActiveTab] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupSelected, setNewGroupSelected] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  
  // Confirmation state
  const [confirmation, setConfirmation] = useState(null);

  // Add Friend state
  const [addFriendStep, setAddFriendStep] = useState('CHOICE'); // 'CHOICE', 'INPUT'
  const [addMethod, setAddMethod] = useState(null);
  const [inputValue, setInputValue] = useState('');

  const toggleNew = (id) => setNewGroupSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const filteredUsers = activeTab === 'ALL' 
    ? users.filter(u => u.id !== 'u1') 
    : users.filter(u => groups.find(g => g.id === activeTab)?.members.includes(u.id));

  useEffect(() => {
    const handleClose = () => setOpenMenuId(null);
    window.addEventListener('click', handleClose);
    return () => window.removeEventListener('click', handleClose);
  }, []);

  const handleConfirmAction = () => {
    if (!confirmation) return;
    if (confirmation.type === 'REMOVE_FROM_GROUP') {
      onRemoveFromGroup(confirmation.groupId, confirmation.userId);
    } else if (confirmation.type === 'UNFRIEND') {
      onRemoveFriend(confirmation.userId);
    }
    setConfirmation(null);
  };

  const resetAddFriend = () => {
    setShowAddFriendModal(false);
    setAddFriendStep('CHOICE');
    setAddMethod(null);
    setInputValue('');
  };

  const getTargetUser = (id) => users.find(u => u.id === id);
  const getTargetGroup = (id) => groups.find(g => g.id === id);

  const discoveryMethods = [
    { id: 'username', label: 'Username Search', icon: <AtSign className="w-5 h-5" />, placeholder: '@username', color: 'bg-emerald-100 text-emerald-600' },
    { id: 'phone', label: 'Phone Number', icon: <Phone className="w-5 h-5" />, placeholder: '+1 (555) 000-0000', color: 'bg-blue-100 text-blue-600' },
    { id: 'email', label: 'Email Address', icon: <Mail className="w-5 h-5" />, placeholder: 'friend@example.com', color: 'bg-amber-100 text-amber-600' },
    { id: 'social', label: 'Social Media', icon: <Share2 className="w-5 h-5" />, placeholder: 'Paste profile link', color: 'bg-indigo-100 text-indigo-600' }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h3 className="font-black text-3xl tracking-tighter">Friends</h3>
        <div className="flex space-x-3">
          <button 
            onClick={() => setShowAddFriendModal(true)} 
            className="bg-white border border-slate-200 text-slate-700 px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-sm hover:border-emerald-300 transition-all flex items-center space-x-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Friend</span>
          </button>
          <button 
            onClick={() => setShowModal(true)} 
            className="bg-emerald-600 text-white px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-emerald-100 flex items-center space-x-2"
          >
            <UsersRound className="w-4 h-4" />
            <span>New Group</span>
          </button>
        </div>
      </div>

      <div className="flex space-x-4 border-b border-slate-200 overflow-x-auto no-scrollbar pb-1">
        <button onClick={() => setActiveTab('ALL')} className={`pb-4 px-2 text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${activeTab === 'ALL' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-400'}`}>All Friends</button>
        {groups.map(g => (
          <div key={g.id} className="relative group">
            <button onClick={() => setActiveTab(g.id)} className={`pb-4 px-2 text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${activeTab === g.id ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-400'}`}>{g.name}</button>
            <button onClick={() => onDeleteGroup(g.id)} className="absolute -top-1 -right-1 p-1 bg-white shadow rounded-full text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"><Trash2 className="w-3 h-3" /></button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {filteredUsers.map(u => (
          <div key={u.id} className="bg-white p-8 rounded-[2.5rem] border border-white shadow-xl shadow-slate-200/20 text-center relative group overflow-visible">
            
            <div className="relative inline-block mb-4">
              <button 
                onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === u.id ? null : u.id); }}
                className={`w-20 h-20 rounded-[1.8rem] flex items-center justify-center font-black text-3xl transition-all duration-300 ring-4 ring-offset-4 ring-transparent hover:ring-emerald-500/20 ${openMenuId === u.id ? 'bg-slate-900 text-white scale-105 shadow-2xl' : 'bg-slate-100 text-slate-400 hover:bg-emerald-50'}`}
              >
                {u.name.charAt(0)}
              </button>
              
              {openMenuId === u.id && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-48 bg-white border border-slate-100 rounded-2xl shadow-2xl z-[100] overflow-hidden animate-in fade-in slide-in-from-top-2">
                  {activeTab !== 'ALL' && (
                    <button 
                      onClick={() => setConfirmation({ type: 'REMOVE_FROM_GROUP', userId: u.id, groupId: activeTab })}
                      className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-amber-50 transition-colors"
                    >
                      <UserMinus className="w-4 h-4 text-amber-500" />
                      <span className="text-[10px] font-black uppercase text-slate-600">Remove from group</span>
                    </button>
                  )}
                  <button 
                    onClick={() => setConfirmation({ type: 'UNFRIEND', userId: u.id })}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-red-50 transition-colors"
                  >
                    <UserX className="w-4 h-4 text-red-500" />
                    <span className="text-[10px] font-black uppercase text-red-500">Unfriend Completely</span>
                  </button>
                </div>
              )}
            </div>

            <h4 className="font-black text-slate-800 uppercase tracking-tighter text-lg">{u.name}</h4>
          </div>
        ))}
      </div>

      {/* ADD FRIEND MODAL */}
      {showAddFriendModal && (
        <div className="fixed inset-0 z-[500] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-2xl uppercase tracking-tighter">Add Friend</h3>
              <button onClick={resetAddFriend} className="text-slate-300 hover:text-slate-500"><X /></button>
            </div>

            {addFriendStep === 'CHOICE' ? (
              <div className="grid grid-cols-1 gap-3">
                {discoveryMethods.map(method => (
                  <button 
                    key={method.id}
                    onClick={() => { setAddMethod(method); setAddFriendStep('INPUT'); }}
                    className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-emerald-300 hover:bg-white transition-all flex items-center space-x-4 group text-left"
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${method.color}`}>
                      {method.icon}
                    </div>
                    <div>
                      <div className="font-black text-sm uppercase tracking-tight text-slate-700">{method.label}</div>
                      <div className="text-[10px] font-bold text-slate-400">Discover via {method.id}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 ml-auto text-slate-200 group-hover:text-emerald-500 transition-colors" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-2xl flex items-center space-x-3">
                   <div className={`p-2 rounded-lg ${addMethod.color}`}>{addMethod.icon}</div>
                   <span className="font-black text-xs uppercase text-slate-600">{addMethod.label}</span>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Enter Details</label>
                  <div className="relative">
                    <input 
                      autoFocus
                      className="w-full p-5 bg-white border border-slate-200 rounded-2xl font-bold focus:ring-2 ring-emerald-500/20 outline-none" 
                      placeholder={addMethod.placeholder}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex gap-4 pt-2">
                  <button onClick={() => setAddFriendStep('CHOICE')} className="flex-1 py-4 bg-slate-100 text-slate-400 rounded-2xl font-black uppercase text-[10px]">Back</button>
                  <button 
                    disabled={!inputValue}
                    onClick={() => {
                      onAddFriend(addMethod.label, inputValue);
                      resetAddFriend();
                    }}
                    className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase text-[10px] shadow-lg shadow-emerald-100 disabled:opacity-30"
                  >
                    Send Request
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CONFIRMATION POPUP */}
      {confirmation && (
        <div className="fixed inset-0 z-[500] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm shadow-2xl animate-in zoom-in-95 text-center">
            <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-6 ${confirmation.type === 'UNFRIEND' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="font-black text-xl text-slate-900 uppercase tracking-tight mb-2">Are you sure?</h3>
            <p className="text-slate-500 text-sm font-medium mb-8 leading-relaxed">
              {confirmation.type === 'UNFRIEND' 
                ? `This will permanently remove ${getTargetUser(confirmation.userId)?.name} from your friends and all groups.`
                : `Remove ${getTargetUser(confirmation.userId)?.name} from the "${getTargetGroup(confirmation.groupId)?.name}" group?`}
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setConfirmation(null)} 
                className="flex-1 py-4 bg-slate-100 text-slate-400 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmAction} 
                className={`flex-[1.5] py-4 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg active:scale-95 transition-all ${confirmation.type === 'UNFRIEND' ? 'bg-red-500 hover:bg-red-600 shadow-red-100' : 'bg-amber-500 hover:bg-amber-600 shadow-amber-100'}`}
              >
                Yes, {confirmation.type === 'UNFRIEND' ? 'Unfriend' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEW GROUP MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[400] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] p-10 w-full max-w-md shadow-2xl animate-in zoom-in-95">
             <h3 className="font-black text-2xl uppercase tracking-tighter mb-6">Create Group</h3>
             <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl mb-6 font-bold" placeholder="Group Name" value={newGroupName} onChange={e => setNewGroupName(e.target.value)} />
             <div className="max-h-48 overflow-y-auto space-y-2 mb-8 pr-2 custom-scrollbar">
                {users.filter(u => u.id !== 'u1').map(u => (
                  <button key={u.id} onClick={() => toggleNew(u.id)} className={`w-full p-4 rounded-xl border flex justify-between items-center transition-all ${newGroupSelected.includes(u.id) ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-100 text-slate-600'}`}>
                    <span className="font-bold text-sm">{u.name}</span>
                    {newGroupSelected.includes(u.id) && <CheckCircle className="w-4 h-4" />}
                  </button>
                ))}
             </div>
             <div className="flex gap-4">
                <button onClick={() => setShowModal(false)} className="flex-1 py-4 text-xs font-black uppercase text-slate-400">Cancel</button>
                <button disabled={!newGroupName || newGroupSelected.length === 0} onClick={() => { onCreateGroup(newGroupName, newGroupSelected); setShowModal(false); }} className="flex-[2] bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase text-xs shadow-xl disabled:opacity-20 transition-all">Create</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * DETAIL VIEW
 */
function WagerDetail({ wager, users, currentUser, onBack, onFund, onAnnounce, onVerify }) {
  const [showAnnounce, setShowAnnounce] = useState(false);
  const [winnerSelections, setWinnerSelections] = useState({});

  if (!wager) return null;

  const myParticipant = wager.participants.find(p => p.userId === currentUser.id);
  const needsFunding = myParticipant && myParticipant.status === 'PENDING';
  const isLive = wager.status === 'ACTIVE';
  const isVerifying = wager.status === 'VERIFYING';
  const isCompleted = wager.status === 'COMPLETED';
  const isCreator = wager.creatorId === currentUser.id;
  const hasVerified = myParticipant?.verified;

  const handleSetWinner = (rank, userId) => {
    setWinnerSelections(prev => ({ ...prev, [rank]: userId }));
  };

  const submitWinners = () => {
    const winners = Object.entries(winnerSelections).map(([rank, userId]) => ({ userId, rank: parseInt(rank) }));
    onAnnounce(winners);
    setShowAnnounce(false);
  };

  const canSubmitWinners = wager.payoutStructure.every(p => winnerSelections[p.rank]);

  return (
    <div className="bg-white/90 backdrop-blur-xl rounded-[3rem] p-10 shadow-2xl border border-white max-w-2xl mx-auto animate-in fade-in duration-300">
      <button onClick={onBack} className="flex items-center text-slate-400 font-black text-[10px] uppercase tracking-widest mb-10 hover:text-emerald-600 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </button>
      
      <div className="flex justify-between items-start mb-10">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <h2 className="text-4xl font-black tracking-tighter text-slate-800">{wager.title}</h2>
            {isLive && <Zap className="w-6 h-6 text-emerald-500 fill-emerald-500 animate-pulse" />}
            {isCompleted && <Trophy className="w-6 h-6 text-amber-500" />}
          </div>
          {wager.description && <p className="text-slate-400 italic font-medium">{wager.description}</p>}
        </div>
        <div className="bg-emerald-600 p-6 rounded-[2rem] text-white shadow-xl shadow-emerald-100">
          <div className="text-[10px] font-black uppercase opacity-70">Total Pool</div>
          <div className="text-3xl font-black tracking-tighter">{formatCurrency(wager.stake * wager.participants.length)}</div>
        </div>
      </div>

      <div className="space-y-6">
        {/* FUNDING UI */}
        {needsFunding && (
          <div className="p-8 bg-amber-50 border-2 border-amber-200 rounded-[2.5rem] flex flex-col items-center text-center animate-pulse shadow-xl shadow-amber-100/50">
            <Wallet className="w-12 h-12 text-amber-500 mb-4" />
            <h3 className="font-black text-amber-900 text-xl uppercase tracking-tight mb-2">Fund Your Entry</h3>
            <button onClick={onFund} className="w-full py-5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg flex items-center justify-center space-x-3">
              <CreditCard className="w-5 h-5" />
              <span>Confirm & Pay {formatCurrency(wager.stake)}</span>
            </button>
          </div>
        )}

        {/* VERIFICATION UI */}
        {isVerifying && !hasVerified && (
          <div className="p-8 bg-blue-50 border-2 border-blue-200 rounded-[2.5rem] flex flex-col items-center text-center shadow-xl shadow-blue-100/50">
            <ShieldCheck className="w-12 h-12 text-blue-500 mb-4" />
            <h3 className="font-black text-blue-900 text-xl uppercase tracking-tight mb-2">Verify Results</h3>
            <p className="text-blue-700/60 text-sm font-bold mb-6">The organizer has reported winners. Review the roster below and confirm if this is correct.</p>
            <button onClick={onVerify} className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg flex items-center justify-center space-x-3">
              <ThumbsUp className="w-5 h-5" />
              <span>I Verify This Result</span>
            </button>
          </div>
        )}

        {/* CREATOR ACTIONS */}
        {isLive && isCreator && !showAnnounce && (
          <div className="p-8 bg-slate-900 rounded-[2.5rem] text-center text-white shadow-2xl">
             <Flag className="w-10 h-10 text-emerald-400 mx-auto mb-4" />
             <h4 className="font-black text-xl uppercase tracking-tighter mb-4">Event Concluded?</h4>
             <button onClick={() => setShowAnnounce(true)} className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all">Report Winners</button>
          </div>
        )}

        {/* WINNER REPORTING FORM */}
        {showAnnounce && (
          <div className="p-8 bg-slate-50 border border-slate-200 rounded-[2.5rem] space-y-6">
            <h4 className="font-black text-xl uppercase tracking-tighter">Who Won?</h4>
            {wager.payoutStructure.map(p => (
              <div key={p.rank} className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rank #{p.rank} ({formatCurrency(p.amount)})</label>
                <select 
                  className="w-full p-4 rounded-xl border border-slate-200 font-bold"
                  value={winnerSelections[p.rank] || ''}
                  onChange={(e) => handleSetWinner(p.rank, e.target.value)}
                >
                  <option value="">Select winner...</option>
                  {wager.participants.map(part => (
                    <option key={part.userId} value={part.userId}>{users.find(u => u.id === part.userId)?.name}</option>
                  ))}
                </select>
              </div>
            ))}
            <div className="flex gap-4">
              <button onClick={() => setShowAnnounce(false)} className="flex-1 font-black text-[10px] uppercase text-slate-400">Cancel</button>
              <button disabled={!canSubmitWinners} onClick={submitWinners} className="flex-[2] bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase text-xs shadow-xl disabled:opacity-20 transition-all">Submit Results</button>
            </div>
          </div>
        )}

        {/* PARTICIPANT ROSTER */}
        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Roster & Status</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {wager.participants.map(p => {
              const u = users.find(u => u.id === p.userId);
              const winnerData = wager.announcedWinners?.find(w => w.userId === p.userId);
              return (
                <div key={p.userId} className={`p-4 rounded-2xl border flex items-center justify-between shadow-sm ${p.status === 'FUNDED' ? 'bg-white border-slate-100' : 'bg-slate-50/50 border-slate-100'}`}>
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-[10px] ${p.status === 'FUNDED' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'}`}>
                        {u?.name.charAt(0)}
                      </div>
                      {winnerData && (
                        <div className="absolute -top-1 -right-1 bg-amber-400 text-white rounded-full p-0.5 shadow-sm border border-white">
                          <Medal className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="font-bold block text-sm">{u?.name}</span>
                      {winnerData && <span className="text-[9px] font-black uppercase text-amber-600">Rank #{winnerData.rank}</span>}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {p.verified && <ShieldCheck className="w-4 h-4 text-emerald-500" />}
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${p.status === 'FUNDED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {p.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PAYOUT PLAN DISPLAY */}
        <div className="p-5 bg-slate-50 border border-slate-100 rounded-[2rem]">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Payout Breakdown</label>
          <div className="space-y-2">
            {wager.payoutStructure?.map((p, i) => (
              <div key={i} className="flex justify-between items-center text-sm font-bold">
                <span className="text-slate-500 uppercase text-[10px]">Rank #{p.rank}</span>
                <span className="text-emerald-600 font-black">{formatCurrency(p.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
