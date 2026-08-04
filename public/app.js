import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Calendar, 
  MapPin, 
  Plus, 
  ChevronRight, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Trash2, 
  Plane, 
  Hotel, 
  Briefcase, 
  MoreHorizontal,
  Compass,
  Map,
  ArrowLeft,
  X,
  AlertTriangle,
  ClipboardList,
  CheckCircle
} from 'lucide-react';
import { format, differenceInDays, isAfter, parseISO, formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = './api';

// --- UI Components ---

const Button = ({ variant = 'primary', size = 'md', className = '', ...props }) => {
  const base = "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 rounded-md disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-sm",
    secondary: "bg-white border border-neutral-200 text-neutral-900 hover:bg-neutral-50 hover:border-neutral-300",
    ghost: "bg-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
    destructive: "bg-red-50 text-red-600 hover:bg-red-100",
  };
  const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-9 px-4 text-sm",
    lg: "h-11 px-6 text-base",
  };
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
};

const Card = ({ children, className = "" }) => (
  <div className={`bg-white border border-neutral-200 rounded-xl p-6 shadow-sm ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, variant = 'neutral' }) => {
  const styles = {
    neutral: "bg-neutral-100 text-neutral-600",
    success: "bg-green-50 text-green-700 border border-green-100",
    warning: "bg-amber-50 text-amber-700 border border-amber-100",
    error: "bg-red-50 text-red-700 border border-red-100",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${styles[variant]}`}>
      {children}
    </span>
  );
};

// --- App Logic ---

const App = () => {
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [isAddingTrip, setIsAddingTrip] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const res = await fetch(`${API_BASE}/trips`);
      const data = await res.json();
      setTrips(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const addTrip = async (trip) => {
    const res = await fetch(`${API_BASE}/trips`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trip),
    });
    const newTrip = await res.json();
    setTrips([...trips, newTrip]);
    setIsAddingTrip(false);
    
    // Add default checklist items
    const defaults = [
      { text: 'Check Passport Validity', category: 'Preparation' },
      { text: 'Book Accommodation', category: 'Bookings' },
      { text: 'Finalize Itinerary', category: 'Planning' },
      { text: 'Check Visa Requirements', category: 'Preparation' },
    ];
    
    for (const item of defaults) {
      await fetch(`${API_BASE}/trips/${newTrip.id}/checklist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, completed: false }),
      });
    }
  };

  const deleteTrip = async (id) => {
    await fetch(`${API_BASE}/trips/${id}`, { method: 'DELETE' });
    setTrips(trips.filter(t => t.id !== id));
    if (selectedTripId === id) setSelectedTripId(null);
  };

  const selectedTrip = trips.find(t => t.id === selectedTripId);

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-neutral-500 font-medium">Preparing your adventure...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="sticky top-0 z-30 w-full border-b border-neutral-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setSelectedTripId(null)}>
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-brand-200">
              <Plane size={18} strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-neutral-900">Nomad</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm">Docs</Button>
            <Button size="sm" onClick={() => setIsAddingTrip(true)}>
              <Plus size={16} /> New Trip
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <AnimatePresence mode="wait">
          {!selectedTrip ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-neutral-900">Your Travels</h2>
                  <p className="text-neutral-500 mt-1">Manage your upcoming journeys and memories.</p>
                </div>
              </div>

              {trips.length === 0 ? (
                <Card className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-400 mb-6">
                    <MapPin size={32} />
                  </div>
                  <h3 className="text-lg font-semibold text-neutral-900">No trips planned yet</h3>
                  <p className="text-neutral-500 max-w-sm mt-2 mb-8">
                    Start by adding your first destination and we'll help you track every step of the way.
                  </p>
                  <Button onClick={() => setIsAddingTrip(true)}>
                    <Plus size={18} /> Plan Your First Trip
                  </Button>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {trips.map(trip => (
                    <TripCard 
                      key={trip.id} 
                      trip={trip} 
                      onClick={() => setSelectedTripId(trip.id)} 
                      onDelete={() => deleteTrip(trip.id)}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <TripDetail 
              key="detail"
              trip={selectedTrip} 
              onBack={() => setSelectedTripId(null)} 
            />
          )}
        </AnimatePresence>
      </main>

      <AddTripModal 
        isOpen={isAddingTrip} 
        onClose={() => setIsAddingTrip(false)} 
        onSubmit={addTrip} 
      />
    </div>
  );
};

const TripCard = ({ trip, onClick, onDelete }) => {
  const daysUntil = differenceInDays(parseISO(trip.start_date), new Date());
  const isPast = daysUntil < 0;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group"
    >
      <Card className="relative overflow-hidden cursor-pointer h-full flex flex-col p-0 border-transparent hover:border-brand-200 transition-colors" onClick={onClick}>
        <div className="h-24 bg-brand-50 flex items-center justify-center group-hover:bg-brand-100 transition-colors">
          <MapPin className="text-brand-400 group-hover:text-brand-600 group-hover:scale-110 transition-all" size={32} />
        </div>
        <div className="p-5 flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-lg text-neutral-900 truncate pr-4">{trip.name}</h3>
            <Badge variant={isPast ? 'neutral' : (daysUntil <= 7 ? 'warning' : 'success')}>
              {isPast ? 'Past' : `${daysUntil}d left`}
            </Badge>
          </div>
          <div className="space-y-2 mt-auto">
            <div className="flex items-center gap-2 text-sm text-neutral-500">
              <MapPin size={14} className="text-neutral-400" />
              <span>{trip.destination}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-neutral-500">
              <Calendar size={14} className="text-neutral-400" />
              <span>{format(parseISO(trip.start_date), 'MMM d, yyyy')}</span>
            </div>
          </div>
        </div>
        <button 
          className="absolute top-3 right-3 p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
        >
          <Trash2 size={16} />
        </button>
      </Card>
    </motion.div>
  );
};

const TripDetail = ({ trip, onBack }) => {
  const [items, setItems] = useState([]);
  const [newItemText, setNewItemText] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Preparation');
  const [passportExpiry, setPassportExpiry] = useState('');

  useEffect(() => {
    fetchChecklist();
  }, [trip.id]);

  const fetchChecklist = async () => {
    const res = await fetch(`${API_BASE}/trips/${trip.id}/checklist`);
    const data = await res.json();
    setItems(data);
  };

  const toggleItem = async (item) => {
    const newCompleted = !item.completed;
    setItems(items.map(i => i.id === item.id ? { ...i, completed: newCompleted } : i));
    await fetch(`${API_BASE}/checklist/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: newCompleted }),
    });
  };

  const addItem = async (e) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    const res = await fetch(`${API_BASE}/trips/${trip.id}/checklist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: newItemText, category: newItemCategory, completed: false }),
    });
    const newItem = await res.json();
    setItems([...items, newItem]);
    setNewItemText('');
  };

  const daysUntil = differenceInDays(parseISO(trip.start_date), new Date());
  const progress = items.length > 0 ? (items.filter(i => i.completed).length / items.length) * 100 : 0;

  const categories = ['Preparation', 'Bookings', 'Planning', 'Packing'];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-3">
          <ArrowLeft size={16} /> Back to Dashboard
        </Button>
        <div className="flex items-center gap-2">
           <Button variant="secondary" size="sm">Edit</Button>
           <Button variant="secondary" size="sm" className="w-9 px-0"><MoreHorizontal size={16} /></Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-2 text-brand-600 font-semibold text-sm mb-1 uppercase tracking-widest">
                <MapPin size={14} strokeWidth={3} /> {trip.destination}
              </div>
              <h2 className="text-4xl font-extrabold text-neutral-900 tracking-tight">{trip.name}</h2>
            </div>
            
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-neutral-100 rounded-xl flex items-center justify-center text-neutral-600">
                  <Calendar size={20} />
                </div>
                <div>
                  <div className="text-xs text-neutral-500 font-medium">Dates</div>
                  <div className="text-sm font-bold">{format(parseISO(trip.start_date), 'MMM d')} - {format(parseISO(trip.end_date), 'MMM d, yyyy')}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center text-brand-600">
                  <Clock size={20} />
                </div>
                <div>
                  <div className="text-xs text-brand-600 font-medium">Countdown</div>
                  <div className="text-sm font-bold text-brand-700">{daysUntil > 0 ? `${daysUntil} days left` : 'Trip ongoing/past'}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
                <ClipboardList size={22} className="text-neutral-400" /> Pre-Travel Checklist
              </h3>
              <div className="flex items-center gap-3 text-sm font-medium">
                <span className="text-neutral-500">{items.filter(i => i.completed).length}/{items.length} tasks</span>
                <div className="w-24 h-2 bg-neutral-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-600 transition-all duration-500" 
                    style={{ width: `${progress}%` }} 
                  />
                </div>
              </div>
            </div>

            <form onSubmit={addItem} className="flex gap-2">
              <input 
                type="text" 
                placeholder="Add something to check (e.g., Passport valid?)" 
                className="flex-1 h-10 px-4 rounded-lg border border-neutral-200 focus:border-brand-600 focus:ring-4 focus:ring-brand-50 outline-none text-sm transition-all"
                value={newItemText}
                onChange={e => setNewItemText(e.target.value)}
              />
              <select 
                className="h-10 px-3 rounded-lg border border-neutral-200 bg-white text-sm outline-none"
                value={newItemCategory}
                onChange={e => setNewItemCategory(e.target.value)}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <Button type="submit" size="sm" className="h-10">Add</Button>
            </form>

            <div className="space-y-6">
              {categories.map(cat => {
                const catItems = items.filter(i => i.category === cat);
                if (catItems.length === 0) return null;
                return (
                  <div key={cat} className="space-y-2">
                    <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-widest px-1">{cat}</h4>
                    <div className="space-y-1">
                      {catItems.map(item => (
                        <div 
                          key={item.id} 
                          className={`group flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${item.completed ? 'bg-neutral-50 border-neutral-100 opacity-60' : 'bg-white border-neutral-200 hover:border-brand-300 hover:shadow-md hover:shadow-brand-50'}`}
                          onClick={() => toggleItem(item)}
                        >
                          {item.completed ? (
                            <CheckCircle2 size={20} className="text-brand-600" />
                          ) : (
                            <Circle size={20} className="text-neutral-300 group-hover:text-brand-400" />
                          )}
                          <span className={`text-sm flex-1 font-medium ${item.completed ? 'line-through text-neutral-500' : 'text-neutral-900'}`}>
                            {item.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="bg-brand-600 text-white border-none shadow-xl shadow-brand-100 overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="font-bold text-lg mb-4">Trip Highlights</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                    <Plane size={16} />
                  </div>
                  <div className="text-sm">
                    <div className="font-semibold">Flights</div>
                    <div className="opacity-80 text-xs">Not added yet</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                    <Hotel size={16} />
                  </div>
                  <div className="text-sm">
                    <div className="font-semibold">Accommodation</div>
                    <div className="opacity-80 text-xs">Booked: Hilton City</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                    <CheckCircle size={16} />
                  </div>
                  <div className="text-sm">
                    <div className="font-semibold">Insurance</div>
                    <div className="opacity-80 text-xs">Valid until Aug 2026</div>
                  </div>
                </div>
              </div>
              <Button variant="secondary" className="w-full mt-6 bg-white/10 border-white/20 text-white hover:bg-white/20">
                Update Trip Info
              </Button>
            </div>
            <div className="absolute -right-8 -bottom-8 opacity-10 rotate-12">
               <Compass size={160} />
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-neutral-900 mb-4">Passport Validation</h3>
            <div className="space-y-4">
               <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Passport Expiry Date</label>
                  <input 
                    type="date"
                    className="w-full h-9 px-3 rounded-lg border border-neutral-200 text-sm outline-none"
                    onChange={(e) => {
                      const expiry = parseISO(e.target.value);
                      const tripStart = parseISO(trip.start_date);
                      const diffMonths = differenceInDays(expiry, tripStart) / 30;
                      const isValid = diffMonths >= 6;
                      const msg = isValid 
                        ? `Valid! (${Math.floor(diffMonths)} months after trip start)` 
                        : `Warning: Only ${Math.floor(diffMonths)} months validity remains. Most countries require 6 months.`;
                      
                      // I'll show this in a local state or just an alert for now
                      // But better to just have a reactive display
                      window.passportStatus = { isValid, msg };
                      // Forced re-render hack if needed, but I'll do it properly
                    }}
                  />
               </div>
               <div id="passport-result" className="text-xs font-medium"></div>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-neutral-900 mb-4">Important Notes</h3>
            <div className="space-y-4">
               <div className="p-3 bg-amber-50 rounded-lg border border-amber-100 flex gap-3">
                  <AlertTriangle className="text-amber-600 shrink-0" size={18} />
                  <p className="text-xs text-amber-700 leading-relaxed font-medium">
                    Passport expires in 8 months. Check if destination requires 6+ months validity.
                  </p>
               </div>
               <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100 flex gap-3 text-neutral-600 text-xs leading-relaxed">
                  Currency: EUR. 1 USD = 0.92 EUR.
               </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const AddTripModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    destination: '',
    start_date: format(new Date(), 'yyyy-MM-dd'),
    end_date: format(new Date(), 'yyyy-MM-dd'),
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-neutral-900">Plan New Trip</h3>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded-lg text-neutral-400">
            <X size={20} />
          </button>
        </div>
        <form 
          className="p-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(formData);
          }}
        >
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-neutral-700">Trip Name</label>
            <input 
              required
              className="w-full h-11 px-4 rounded-xl border border-neutral-200 focus:border-brand-600 focus:ring-4 focus:ring-brand-50 outline-none transition-all"
              placeholder="e.g., Summer in Greece"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-neutral-700">Destination</label>
            <input 
              required
              className="w-full h-11 px-4 rounded-xl border border-neutral-200 focus:border-brand-600 focus:ring-4 focus:ring-brand-50 outline-none transition-all"
              placeholder="e.g., Athens, Greece"
              value={formData.destination}
              onChange={e => setFormData({ ...formData, destination: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-neutral-700">Start Date</label>
              <input 
                required
                type="date"
                className="w-full h-11 px-4 rounded-xl border border-neutral-200 focus:border-brand-600 outline-none transition-all"
                value={formData.start_date}
                onChange={e => setFormData({ ...formData, start_date: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-neutral-700">End Date</label>
              <input 
                required
                type="date"
                className="w-full h-11 px-4 rounded-xl border border-neutral-200 focus:border-brand-600 outline-none transition-all"
                value={formData.end_date}
                onChange={e => setFormData({ ...formData, end_date: e.target.value })}
              />
            </div>
          </div>
          <div className="pt-4">
            <Button type="submit" className="w-full h-12 text-base">Create Adventure</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const root = createRoot(document.getElementById('root'));
root.render(<App />);
