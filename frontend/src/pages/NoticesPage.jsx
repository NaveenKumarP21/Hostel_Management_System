import { useEffect, useState } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
const empty = {title:'',message:''};
export default function NoticesPage(){
  const [list,setList] = useState([]); const [open,setOpen] = useState(false); const [f,setF] = useState(empty);
  const load = ()=> api.get('/notices.php').then(r=>setList(r.data.data||[]));
  useEffect(()=>{ load(); },[]);
  const submit = async e => { e.preventDefault();
    const url = f.id ? `/notices.php?id=${f.id}` : '/notices.php';
    const m = f.id?'put':'post';
    await api[m](url,f); toast.success('Saved'); setOpen(false); setF(empty); load();
  };
  const del = async id => { if(!confirm('Delete?')) return;
    await api.delete(`/notices.php?id=${id}`); toast.success('Deleted'); load(); };
  return (
    <div className="space-y-4 fade-in">
      <div className="flex flex-wrap gap-3 justify-between items-center"><h1 className="text-2xl font-bold dark:text-white">Notices</h1>
        <button className="btn-primary" onClick={()=>{setF(empty);setOpen(true);}}>+ Add Notice</button></div>
      <div className="grid md:grid-cols-2 gap-4">
        {list.map(n=>(<div key={n.id} className="card">
          <h3 className="font-bold dark:text-white">{n.title}</h3>
          <p className="text-sm text-slate-500 mt-1">{n.message}</p>
          <p className="text-xs text-slate-400 mt-2">{n.created_at}</p>
          <div className="mt-2 space-x-2"><button onClick={()=>{setF(n);setOpen(true);}} className="text-brand-600">Edit</button>
            <button onClick={()=>del(n.id)} className="text-rose-600">Delete</button></div>
        </div>))}
      </div>
      <Modal open={open} onClose={()=>setOpen(false)} title={f.id?'Edit Notice':'Add Notice'}>
        <form onSubmit={submit} className="space-y-2">
          <input className="input" placeholder="Title" value={f.title} onChange={e=>setF({...f,title:e.target.value})} required/>
          <textarea className="input" rows="5" placeholder="Message" value={f.message} onChange={e=>setF({...f,message:e.target.value})} required/>
          <button className="btn-primary w-full">Save</button>
        </form>
      </Modal>
    </div>
  );
}
