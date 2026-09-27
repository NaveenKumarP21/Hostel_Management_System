import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
export default function StudentLogin(){
  const { login } = useAuth(); const nav = useNavigate();
  const [f,setF] = useState({email:'',password:''});
  const submit = async e => { e.preventDefault();
    const r = await login(f.email,f.password,'student');
    if (r.success){ toast.success('Welcome!'); nav('/student'); } else toast.error(r.message);
  };
  return (
    <div className="min-h-screen grid place-items-center bg-slate-50 dark:bg-slate-900 p-4">
      <form onSubmit={submit} className="card w-full max-w-md fade-in">
        <h2 className="text-2xl font-bold mb-4 dark:text-white">Student Login</h2>
        <label className="label">Email</label>
        <input className="input mb-3" type="email" required value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
        <label className="label">Password</label>
        <input className="input mb-4" type="password" required value={f.password} onChange={e=>setF({...f,password:e.target.value})}/>
        <button className="btn-primary w-full">Login</button>
        <p className="text-sm mt-3 text-slate-500">No account? <Link className="text-brand-600" to="/signup">Sign up</Link></p>
      </form>
    </div>
  );
}
