import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { mockCustomers, mockOrders, mockPayments, mockTimeline, mockKarigars, mockJobs } from './data/mockData';
import { Customer, Order, Payment, TimelineEvent, Karigar, KarigarJob } from './types';

// Use realistic mock demo data
const initialCustomers: Customer[] = mockCustomers;
const initialOrders: Order[] = mockOrders;
const initialPayments: Payment[] = mockPayments;
const initialTimeline: TimelineEvent[] = mockTimeline;
const initialKarigars: Karigar[] = mockKarigars;
const initialJobs: KarigarJob[] = mockJobs;

type AppContextType = {
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
  timeline: TimelineEvent[];
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => void;
  addOrder: (order: Omit<Order, 'id' | 'createdAt' | 'orderNumber' | 'status' | 'remainingDue'>) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  addPayment: (payment: Omit<Payment, 'id'>) => void;
  karigars: Karigar[];
  karigarJobs: KarigarJob[];
  addKarigar: (karigar: Omit<Karigar, 'id'>) => void;
  assignKarigarJob: (job: Omit<KarigarJob, 'id'>) => void;
  updateKarigarJob: (jobId: string, updates: Partial<KarigarJob>) => void;
  
  view: 'dashboard' | 'customers' | 'orders' | 'customer-profile' | 'create-order' | 'order-details' | 'dues' | 'karigars';
  setView: (view: 'dashboard' | 'customers' | 'orders' | 'customer-profile' | 'create-order' | 'order-details' | 'dues' | 'karigars') => void;
  selectedCustomerId: string | null;
  setSelectedCustomerId: (id: string | null) => void;
  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;
  notifications: any[];
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [timeline, setTimeline] = useState<TimelineEvent[]>(initialTimeline);
  
  const [karigars, setKarigars] = useState<Karigar[]>(initialKarigars);
  const [karigarJobs, setKarigarJobs] = useState<KarigarJob[]>(initialJobs);
  const [view, setView] = useState<'dashboard' | 'customers' | 'orders' | 'customer-profile' | 'create-order' | 'order-details' | 'dues' | 'karigars'>('dashboard');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Auto-mark delayed orders
  useEffect(() => {
    const now = new Date();
    let updated = false;
    const newOrders = orders.map(o => {
      if (['New', 'Confirmed', 'In Production', 'With Karigar', 'Ready'].includes(o.status)) {
        if (new Date(o.expectedDeliveryDate) < now) {
          updated = true;
          return { ...o, status: 'Delayed' as const };
        }
      }
      return o;
    });
    if (updated) {
      setOrders(newOrders);
    }
  }, [orders]);

  const addCustomer = (customerData: Omit<Customer, 'id' | 'createdAt'>) => {
    const newId = Math.random().toString(36).substring(2, 9);
    const newCustomer: Customer = {
      ...customerData,
      id: newId,
      createdAt: new Date().toISOString()
    };
    setCustomers([newCustomer, ...customers]);
    setTimeline([{
      id: Math.random().toString(36).substring(2, 9),
      customerId: newId,
      date: new Date().toISOString(),
      description: 'Customer created',
      actionBy: 'Owner'
    }, ...timeline]);
  };

  const addOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'orderNumber' | 'status' | 'remainingDue'>) => {
    const newId = Math.random().toString(36).substring(2, 9);
    const orderNumber = `ORD-${1000 + orders.length + 1}`;
    const newOrder: Order = {
      ...orderData,
      id: newId,
      orderNumber,
      status: 'New',
      remainingDue: orderData.estimatedAmount - orderData.advanceReceived,
      createdAt: new Date().toISOString()
    };
    setOrders([newOrder, ...orders]);
    
    const newTimelineEvents: TimelineEvent[] = [{
      id: Math.random().toString(36).substring(2, 9),
      customerId: orderData.customerId,
      orderId: newId,
      date: new Date().toISOString(),
      description: `Order #${orderNumber} Created`,
      actionBy: 'Owner' // Replace with logged in user
    }];

    if (orderData.advanceReceived > 0) {
      const paymentId = Math.random().toString(36).substring(2, 9);
      setPayments([{
        id: paymentId,
        orderId: newId,
        customerId: orderData.customerId,
        amount: orderData.advanceReceived,
        paymentDate: new Date().toISOString(),
        paymentMethod: 'Cash' // Defaulting to cash for initial advance in this mock
      }, ...payments]);
      
      newTimelineEvents.push({
        id: Math.random().toString(36).substring(2, 9),
        customerId: orderData.customerId,
        orderId: newId,
        date: new Date().toISOString(),
        description: `₹${orderData.advanceReceived.toLocaleString('en-IN')} Advance Received`,
        actionBy: 'Owner'
      });
    }
    
    setTimeline([...newTimelineEvents, ...timeline]);
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
    
    setTimeline([{
      id: Math.random().toString(36).substring(2, 9),
      customerId: order.customerId,
      orderId: order.id,
      date: new Date().toISOString(),
      description: `Order status changed to ${status}`,
      actionBy: 'Owner'
    }, ...timeline]);
  };

  const addPayment = (paymentData: Omit<Payment, 'id'>) => {
    const newId = Math.random().toString(36).substring(2, 9);
    const newPayment: Payment = { ...paymentData, id: newId };
    setPayments([newPayment, ...payments]);
    
    if (paymentData.orderId) {
      setOrders(orders.map(o => {
        if (o.id === paymentData.orderId) {
          return { ...o, remainingDue: o.remainingDue - paymentData.amount };
        }
        return o;
      }));
    }

    setTimeline([{
      id: Math.random().toString(36).substring(2, 9),
      customerId: paymentData.customerId,
      orderId: paymentData.orderId,
      date: new Date().toISOString(),
      description: `₹${paymentData.amount.toLocaleString('en-IN')} Payment Received via ${paymentData.paymentMethod}`,
      actionBy: 'Owner'
    }, ...timeline]);
  };

  const notifications = [
    { id: 1, title: 'Expected Delivery Tomorrow', message: 'Order #ORD-1002 for Rajesh Kumar is due tomorrow.', isRead: false },
    { id: 2, title: 'New Order Received', message: 'Anita Sharma placed a new order.', isRead: true }
  ];

  const addKarigar = (karigar: Omit<Karigar, 'id'>) => {
    const newK: Karigar = { ...karigar, id: `k-${Date.now()}` };
    setKarigars([newK, ...karigars]);
  };

  const assignKarigarJob = (job: Omit<KarigarJob, 'id'>) => {
    const newJ: KarigarJob = { ...job, id: `job-${Date.now()}` };
    setKarigarJobs([newJ, ...karigarJobs]);
    updateOrderStatus(newJ.orderId, 'With Karigar');
    
    // Add timeline
    setTimeline(prev => [{
      id: `tl-${Date.now()}`,
      orderId: newJ.orderId,
      customerId: orders.find(o => o.id === newJ.orderId)?.customerId || '',
      type: 'StatusUpdate',
      description: `Job assigned to ${karigars.find(k => k.id === newJ.karigarId)?.name}`,
      date: new Date().toISOString(),
      actionBy: 'Admin'
    }, ...prev]);
  };

  const updateKarigarJob = (jobId: string, updates: Partial<KarigarJob>) => {
    setKarigarJobs(prev => prev.map(j => j.id === jobId ? { ...j, ...updates } : j));
    if (updates.status === 'Returned' || updates.status === 'Completed') {
        const job = karigarJobs.find(j => j.id === jobId);
        if (job) {
             updateOrderStatus(job.orderId, 'Ready');
             setTimeline(prev => [{
                id: `tl-${Date.now()}`,
                orderId: job.orderId,
                customerId: orders.find(o => o.id === job.orderId)?.customerId || '',
                type: 'StatusUpdate',
                description: `Job returned from Karigar. Added ${updates.labourCharges ? `₹${updates.labourCharges} labour` : ''}`,
                date: new Date().toISOString(),
                actionBy: 'Admin'
            }, ...prev]);
        }
    }
  };

  return (
    <AppContext.Provider value={{
      customers, orders, payments, timeline,
      addCustomer, addOrder, updateOrderStatus, addPayment,
      karigars, karigarJobs, addKarigar, assignKarigarJob, updateKarigarJob,
      view, setView, selectedCustomerId, setSelectedCustomerId,
      selectedOrderId, setSelectedOrderId,
      notifications
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
