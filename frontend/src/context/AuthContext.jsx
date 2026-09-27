import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user,setUser] = useState(() => JSON.parse(localStorage.getItem('user')||'null'));
  const [dark,setDark] = useState(() => localStorage.getItem('dark')==='1');
  useEffect(()=>{ document.documentElement.classList.toggle('dark', dark); localStorage.setItem('dark', dark?'1':'0'); },[dark]);
  const login = async (email,password,role) => {
    const { data } = await api.post('/login.php',{ email,password,role });
    if (data.success){ setUser(data.user); localStorage.setItem('user',JSON.stringify(data.user)); }
    return data;
  };
  const logout = async () => { try{ await api.post('/logout.php'); }catch{}; setUser(null); localStorage.removeItem('user'); };
  return <Ctx.Provider value={{user,setUser,login,logout,dark,setDark}}>{children}</Ctx.Provider>;
}
