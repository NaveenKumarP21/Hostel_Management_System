import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

import { BASE_URL } from '../config';
const departments = ['CSE', 'AIML', 'AIDS', 'ECE', 'EEE', 'ISE', 'CE', 'ME'];
const semesters = ['1', '2', '3', '4', '5', '6', '7', '8'];
const imageUrl = (path) =>
  path
    ? `${BASE_URL}/${path}`
    : 'https://via.placeholder.com/180?text=Profile';

export default function Profile(){
  const { user, setUser } = useAuth();
  const [f,setF] = useState(user || {});
  const [pw,setPw] = useState({old:'',new:''});

  useEffect(() => {
    if(user?.id && user.role !== 'admin') {
      api.get(`/students.php?id=${user.id}`).then(r => r.data.data && setF(r.data.data));
    }
  }, [user?.id, user?.role]);

  const save = async e => {
    e.preventDefault();
    const { data } = await api.put(`/students.php?id=${user.id}`, f);
    if(data.success){
      toast.success('Profile updated');
      const nu = {...user, ...f};
      setUser(nu);
      localStorage.setItem('user', JSON.stringify(nu));
    } else {
      toast.error(data.message || 'Failed');
    }
  };

  const changePw = async e => {
    e.preventDefault();
    const { data } = await api.post('/change_password.php', {student_id:user.id, ...pw});
    data.success ? toast.success('Password changed') : toast.error(data.message);
    setPw({old:'',new:''});
  };

  if (user?.role === 'admin') {
    return (
      <div className="card fade-in">
        <h2 className="text-xl font-bold dark:text-white mb-2">Admin Profile</h2>
        <p className="dark:text-slate-200"><b>Name:</b> {user.name}</p>
        <p className="dark:text-slate-200"><b>Email:</b> {user.email}</p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-4 fade-in">
      <form onSubmit={save} className="card space-y-2">
        <h2 className="text-xl font-bold dark:text-white mb-2">My Profile</h2>
        <img src={imageUrl(f.profile_photo)} alt="Profile" className="w-36 h-36 rounded-xl object-cover border mb-3" />

        <div><label className="label">Full Name</label><input className="input" value={f.full_name || ''} onChange={e => setF({...f, full_name:e.target.value})}/></div>
        <div><label className="label">Phone</label><input className="input" value={f.phone || ''} onChange={e => setF({...f, phone:e.target.value})}/></div>
        <div><label className="label">Gender</label><select className="input" value={f.gender || 'Male'} onChange={e => setF({...f, gender:e.target.value})}><option>Male</option><option>Female</option></select></div>
        <div><label className="label">College Name</label><input className="input" value={f.college_name || ''} onChange={e => setF({...f, college_name:e.target.value})}/></div>
        <div><label className="label">Department</label><select className="input" value={f.department || ''} onChange={e => setF({...f, department:e.target.value})}><option value="">Select</option>{departments.map(d => <option key={d}>{d}</option>)}</select></div>
        <div><label className="label">Semester</label><select className="input" value={f.year_sem || ''} onChange={e => setF({...f, year_sem:e.target.value})}><option value="">Select</option>{semesters.map(s => <option key={s}>{s}</option>)}</select></div>
        <div><label className="label">Address</label><textarea className="input" value={f.address || ''} onChange={e => setF({...f, address:e.target.value})}/></div>
        <div><label className="label">Parent Name</label><input className="input" value={f.parent_name || ''} onChange={e => setF({...f, parent_name:e.target.value})}/></div>
        <div><label className="label">Parent Contact</label><input className="input" value={f.parent_contact || ''} onChange={e => setF({...f, parent_contact:e.target.value})}/></div>
        <button className="btn-primary w-full">Save</button>
      </form>

      <form onSubmit={changePw} className="card space-y-2 h-fit">
        <h2 className="text-xl font-bold dark:text-white mb-2">Change Password</h2>
        <input className="input" type="password" placeholder="Old password" value={pw.old} onChange={e => setPw({...pw,old:e.target.value})} required/>
        <input className="input" type="password" placeholder="New password" value={pw.new} onChange={e => setPw({...pw,new:e.target.value})} required/>
        <button className="btn-primary w-full">Update Password</button>
      </form>
    </div>
  );
}
