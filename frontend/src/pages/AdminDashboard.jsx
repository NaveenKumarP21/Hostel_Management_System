import { Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import api from '../api/axios';
import StudentsPage from './StudentsPage';
import RoomsPage from './RoomsPage';
import HostelsPage from './HostelsPage';
import ApplicationsPage from './ApplicationsPage';
import AllocationsPage from './AllocationsPage';
import NoticesPage from './NoticesPage';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';

function Overview(){
  const [s,setS] = useState({});
  useEffect(()=>{ api.get('/stats.php').then(r=>setS(r.data.data||{})); },[]);
  const bar = [
    {name:'Students',v:s.students||0},{name:'Hostels',v:s.hostels||0},
    {name:'Rooms',v:s.rooms||0},{name:'Allocated',v:s.allocated||0}
  ];
  const pie = [{name:'Vacant',value:s.vacant||0},{name:'Occupied',value:s.occupied||0}];
  const colors = ['#10b981','#6366f1'];
  return (
    <div className="space-y-6 fade-in">
      <h1 className="text-3xl font-bold dark:text-white">Admin Dashboard</h1>
      <div className="grid md:grid-cols-4 gap-4">
        <StatCard title="Students" value={s.students||0}/>
        <StatCard title="Hostels" value={s.hostels||0} color="bg-emerald-500"/>
        <StatCard title="Rooms" value={s.rooms||0} color="bg-amber-500"/>
        <StatCard title="Pending" value={s.pending||0} color="bg-rose-500"/>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card h-72"><h3 className="font-bold mb-2 dark:text-white">Overview</h3>
          <ResponsiveContainer><BarChart data={bar}><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="v" fill="#6366f1" radius={6}/></BarChart></ResponsiveContainer></div>
        <div className="card h-72"><h3 className="font-bold mb-2 dark:text-white">Room Status</h3>
          <ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" nameKey="name" outerRadius={80} label>
            {pie.map((_,i)=><Cell key={i} fill={colors[i]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div>
      </div>
    </div>
  );
}

export default function AdminDashboard(){
  const items = [
    {to:'/admin',label:'Dashboard'},
    {to:'/admin/students',label:'Students'},
    {to:'/admin/hostels',label:'Hostels'},
    {to:'/admin/rooms',label:'Rooms'},
    {to:'/admin/applications',label:'Applications'},
    {to:'/admin/allocations',label:'Allocations'},
    {to:'/admin/notices',label:'Notices'},
  ];
  return (
    <div className="flex bg-slate-50 dark:bg-slate-900 min-h-screen">
      <Sidebar items={items}/>
      <main className="flex-1 min-w-0 p-4 pt-20 md:p-6">
        <Routes>
          <Route index element={<Overview/>}/>
          <Route path="students" element={<StudentsPage/>}/>
          <Route path="hostels" element={<HostelsPage/>}/>
          <Route path="rooms" element={<RoomsPage/>}/>
          <Route path="applications" element={<ApplicationsPage/>}/>
          <Route path="allocations" element={<AllocationsPage/>}/>
          <Route path="notices" element={<NoticesPage/>}/>
        </Routes>
      </main>
    </div>
  );
}
