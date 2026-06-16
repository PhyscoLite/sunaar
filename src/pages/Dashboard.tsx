import React from 'react';
import { useApp } from '../store';
import { 
  Briefcase, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  IndianRupee,
  TrendingUp,
  CreditCard,
  Users,
  UserPlus,
  Star,
  Bell
} from 'lucide-react';

export function Dashboard() {
  const { orders, timeline, customers, karigarJobs } = useApp();

  const newOrdersCount = orders.filter(o => o.status === 'New' || o.status === 'Confirmed').length;
  const inProgressCount = orders.filter(o => o.status === 'In Production' || o.status === 'With Karigar').length;
  const readyCount = orders.filter(o => o.status === 'Ready').length;
  const delayedCount = orders.filter(o => o.status === 'Delayed').length;

  const totalOutstanding = orders.reduce((acc, o) => acc + o.remainingDue, 0);
  const totalCollections = orders.reduce((acc, o) => acc + (o.estimatedAmount - o.remainingDue), 0);
  const todaysAdvance = orders
    .filter(o => new Date(o.createdAt).toDateString() === new Date().toDateString())
    .reduce((acc, o) => acc + o.advanceReceived, 0);

  const activeCustomersCount = customers.length;
  const newCustomersCount = customers.filter(c => new Date(c.createdAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000).length;

  const overdueOrdersCount = orders.filter(o => o.remainingDue > 0 && new Date(o.expectedDeliveryDate).getTime() < Date.now()).length;
  const customersOver90DaysCount = new Set(orders.filter(o => o.remainingDue > 0 && Math.floor((Date.now() - new Date(o.expectedDeliveryDate).getTime()) / (1000 * 60 * 60 * 24)) > 90).map(o => o.customerId)).size;
  const overdueCustomersCount = new Set(orders.filter(o => o.remainingDue > 0 && new Date(o.expectedDeliveryDate).getTime() < Date.now()).map(o => o.customerId)).size;

  const overdueKarigarJobsCount = karigarJobs.filter(j => (j.status !== 'Returned' && j.status !== 'Completed') && new Date(j.expectedReturnDate).getTime() < Date.now()).length;
  const activeKarigarJobsCount = karigarJobs.filter(j => j.status !== 'Returned' && j.status !== 'Completed').length;
  const goldWithKarigars = karigarJobs.filter(j => j.status !== 'Returned' && j.status !== 'Completed').reduce((acc, j) => acc + j.goldIssuedWeight, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-1">Overview of your shop's performance</p>
        </div>
      </div>

      {/* Actionable Alerts */}
      {(totalOutstanding > 0 || overdueCustomersCount > 0 || overdueKarigarJobsCount > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {totalOutstanding > 0 && (
             <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
                <AlertCircle className="text-amber-600 mt-0.5" size={20} />
                <div>
                   <h3 className="font-semibold text-amber-900 text-sm">Action Needed</h3>
                   <p className="text-amber-800 text-sm mt-0.5">₹{totalOutstanding.toLocaleString('en-IN')} outstanding in total. Prioritize collection.</p>
                </div>
             </div>
          )}
          {overdueCustomersCount > 0 && (
             <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
                <AlertCircle className="text-red-600 mt-0.5" size={20} />
                <div>
                   <h3 className="font-semibold text-red-900 text-sm">{overdueCustomersCount} Customers Overdue</h3>
                   <p className="text-red-800 text-sm mt-0.5">Follow up with customers whose payment date has passed.</p>
                </div>
             </div>
          )}
          {overdueKarigarJobsCount > 0 && (
             <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
                <AlertCircle className="text-orange-600 mt-0.5" size={20} />
                <div>
                   <h3 className="font-semibold text-orange-900 text-sm">{overdueKarigarJobsCount} Jobs Overdue</h3>
                   <p className="text-orange-800 text-sm mt-0.5">Karigars missed the expected return date.</p>
                </div>
             </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Outstanding" 
          value={`₹${totalOutstanding.toLocaleString('en-IN')}`} 
          icon={IndianRupee} 
          color="text-red-600" 
          bgColor="bg-red-50" 
        />
        <StatCard 
          title="Today's Collection" 
          value={`₹${todaysAdvance.toLocaleString('en-IN')}`} 
          icon={TrendingUp} 
          color="text-emerald-600" 
          bgColor="bg-emerald-50" 
        />
        <StatCard 
          title="Orders In Progress" 
          value={inProgressCount.toString()} 
          icon={Clock} 
          color="text-amber-600" 
          bgColor="bg-amber-50" 
        />
         <StatCard 
          title="Delayed Orders" 
          value={delayedCount.toString()} 
          icon={AlertCircle} 
          color="text-red-600" 
          bgColor="bg-red-50" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
           <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-sm">
             <h2 className="text-lg font-medium text-zinc-900 mb-4">Orders Overview</h2>
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <MiniCard label="New Orders" value={newOrdersCount} icon={Briefcase} />
                <MiniCard label="In Progress" value={inProgressCount} icon={Clock} />
                <MiniCard label="Ready" value={readyCount} icon={CheckCircle} />
                <MiniCard label="Delayed" value={delayedCount} icon={AlertCircle} />
             </div>
           </div>

           <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-sm">
             <div className="flex justify-between items-center mb-4">
               <h2 className="text-lg font-medium text-zinc-900">Karigar Tracking</h2>
               <span className="text-sm font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                  Gold With Karigars: {goldWithKarigars.toFixed(1)}g
               </span>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-zinc-100 bg-zinc-50 flex items-center justify-between">
                   <div>
                       <p className="text-2xl font-semibold text-zinc-900">{activeKarigarJobsCount}</p>
                       <p className="text-xs font-medium text-zinc-500">Active Jobs</p>
                   </div>
                   <div className="text-blue-500 bg-blue-50 p-2 rounded-lg"><Briefcase size={20} /></div>
                </div>
                <div className="p-4 rounded-xl border border-red-100 bg-red-50 flex items-center justify-between">
                   <div>
                       <p className="text-2xl font-semibold text-red-700">{overdueKarigarJobsCount}</p>
                       <p className="text-xs font-medium text-red-600">Overdue Jobs</p>
                   </div>
                   <div className="text-red-500 bg-red-100 p-2 rounded-lg"><AlertCircle size={20} /></div>
                </div>
             </div>
           </div>

           <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-sm">
             <h2 className="text-lg font-medium text-zinc-900 mb-4">Recent Activity Logs</h2>
             <div className="space-y-4">
               {timeline.slice(0, 5).map((log, i) => (
                 <div key={log.id} className="flex gap-4">
                   <div className="relative flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-zinc-300 mt-2 z-10"></div>
                      {i !== 4 && <div className="absolute top-4 w-[1px] h-full bg-zinc-100"></div>}
                   </div>
                   <div className="pb-2">
                     <p className="text-sm text-zinc-800">{log.description}</p>
                     <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-zinc-500 font-medium">{log.actionBy}</span>
                        <span className="text-xs text-zinc-400">•</span>
                        <span className="text-xs text-zinc-400">
                          {new Date(log.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </span>
                     </div>
                   </div>
                 </div>
               ))}
             </div>
           </div>
        </div>

        <div className="space-y-6">
            <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-sm">
              <h2 className="text-lg font-medium text-zinc-900 mb-4">Customers</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 border border-zinc-100">
                  <div className="flex items-center gap-3">
                    <UserPlus size={18} className="text-amber-600" />
                    <span className="text-sm font-medium text-zinc-700">New This Week</span>
                  </div>
                  <span className="text-lg font-semibold text-zinc-900">{newCustomersCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 border border-zinc-100">
                  <div className="flex items-center gap-3">
                    <Users size={18} className="text-emerald-600" />
                    <span className="text-sm font-medium text-zinc-700">Active Total</span>
                  </div>
                  <span className="text-lg font-semibold text-zinc-900">{activeCustomersCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 border border-zinc-100">
                  <div className="flex items-center gap-3">
                    <Star size={18} className="text-blue-600" />
                    <span className="text-sm font-medium text-zinc-700">Top Customers</span>
                  </div>
                  <span className="text-lg font-semibold text-zinc-900">12</span>
                </div>
              </div>
            </div>
            
            {/* Demo Notification template */}
            <div className="bg-zinc-900 rounded-xl p-6 shadow-sm text-white">
              <div className="flex items-center gap-2 text-amber-400 mb-3">
                <Bell size={18} />
                <h3 className="font-medium">Send Reminders</h3>
              </div>
              <p className="text-sm text-zinc-300 mb-4">You have 2 orders ready for delivery.</p>
              <div className="bg-zinc-800 p-3 rounded-lg mb-4 text-xs font-mono text-zinc-400 space-y-1">
                <p>Namaste Rajesh Kumar,</p>
                <p>Aapka order #ORD-1002 ready hai.</p>
                <p>Please collect your jewellery.</p>
              </div>
              <button className="w-full bg-white text-zinc-900 font-medium text-sm py-2 rounded-lg hover:bg-zinc-100 transition-colors">
                Send WhatsApp Template
              </button>
            </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bgColor }: any) {
  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-zinc-500 mb-1">{title}</p>
        <p className={`text-2xl font-bold tracking-tight text-zinc-900`}>{value}</p>
      </div>
      <div className={`p-3 rounded-xl ${bgColor} ${color}`}>
        <Icon size={24} />
      </div>
    </div>
  );
}

function MiniCard({ label, value, icon: Icon }: any) {
  return (
    <div className="p-4 rounded-xl border border-zinc-100 bg-zinc-50 flex flex-col gap-2">
      <div className="text-zinc-500">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-semibold text-zinc-900">{value}</p>
        <p className="text-xs font-medium text-zinc-500">{label}</p>
      </div>
    </div>
  );
}
