export type Customer = {
  id: string;
  fullName: string;
  mobile: string;
  alternateMobile?: string;
  address?: string;
  city?: string;
  state?: string;
  notes?: string;
  birthday?: string;
  anniversary?: string;
  createdAt: string;
};

export type OrderStatus =
  | 'New'
  | 'Confirmed'
  | 'In Production'
  | 'With Karigar'
  | 'Ready'
  | 'Delivered'
  | 'Cancelled'
  | 'Delayed';

export type ProductType =
  | 'Ring'
  | 'Chain'
  | 'Necklace'
  | 'Pendant'
  | 'Bangle'
  | 'Bangles'
  | 'Earrings'
  | 'Bracelet'
  | 'Mangalsutra'
  | 'Custom';

export type MetalType = 'Gold' | 'Silver' | 'Diamond' | 'Platinum' | 'Rose Gold' | 'Custom';
export type GoldPurity = '24K' | '22K' | '18K' | '14K';
export type OrderPriority = 'Normal' | 'Urgent' | 'Wedding';

export type Order = {
  id: string;
  orderNumber: string;
  customerId: string;
  orderDate: string; // ISO date
  expectedDeliveryDate: string; // ISO date
  actualDeliveryDate?: string; // ISO date
  priority?: OrderPriority;
  
  // Jewellery Info
  productType: ProductType;
  designName?: string;
  description?: string;
  designImages: string[]; // Array of image URLs/base64
  
  // Material
  metalType: MetalType;
  goldPurity?: GoldPurity;
  expectedWeight?: number; // grams
  
  // Pricing
  estimatedAmount: number;
  advanceReceived: number;
  remainingDue: number;
  
  status: OrderStatus;
  createdAt: string;
};

export type PaymentMethod = 'Cash' | 'UPI' | 'Bank Transfer' | 'Card';

export type Payment = {
  id: string;
  orderId?: string;
  customerId: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  notes?: string;
};

export type TimelineEvent = {
  id: string;
  customerId: string;
  orderId?: string;
  type?: 'StatusUpdate' | 'PaymentReceived' | 'Other';
  date: string;
  description: string;
  actionBy: string;
};

export type Karigar = {
  id: string;
  name: string;
  phone: string;
  specialty: string;
  joinedAt: string;
  isActive: boolean;
};

export type KarigarJobStatus = 'Assigned' | 'In Progress' | 'Completed' | 'Returned';

export type KarigarJob = {
  id: string;
  karigarId: string;
  orderId: string;
  assignedDate: string;
  expectedReturnDate: string;
  
  // Gold tracking
  goldIssuedWeight: number; // grams
  goldIssuedPurity: string;
  
  returnedDate?: string;
  goldReturnedWeight?: number; // grams
  goldReturnedPurity?: string;
  
  // Financials
  wastageWeight?: number;
  labourCharges?: number;
  
  status: KarigarJobStatus;
  notes?: string;
};
