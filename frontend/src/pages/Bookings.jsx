import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MessageCircle, User, Users } from 'lucide-react';
import { getMyBookings, updateBookingStatus } from '../services/api';
import ChatWindow from '../components/ChatWindow';

const statusBadgeClass = {
  pending: 'badge-warning',
  confirmed: 'badge-info',
  in_progress: 'badge-info',
  completed: 'badge-success',
  cancelled: 'badge-danger',
};

const Bookings = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatBookingId, setChatBookingId] = useState(null);
  const tabs = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await getMyBookings();
      setBookings(res.data.data.bookings);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateBookingStatus(id, newStatus);
      fetchBookings();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const filtered = activeTab === 'all' ? bookings : bookings.filter(b => b.status === activeTab);

  return (
    <div className="container page-content">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="section-header">
          <h2 className="section-title">My Bookings</h2>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{filtered.length} bookings</span>
        </div>

        <div className="tabs">
          {tabs.map(tab => (
            <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="empty-state"><div className="empty-state-icon">⏳</div><p>Loading bookings...</p></div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
              {filtered.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon"><Calendar size={48} /></div>
                  <p>No {activeTab} bookings found.</p>
                </div>
              ) : (
                filtered.map((booking, i) => (
                  <motion.div key={booking._id} className="booking-card" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div className="booking-title">{booking.category} {booking.worker?.name ? `• ${booking.worker.name}` : ''}</div>
                        <div className="booking-details">
                          {booking.city}, {booking.area} •{' '}
                          <span className={`badge ${statusBadgeClass[booking.status] || 'badge-warning'}`}>{booking.status}</span>
                          {' '}• ₹{booking.price} • {booking.paymentMode === 'upi' ? '📱 UPI' : booking.paymentMode === 'online' ? '💳 Online' : booking.paymentMode === 'bank' ? '🏦 Bank Transfer' : '💵 Cash'}
                          {booking.workerType && (
                            <>
                              {' '}•{' '}
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                                padding: '0.2rem 0.55rem',
                                borderRadius: 'var(--radius-full)',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                background: booking.workerType === 'team' ? 'rgba(232, 114, 42, 0.12)' : 'rgba(36, 138, 157, 0.12)',
                                border: booking.workerType === 'team' ? '1px solid rgba(232, 114, 42, 0.25)' : '1px solid rgba(36, 138, 157, 0.25)',
                                color: booking.workerType === 'team' ? 'var(--orange-400)' : 'var(--teal-600)',
                                textTransform: 'capitalize'
                              }}>
                                {booking.workerType === 'team' ? <Users size={10} /> : <User size={10} />}
                                <span>{booking.workerType === 'team' ? 'Team' : 'Individual'}</span>
                              </span>
                            </>
                          )}
                        </div>
                        {booking.description && <p style={{ marginTop: '0.3rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{booking.description}</p>}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        {booking.status === 'pending' && (
                          <>
                            <motion.button className="btn btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleStatusChange(booking._id, 'confirmed')}>
                              Confirm
                            </motion.button>
                            <motion.button className="btn btn-outline" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem', color: 'var(--danger)' }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleStatusChange(booking._id, 'cancelled')}>
                              Cancel
                            </motion.button>
                          </>
                        )}
                        {booking.status === 'confirmed' && (
                          <motion.button className="btn btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleStatusChange(booking._id, 'completed')}>
                            Mark Done
                          </motion.button>
                        )}
                        <button className="btn btn-ghost" style={{ padding: '0.3rem' }} onClick={() => setChatBookingId(chatBookingId === booking._id ? null : booking._id)} title="Chat">
                          <MessageCircle size={18} />
                        </button>
                      </div>
                    </div>
                    {chatBookingId === booking._id && (
                      <ChatWindow bookingId={booking._id} onClose={() => setChatBookingId(null)} />
                    )}
                  </motion.div>
                ))
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </motion.div>
    </div>
  );
};

export default Bookings;
