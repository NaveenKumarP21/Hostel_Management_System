import { useState } from 'react';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const departments = ['CSE', 'AIML', 'AIDS', 'ECE', 'EEE', 'ISE', 'CE', 'ME'];
const semesters = ['1', '2', '3', '4', '5', '6', '7', '8'];

const initial = {
  full_name: '',
  email: '',
  phone: '',
  gender: 'Male',
  college_name: '',
  department: '',
  year_sem: '',
  address: '',
  parent_name: '',
  parent_contact: '',
  password: '',
  confirm: ''
};

function Field({ k, label, type = 'text', f, upd }) {
  return (
    <div>
      <label className="label">
        {label} <span className="text-red-500">*</span>
      </label>

      <input
        className="input"
        type={type}
        value={f[k]}
        onChange={(e) => upd(k, e.target.value)}
        required
      />
    </div>
  );
}

export default function StudentSignup() {
  const [f, setF] = useState(initial);
  const [photo, setPhoto] = useState(null);
  const nav = useNavigate();

  const upd = (k, v) => {
    setF((prev) => ({
      ...prev,
      [k]: v
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    const requiredFields = [
      'full_name',
      'email',
      'phone',
      'gender',
      'college_name',
      'department',
      'year_sem',
      'address',
      'parent_name',
      'parent_contact',
      'password',
      'confirm'
    ];

    for (const key of requiredFields) {
      if (!String(f[key] || '').trim()) {
        toast.error('Please fill all required fields');
        return;
      }
    }

    if (!photo) {
      toast.error('Profile photo is required');
      return;
    }

    if (f.password !== f.confirm) {
      toast.error('Passwords do not match');
      return;
    }

    if (f.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      // Upload profile photo using the public signup upload endpoint
      const fd = new FormData();
      fd.append('file', photo);

      const uploadResponse = await api.post(
        '/signup_upload.php',
        fd
      );

      if (!uploadResponse.data.success) {
        toast.error(
          uploadResponse.data.message || 'Photo upload failed'
        );
        return;
      }

      const profile_photo = uploadResponse.data.path;

      // Create student account
      const signupResponse = await api.post(
        '/signup.php',
        {
          ...f,
          profile_photo
        }
      );

      if (signupResponse.data.success) {
        toast.success('Account created successfully');
        nav('/login');
      } else {
        toast.error(
          signupResponse.data.message || 'Signup failed'
        );
      }
    } catch (err) {
      console.error('Signup error:', err);

      if (err.response?.data?.message) {
        toast.error(err.response.data.message);
      } else if (err.message) {
        toast.error(err.message);
      } else {
        toast.error('Something went wrong');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 grid place-items-center">
      <form
        onSubmit={submit}
        className="card w-full max-w-3xl fade-in"
      >
        <h2 className="text-2xl font-bold mb-4 dark:text-white">
          Student Signup
        </h2>

        <p className="text-sm text-slate-500 mb-4">
          All fields marked with{' '}
          <span className="text-red-500">*</span> are mandatory.
        </p>

        <div className="grid md:grid-cols-2 gap-3">

          <Field
            k="full_name"
            label="Full Name"
            f={f}
            upd={upd}
          />

          <Field
            k="email"
            label="Email"
            type="email"
            f={f}
            upd={upd}
          />

          <Field
            k="phone"
            label="Phone Number"
            f={f}
            upd={upd}
          />

          <div>
            <label className="label">
              Gender <span className="text-red-500">*</span>
            </label>

            <select
              className="input"
              value={f.gender}
              onChange={(e) => upd('gender', e.target.value)}
              required
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          <Field
            k="college_name"
            label="College Name"
            f={f}
            upd={upd}
          />

          <div>
            <label className="label">
              Department <span className="text-red-500">*</span>
            </label>

            <select
              className="input"
              value={f.department}
              onChange={(e) => upd('department', e.target.value)}
              required
            >
              <option value="">Select Department</option>

              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">
              Semester <span className="text-red-500">*</span>
            </label>

            <select
              className="input"
              value={f.year_sem}
              onChange={(e) => upd('year_sem', e.target.value)}
              required
            >
              <option value="">Select Semester</option>

              {semesters.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <Field
            k="parent_name"
            label="Parent Name"
            f={f}
            upd={upd}
          />

          <Field
            k="parent_contact"
            label="Parent Contact"
            f={f}
            upd={upd}
          />

          <div className="md:col-span-2">
            <label className="label">
              Address <span className="text-red-500">*</span>
            </label>

            <textarea
              className="input"
              value={f.address}
              onChange={(e) => upd('address', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="label">
              Profile Photo <span className="text-red-500">*</span>
            </label>

            <input
              className="input"
              type="file"
              accept="image/*"
              onChange={(e) => {
                setPhoto(e.target.files?.[0] || null);
              }}
              required
            />
          </div>

          <Field
            k="password"
            label="Password"
            type="password"
            f={f}
            upd={upd}
          />

          <Field
            k="confirm"
            label="Confirm Password"
            type="password"
            f={f}
            upd={upd}
          />

        </div>

        <button
          type="submit"
          className="btn-primary w-full mt-4"
        >
          Create Account
        </button>

        <p className="text-sm mt-3 text-slate-500">
          Have an account?{' '}
          <Link
            className="text-brand-600"
            to="/login"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}