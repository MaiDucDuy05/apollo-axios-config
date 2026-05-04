import { useState } from 'react';
import { useMeetings } from '../hooks/useMeetings';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  Plus, 
  Video, 
  AlignLeft, 
  AlertCircle,
  Loader2,
  Sparkles,
  LogOut,
  User,
} from 'lucide-react';

function DashboardPage() {
  const { meetings, loading, error, createMeeting } = useMeetings();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', date: '', time: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createMeeting(form);
      setForm({ title: '', description: '', date: '', time: '' });
    } catch (err) {
      console.error(err);
      alert('Error: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (error) return (
    <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-panel" style={{ textAlign: 'center', border: '1px solid #ef4444' }}>
        <AlertCircle size={48} color="#ef4444" style={{ marginBottom: '1rem' }} />
        <h2>Connection Error</h2>
        <p>{error.message}</p>
        <button className="btn-primary" onClick={() => window.location.reload()} style={{ marginTop: '1rem' }}>
          Retry Connection
        </button>
      </div>
    </div>
  );

  return (
    <div className="app-container">
      <header style={{ marginBottom: '3rem' }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <div>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>Signify Dashboard</h1>
            <p className="subtitle" style={{ marginBottom: 0 }}>Lên lịch và quản lý các cuộc họp thông minh</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="user-badge">
              <User size={16} />
              <span>{user?.name || 'User'}</span>
            </div>
            <button className="btn-logout" onClick={handleLogout}>
              <LogOut size={16} />
              Đăng xuất
            </button>
          </div>
        </motion.div>
      </header>

      <div className="dashboard-grid">
        {/* Sidebar: Form */}
        <motion.aside
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="glass-panel" style={{ position: 'sticky', top: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
              <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '0.5rem' }}>
                <Plus size={20} color="white" />
              </div>
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Cuộc họp mới</h2>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="label">Tên cuộc họp</label>
                <input
                  className="input"
                  placeholder="Ví dụ: Daily Sync..."
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="label">Ngày</label>
                  <input
                    className="input"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="label">Giờ</label>
                  <input
                    className="input"
                    type="time"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="label">Mô tả (không bắt buộc)</label>
                <textarea
                  className="input"
                  placeholder="Nội dung cuộc họp..."
                  rows="3"
                  style={{ resize: 'none' }}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <button className="btn-primary" type="submit" disabled={isSubmitting} style={{ width: '100%', marginTop: '1rem' }}>
                {isSubmitting ? <Loader2 size={18} className="spin" /> : <Sparkles size={18} />}
                {isSubmitting ? 'Đang tạo...' : 'Lên lịch ngay'}
              </button>
            </form>
          </div>
        </motion.aside>

        {/* Main Content: Meeting List */}
        <main>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Video size={24} color="var(--primary)" />
              Danh sách cuộc họp
            </h2>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>
              {meetings.length} cuộc họp
            </div>
          </div>

          {loading && meetings.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem 0', color: 'var(--text-dim)' }}>
              <Loader2 className="spin" size={40} />
              <p style={{ marginTop: '1rem' }}>Đang tải dữ liệu...</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
              <AnimatePresence mode="popLayout">
                {meetings.map((meeting, index) => (
                  <motion.div
                    key={meeting.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="meeting-card"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                      <span className={`status-badge status-${meeting.status?.toLowerCase()}`}>
                        {meeting.status === 'SCHEDULED' ? <Calendar size={12} /> : <Video size={12} />}
                        {meeting.status}
                      </span>
                      <code style={{ fontSize: '0.75rem', color: 'var(--text-dim)', background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '0.4rem' }}>
                        #{meeting.meetingCode}
                      </code>
                    </div>

                    <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1.15rem', fontWeight: '600' }}>
                      {meeting.title}
                    </h3>
                    
                    <p style={{ margin: '0 0 1.5rem 0', color: 'var(--text-dim)', fontSize: '0.9rem', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <AlignLeft size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {meeting.description || 'Không có mô tả cho cuộc họp này.'}
                      </span>
                    </p>

                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', gap: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                        <Calendar size={14} color="var(--primary)" />
                        {meeting.date}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                        <Clock size={14} color="var(--primary)" />
                        {meeting.time}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {!loading && meetings.length === 0 && (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <Video size={48} color="var(--text-dim)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
              <h3 style={{ color: 'var(--text-dim)' }}>Chưa có cuộc họp nào</h3>
              <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Bắt đầu bằng cách tạo một cuộc họp mới ở bảng điều khiển bên trái.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default DashboardPage;
