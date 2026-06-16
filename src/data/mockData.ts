// This file generates rich mock data for the demo
import { Customer, Order, Payment, TimelineEvent, Karigar, KarigarJob } from '../types';

const firstNames = ['Rajesh', 'Amit', 'Suresh', 'Priya', 'Neha', 'Vikram', 'Anjali', 'Kavita', 'Ramesh', 'Sanjay', 'Pooja', 'Anil', 'Sunil', 'Vijay', 'Anita', 'Meenakshi', 'Deepak', 'Gaurav', 'Manish', 'Kiran', 'Sarita', 'Rakesh', 'Rekha', 'Nisha', 'Asha'];
const lastNames = ['Kumar', 'Sharma', 'Singh', 'Gupta', 'Patel', 'Jain', 'Verma', 'Mehta', 'Shah', 'Agarwal', 'Mishra', 'Pandey', 'Yadav', 'Reddy', 'Rao', 'Chauhan', 'Thakur', 'Bhatia'];
const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Ahmedabad', 'Surat', 'Pune', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Bhopal'];

const generateMobile = () => '9' + Math.floor(Math.random() * 900000000 + 100000000).toString();

const randomDate = (start: Date, end: Date) => new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString();

export const generateMockData = () => {
    const customers: Customer[] = [];
    const orders: Order[] = [];
    const payments: Payment[] = [];
    const timeline: TimelineEvent[] = [];

    // Generate 50 Customers
    for (let i = 0; i < 50; i++) {
        customers.push({
            id: `cust-${i + 1}`,
            fullName: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
            mobile: generateMobile(),
            city: cities[Math.floor(Math.random() * cities.length)],
            createdAt: randomDate(new Date('2023-01-01'), new Date('2024-05-01')),
            notes: Math.random() > 0.5 ? 'VIP Client. Prefers 22K Gold.' : ''
        });
    }

    const productTypes = ['Necklace', 'Ring', 'Bangles', 'Earrings', 'Chain', 'Pendant', 'Bracelet'];
    const metalTypes = ['Gold', 'Silver', 'Platinum', 'Rose Gold'];
    const goldPurities = ['18K', '22K', '24K'];
    const statuses: Order['status'][] = ['New', 'Confirmed', 'In Production', 'With Karigar', 'Ready', 'Delivered', 'Delayed'];

    // Generate 100 Orders
    for (let i = 0; i < 100; i++) {
        const customer = customers[Math.floor(Math.random() * customers.length)];
        const orderDate = randomDate(new Date(customer.createdAt), new Date());
        
        // Ensure some orders are delayed, delivered, active
        let status = statuses[Math.floor(Math.random() * statuses.length)];
        
        const expectedDeliveryDate = new Date(new Date(orderDate).getTime() + (Math.random() * 30 + 7) * 24 * 60 * 60 * 1000).toISOString();
        
        if (new Date(expectedDeliveryDate) < new Date() && status !== 'Delivered' && status !== 'Ready') {
            if (Math.random() > 0.5) {
                status = 'Delayed';
            }
        }

        const estimatedAmount = Math.floor(Math.random() * 500000 + 20000); // 20k to 5.2L
        
        // Randomize due
        let remainingDue = estimatedAmount;
        if (status === 'Delivered') {
            remainingDue = 0; // Usually zero if delivered
            if (Math.random() > 0.9) remainingDue = Math.floor(Math.random() * 10000 + 1000); // Rare cases open due
        } else {
            // Some advance paid
            if (Math.random() > 0.2) {
                const advance = estimatedAmount * (Math.random() * 0.4 + 0.1); // 10% to 50%
                remainingDue = Math.floor(estimatedAmount - advance);
            }
        }

        if (status === 'Delayed' && remainingDue === estimatedAmount) {
             remainingDue = Math.floor(estimatedAmount - (estimatedAmount * 0.2));
        }

        // If highly overdue, tweak dates for Due Dashboard demo
        if (i < 10 && remainingDue > 0) { // Force some 90+ days due
            const oldDate = new Date();
            oldDate.setDate(oldDate.getDate() - (Math.floor(Math.random() * 50) + 91)); // 91 to 140 days ago
            status = 'Delivered'; // Delivered but not paid fully
        }

        const isGold = Math.random() > 0.2;

        const order: Order = {
            id: `ord-${i + 1}`,
            orderNumber: `ORD-${1000 + i + 1}`,
            customerId: customer.id,
            productType: productTypes[Math.floor(Math.random() * productTypes.length)],
            metalType: isGold ? 'Gold' : metalTypes[Math.floor(Math.random() * metalTypes.length)],
            goldPurity: isGold ? goldPurities[Math.floor(Math.random() * goldPurities.length)] : undefined,
            expectedWeight: parseFloat((Math.random() * 50 + 5).toFixed(2)),
            estimatedAmount,
            remainingDue,
            status,
            createdAt: orderDate,
            expectedDeliveryDate,
        };
        orders.push(order);

        // Add timeline
        timeline.push({
            id: `tl-${timeline.length + 1}`,
            orderId: order.id,
            customerId: customer.id,
            type: 'StatusUpdate',
            description: `Order ${order.orderNumber} Created`,
            date: order.createdAt,
            actionBy: 'Admin'
        });

        const numPayments = Math.floor(Math.random() * 3);
        const paidAmount = estimatedAmount - remainingDue;
        
        if (paidAmount > 0) {
            // Distribute paidAmount into numPayments or 1
            const pcount = numPayments || 1;
            let unassignedPaid = paidAmount;

            for (let p = 0; p < pcount; p++) {
                const amt = p === pcount - 1 ? unassignedPaid : Math.floor(unassignedPaid * Math.random());
                if (amt <= 0) continue;
                unassignedPaid -= amt;

                const paymentDate = new Date(new Date(order.createdAt).getTime() + (Math.random() * 5) * 24 * 60 * 60 * 1000).toISOString();

                const paymentMethod = ['UPI', 'Bank Transfer', 'Cash', 'Card'][Math.floor(Math.random() * 4)] as any;

                payments.push({
                    id: `pay-${payments.length + 1}`,
                    orderId: order.id,
                    customerId: customer.id,
                    amount: amt,
                    paymentDate,
                    paymentMethod,
                    referenceNumber: ['Cash', 'Card'].includes(paymentMethod) ? undefined : `REF${Math.floor(Math.random() * 100000)}`
                });

                timeline.push({
                    id: `tl-${timeline.length + 1}`,
                    orderId: order.id,
                    customerId: customer.id,
                    type: 'PaymentReceived',
                    description: `Payment of ₹${amt.toLocaleString('en-IN')} received via ${paymentMethod}`,
                    date: paymentDate,
                    actionBy: 'Admin'
                });
            }
        }
    }

    return { customers, orders, payments, timeline };
};

export const { customers: mockCustomers, orders: mockOrders, payments: mockPayments, timeline: mockTimeline } = generateMockData();

const karigarNames = ['Raju Sonar', 'Babu Bhai', 'Naresh Jewelers', 'Mahesh Arts', 'Devendra Gold Works', 'Krishna Gems', 'Shiva Creations', 'Ajay Metalcraft', 'Prem Jewellers', 'Laxmi Arts'];
const specialties = ['Kundan', 'Filigree', 'Diamond Setting', 'Polki', 'Meenakari', 'Casting', 'Handmade Chains', 'Antique Polish'];

const mockKarigars: Karigar[] = [];
for (let i = 0; i < 10; i++) {
  mockKarigars.push({
    id: `k-${i + 1}`,
    name: karigarNames[i],
    phone: `9000000${i.toString().padStart(3, '0')}`,
    specialty: specialties[Math.floor(Math.random() * specialties.length)],
    joinedAt: randomDate(new Date('2021-01-01'), new Date('2023-12-31')),
    isActive: true
  });
}

const mockJobs: KarigarJob[] = [];

// Get orders that are With Karigar or ready/delivered for mock history
const ordersWithKarigars = mockOrders.filter(o => o.status === 'With Karigar' || o.status === 'In Production');
const completedOrders = mockOrders.filter(o => o.status === 'Ready' || o.status === 'Delivered');

// 30 active jobs
ordersWithKarigars.slice(0, 30).forEach((order, index) => {
   mockJobs.push({
      id: `job-${mockJobs.length + 1}`,
      orderId: order.id,
      karigarId: mockKarigars[index % mockKarigars.length].id,
      assignedDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      expectedReturnDate: new Date(Date.now() + (Math.random() * 10 - 2) * 24 * 60 * 60 * 1000).toISOString(), // some overdue
      goldIssuedWeight: order.expectedWeight * 1.05, 
      goldIssuedPurity: order.goldPurity || '22K',
      status: 'In Progress'
   });
});

// 15 completed jobs
completedOrders.slice(0, 15).forEach((order, index) => {
   const issuedWeight = order.expectedWeight * 1.05;
   const returnedWeight = issuedWeight - (Math.random() * 1 + 0.1);
   mockJobs.push({
      id: `job-${mockJobs.length + 1}`,
      orderId: order.id,
      karigarId: mockKarigars[index % mockKarigars.length].id,
      assignedDate: new Date(new Date(order.createdAt).getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      expectedReturnDate: new Date(new Date(order.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      goldIssuedWeight: parseFloat(issuedWeight.toFixed(2)),
      goldIssuedPurity: order.goldPurity || '22K',
      status: 'Returned',
      returnedDate: new Date(new Date(order.createdAt).getTime() + (5 + Math.random() * 4) * 24 * 60 * 60 * 1000).toISOString(),
      goldReturnedWeight: parseFloat(returnedWeight.toFixed(2)),
      wastageWeight: parseFloat((issuedWeight - returnedWeight).toFixed(2)),
      labourCharges: Math.floor(Math.random() * 3000 + 1000)
   });
});

export { mockKarigars, mockJobs };
