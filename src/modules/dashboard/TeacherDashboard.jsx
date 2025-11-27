// src/modules/dashboard/TeacherDashboard.jsx
import React, { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Users, Clock, ShieldCheck, Search } from 'lucide-react';

export default function TeacherDashboard({ user, logout }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        // Fetch all users who have logged in
        // Note: We need to create this 'users' collection in App.jsx next!
        const q = query(collection(db, 'users'), orderBy('lastLogin', 'desc'));
        const snapshot = await getDocs(q);
        const studentData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setStudents(studentData);
      } catch (error) {
        console.error("Error fetching students:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  return (
    <div className="min-h-screen bg-[#02040a] text-slate-100 font-sans p-8">
      
      {/* HEADER */}
      <header className="flex justify-between items-center max-w-6xl mx-auto mb-12">
        <div>
          <h1 className="text-4xl font-bold text-white flex items-center gap-3">
            <ShieldCheck className="text-cyan-400" size={32} /> 
            Teacher Command Center
          </h1>
          <p className="text-slate-400 mt-2">Monitoring {students.length} active students.</p>
        </div>
        <button 
          onClick={logout}
          className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg font-bold text-sm transition-colors border border-white/10"
        >
          Log Out
        </button>
      </header>

      {/* STATS OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-10">
        <StatCard 
          icon={<Users />} 
          label="Total Students" 
          value={students.length} 
          color="bg-blue-500"
        />
        <StatCard 
          icon={<Clock />} 
          label="Active Today" 
          value={students.filter(s => isToday(s.lastLogin?.toDate())).length} 
          color="bg-green-500"
        />
        <StatCard 
          icon={<ShieldCheck />} 
          label="Admin Status" 
          value="Online" 
          color="bg-purple-500"
        />
      </div>

      {/* STUDENT LIST TABLE */}
      <div className="max-w-6xl mx-auto bg-[#0f172a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/10 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Student Roster</h2>
          <div className="bg-slate-900 border border-white/10 rounded-lg flex items-center px-3 py-2 text-sm text-slate-400">
            <Search size={16} className="mr-2" />
            <span>Search students...</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-400 text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="p-6">Student</th>
                <th className="p-6">Email</th>
                <th className="p-6">Last Login</th>
                <th className="p-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-sm border border-cyan-500/30">
                        {student.displayName?.[0] || 'S'}
                      </div>
                      <span className="font-medium text-white">{student.displayName || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="p-6 text-slate-400 font-mono text-sm">
                    {student.email}
                  </td>
                  <td className="p-6 text-slate-400 text-sm">
                    {student.lastLogin?.toDate().toLocaleString()}
                  </td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${isToday(student.lastLogin?.toDate()) ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                      {isToday(student.lastLogin?.toDate()) ? 'Active' : 'Offline'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {loading && <div className="p-8 text-center text-slate-500">Loading student data...</div>}
        </div>
      </div>

    </div>
  );
}

// --- HELPERS ---
function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-[#0f172a] border border-white/10 rounded-2xl p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg ${color}`}>
        {icon}
      </div>
      <div>
        <div className="text-3xl font-bold text-white">{value}</div>
        <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">{label}</div>
      </div>
    </div>
  );
}

function isToday(date) {
  if (!date) return false;
  const today = new Date();
  return date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();
}
