import { useEffect, useState } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

import { BASE_URL } from '../config';
const departments = ['CSE', 'AIML', 'AIDS', 'ECE', 'EEE', 'ISE', 'CE', 'ME'];
const semesters = ['1', '2', '3', '4', '5', '6', '7', '8'];
const imageUrl = (path) =>
  path
    ? `${BASE_URL}/${path}`
    : 'https://via.placeholder.com/80?text=Photo';

export default function StudentsPage(){
  const [list,setList] = useState([]);
  const [q,setQ] = useState('');
  const [filterDept,setFD] = useState('');
  const [edit,setEdit] = useState(null);

  const load = () =>
    api.get(`/students.php?search=${q}`).then(r => setList(r.data.data || []));

  useEffect(() => { load(); }, [q]);

  const del = async id => {
    if(!confirm('Delete student?')) return;
    const { data } = await api.delete(`/students.php?id=${id}`);
    data.success ? toast.success('Deleted') : toast.error('Failed');
    load();
  };

  const save = async e => {
    e.preventDefault();
    const { data } = await api.put(`/students.php?id=${edit.id}`, edit);
    data.success ? toast.success('Saved') : toast.error(data.message || 'Failed');
    setEdit(null);
    load();
  };

  const filtered = list.filter(s => !filterDept || s.department === filterDept);

  return (
    <div className="space-y-4 fade-in">
      <h1 className="text-2xl font-bold dark:text-white">Students</h1>
      <div className="flex gap-2 flex-wrap">
        <input
          className="input max-w-xs"
          placeholder="🔍 Search name/email/phone"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <select className="input max-w-xs" value={filterDept} onChange={e => setFD(e.target.value)}>
          <option value="">All Departments</option>
          {departments.map(d => <option key={d}>{d}</option>)}
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Photo</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Gender</th>
              <th>College</th>
              <th>Dept</th>
              <th>Sem</th>
              <th>Allocated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id}>
                <td><img src={imageUrl(s.profile_photo)} className="w-14 h-14 object-cover rounded-lg border" /></td>
                <td>{s.full_name}</td>
                <td>{s.email}</td>
                <td>{s.phone}</td>
                <td>{s.gender}</td>
                <td>{s.college_name || '—'}</td>
                <td>{s.department}</td>
                <td>{s.year_sem}</td>
                <td>{s.room_allocated || 'Not Allocated'}</td>
                <td className="space-x-2">
                  <button onClick={() => setEdit(s)} className="text-brand-600">Edit</button>
                  <button onClick={() => del(s.id)} className="text-rose-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!edit} onClose={() => setEdit(null)} title="Edit Student">
        {edit && <form onSubmit={save} className="space-y-2">
          <div>
            <label className="label">Full Name</label>
            <input className="input" value={edit.full_name || ''} onChange={e => setEdit({...edit, full_name:e.target.value})} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={edit.phone || ''} onChange={e => setEdit({...edit, phone:e.target.value})} />
          </div>
          <div>
            <label className="label">Gender</label>
            <select className="input" value={edit.gender || 'Male'} onChange={e => setEdit({...edit, gender:e.target.value})}>
              <option>Male</option>
              <option>Female</option>
            </select>
          </div>
          <div>
            <label className="label">College Name</label>
            <input className="input" value={edit.college_name || ''} onChange={e => setEdit({...edit, college_name:e.target.value})} />
          </div>
          <div>
            <label className="label">Department</label>
            <select className="input" value={edit.department || ''} onChange={e => setEdit({...edit, department:e.target.value})}>
              <option value="">Select</option>
              {departments.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Semester</label>
            <select className="input" value={edit.year_sem || ''} onChange={e => setEdit({...edit, year_sem:e.target.value})}>
              <option value="">Select</option>
              {semesters.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Parent Name</label>
            <input className="input" value={edit.parent_name || ''} onChange={e => setEdit({...edit, parent_name:e.target.value})} />
          </div>
          <div>
            <label className="label">Parent Contact</label>
            <input className="input" value={edit.parent_contact || ''} onChange={e => setEdit({...edit, parent_contact:e.target.value})} />
          </div>
          <button className="btn-primary w-full">Save</button>
        </form>}
      </Modal>
    </div>
  );
}
