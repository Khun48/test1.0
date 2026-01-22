
import React, { useState, useEffect } from 'react';
import { User, UserRole, Shop, Order, FoodItem, OrderStatus } from './types';
import Login from './components/Login';
import ShopList from './components/ShopList';
import AdminDashboard from './components/AdminDashboard';
import Navigation from './components/Navigation';

declare var Swal: any;

const STORAGE_KEY = 'foodgo_data_v6';
const USER_SESSION_KEY = 'foodgo_user_session';

const INITIAL_SHOPS: Shop[] = [
  { id: '1', name: 'ร้านญี่ปุ่น', category: 'ร้านญี่ปุ่น', ownerName: 'Admin', shopCode: 'JP', items: [] },
  { id: '2', name: 'ร้านมะกอ', category: 'ร้านมะกอ', ownerName: 'Admin', shopCode: 'MK', items: [] },
  { id: '3', name: 'ร้านตามสั่ง', category: 'ร้านตามสั่ง', ownerName: 'Admin', shopCode: 'TS', items: [
    { id: 'ts-01', name: 'ข้าวไข่เจียว', price: 30, specialPrice: 40 },
    { id: 'ts-02', name: 'กะเพราไก่ไข่ดาว', price: 45, specialPrice: 55 }
  ]}
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [shops, setShops] = useState<Shop[]>(INITIAL_SHOPS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [scriptUrl, setScriptUrl] = useState<string>('');
  const [view, setView] = useState<'shops' | 'admin' | 'orders'>('shops');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    const savedUser = localStorage.getItem(USER_SESSION_KEY);

    if (savedData) {
      const parsed = JSON.parse(savedData);
      if (parsed.shops) setShops(parsed.shops);
      if (parsed.orders) setOrders(parsed.orders);
      if (parsed.scriptUrl) setScriptUrl(parsed.scriptUrl);
    }

    if (savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      if (user.role === UserRole.ADMIN || user.role === UserRole.MANAGER) {
        setView('admin');
      }
    }
    
    setTimeout(() => setIsLoading(false), 500);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ shops, orders, scriptUrl }));
  }, [shops, orders, scriptUrl]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
    
    if (user.role === UserRole.ADMIN || user.role === UserRole.MANAGER) {
      setView('admin');
    } else {
      setView('shops');
    }

    Swal.fire({
      title: `ยินดีต้อนรับคุณ ${user.fullName}`,
      text: 'เข้าสู่ระบบสำเร็จ',
      icon: 'success',
      timer: 1500,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });
  };

  const handleLogout = () => {
    Swal.fire({
      title: 'ยืนยันการออกจากระบบ?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'ตกลง',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#f97316'
    }).then((result: any) => {
      if (result.isConfirmed) {
        setCurrentUser(null);
        localStorage.removeItem(USER_SESSION_KEY);
        setView('shops');
      }
    });
  };

  const addShop = (newShop: Shop) => {
    setShops(prev => [...prev, newShop]);
    Swal.fire('สำเร็จ', `เพิ่มร้าน ${newShop.name} เรียบร้อยแล้ว`, 'success');
  };

  const deleteShop = (shopId: string) => {
    const shop = shops.find(s => s.id === shopId);
    Swal.fire({
      title: `ลบร้าน ${shop?.name}?`,
      text: "ข้อมูลเมนูจะถูกลบถาวร แต่ออเดอร์เก่าจะยังคงอยู่ในระบบ",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'ยืนยันการลบ'
    }).then((result: any) => {
      if (result.isConfirmed) {
        setShops(prev => prev.filter(s => s.id !== shopId));
        Swal.fire('ลบแล้ว', 'ร้านค้าถูกนำออกจากระบบแล้ว', 'success');
      }
    });
  };

  const updateShopItems = (shopId: string, items: FoodItem[]) => {
    setShops(prev => prev.map(s => s.id === shopId ? { ...s, items } : s));
  };

  const handleNewOrder = (orderData: any) => {
    const shop = shops.find(s => s.name === orderData.shopName);
    const shopCode = shop ? shop.shopCode : 'Q';
    
    // LOGIC ใหม่: ค้นหาเลขคิวล่าสุดจากออเดอร์ทั้งหมดของร้านนี้
    // โดยหาจากออเดอร์ที่มี shopName ตรงกัน
    const shopOrders = orders.filter(o => o.shopName === orderData.shopName);
    let nextNum = 1;
    
    if (shopOrders.length > 0) {
      // ดึงเลขตัวหลังออกมา (เช่น จาก JP-005 ดึง 5) แล้วหาค่า Max
      const lastNums = shopOrders.map(o => {
        const parts = o.queueNumber.split('-');
        return parts.length > 1 ? parseInt(parts[1]) : 0;
      });
      nextNum = Math.max(...lastNums) + 1;
    }
    
    const queueNum = `${shopCode}-${nextNum.toString().padStart(3, '0')}`;
    
    const newOrder: Order = {
      ...orderData,
      queueNumber: queueNum,
      shopCode: shopCode,
      status: 'pending'
    };
    
    setOrders(prev => [newOrder, ...prev]);
    
    if (scriptUrl) {
      fetch(scriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      }).catch(err => console.error("Sheets Error:", err));
    }

    Swal.fire({
      icon: 'success',
      title: 'สั่งอาหารสำเร็จ!',
      html: `
        <div class="py-4">
          <p class="text-slate-400 text-sm mb-1 uppercase tracking-widest font-black">${orderData.shopName}</p>
          <b class="text-5xl text-orange-500 font-black tracking-tighter">${queueNum}</b>
          <p class="text-xs text-slate-400 mt-4 italic">* กรุณาจำเลขคิวของคุณเพื่อรับอาหาร</p>
        </div>
      `,
      confirmButtonColor: '#f97316',
      confirmButtonText: 'ตกลง'
    });
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-orange-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-black text-orange-600 animate-pulse">กำลังซิงค์ระบบคิว...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {!currentUser ? (
        <Login onLogin={handleLogin} />
      ) : (
        <>
          <Navigation user={currentUser} activeView={view} onViewChange={setView} onLogout={handleLogout} />
          <main className="max-w-6xl mx-auto px-4 py-10 pb-24">
            {view === 'shops' && <ShopList shops={shops} orders={orders} user={currentUser} onOrder={handleNewOrder} />}
            
            {view === 'admin' && (
              <AdminDashboard 
                user={currentUser} 
                shops={shops} 
                orders={orders} 
                scriptUrl={scriptUrl} 
                onUpdateScriptUrl={setScriptUrl}
                onAddShop={addShop}
                onDeleteShop={deleteShop}
                onUpdateItems={updateShopItems}
                onUpdateStatus={updateOrderStatus}
              />
            )}
            
            {view === 'orders' && (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-black text-slate-800 tracking-tight">ประวัติการสั่งซื้อของคุณ</h2>
                  <div className="bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm text-xs font-bold text-slate-400">
                    <i className="fas fa-user mr-2 text-orange-500"></i> {currentUser.fullName}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-6">
                  {orders.filter(o => o.studentName === currentUser.fullName).length === 0 ? (
                    <div className="py-20 text-center bg-white rounded-[40px] border-2 border-dashed border-slate-100">
                      <i className="fas fa-receipt text-5xl text-slate-100 mb-4"></i>
                      <p className="text-slate-400 font-bold italic">ไม่พบประวัติการสั่งอาหาร</p>
                      <button onClick={() => setView('shops')} className="mt-4 text-orange-500 font-black text-sm hover:underline">ไปสั่งอาหารกันเลย!</button>
                    </div>
                  ) : (
                    orders.filter(o => o.studentName === currentUser.fullName).map(order => (
                      <div key={order.id} className="bg-white p-6 rounded-[32px] border border-slate-100 flex flex-col md:flex-row justify-between md:items-center gap-4 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                        <div className={`absolute top-0 left-0 w-1.5 h-full ${order.status === 'done' ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                        <div className="flex gap-6 items-center">
                          <div className={`flex flex-col items-center justify-center ${order.status === 'done' ? 'bg-green-600' : 'bg-slate-900'} text-white w-20 h-20 rounded-2xl shadow-lg shadow-slate-200`}>
                             <span className="text-[10px] font-black text-orange-400 opacity-80">{order.shopCode}</span>
                             <span className="text-2xl font-black leading-none">{order.queueNumber.split('-')[1]}</span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                               <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-100 text-slate-500 uppercase">{order.shopName}</span>
                               <span className="text-[10px] font-medium text-slate-300">{order.timestamp}</span>
                            </div>
                            <h4 className="font-black text-slate-800 text-xl leading-tight">{order.itemName}</h4>
                          </div>
                        </div>
                        <div className="flex md:flex-col justify-between items-center md:items-end gap-2 border-t md:border-t-0 pt-4 md:pt-0 border-slate-50">
                          <div className="text-2xl font-black text-slate-800">{order.price}.-</div>
                          <span className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-xl shadow-sm ${
                            order.status === 'done' ? 'bg-green-500 text-white' : 
                            order.status === 'cooking' ? 'bg-blue-500 text-white animate-pulse' : 
                            order.status === 'cancelled' ? 'bg-red-100 text-red-500' : 'bg-yellow-400 text-white'
                          }`}>
                            {order.status === 'pending' ? 'รอคิว' : 
                             order.status === 'cooking' ? 'กำลังทำ' : 
                             order.status === 'done' ? 'รับอาหารได้!' : 'ยกเลิก'}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </main>
        </>
      )}
    </div>
  );
};

export default App;
