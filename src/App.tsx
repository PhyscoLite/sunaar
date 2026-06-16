/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './store';
import { AppLayout } from './AppLayout';
import { Dashboard } from './pages/Dashboard';
import { Customers } from './pages/Customers';
import { CustomerProfile } from './pages/CustomerProfile';
import { Orders } from './pages/Orders';
import { CreateOrder } from './pages/CreateOrder';
import { OrderDetails } from './pages/OrderDetails';
import { Dues } from './pages/Dues';
import { Karigars } from './pages/Karigars';

function AppContent() {
  const { view } = useApp();

  return (
    <AppLayout>
      {view === 'dashboard' && <Dashboard />}
      {view === 'customers' && <Customers />}
      {view === 'orders' && <Orders />}
      {view === 'dues' && <Dues />}
      {view === 'karigars' && <Karigars />}
      {view === 'customer-profile' && <CustomerProfile />}
      {view === 'create-order' && <CreateOrder />}
      {view === 'order-details' && <OrderDetails />}
    </AppLayout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
