import { useState } from 'react';

const spaces = [
  { value: 'quiet-study-room', label: 'Quiet Study Room' },
  { value: 'group-study-room', label: 'Group Study Room' },
  { value: 'computer-lab', label: 'Computer Lab' },
  { value: 'meeting-room', label: 'Meeting Room' },
];
function localDateValue() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({ space: '', date: localDateValue(), startTime: '', endTime: '' });
  const [notice, setNotice] = useState('');
  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setNotice('');
  }
  function handleSubmit(event) {
    event.preventDefault();
    if (form.endTime <= form.startTime) {
      setNotice('Choose an end time later than the start time.');
      return;
    }
    setNotice('Your form is complete. Space booking is not yet connected to a backend endpoint, so no reservation has been submitted.');
  }
  return (
    <main className="auth-page page-shell">
      <section className="auth-card booking-card">
        <p className="eyebrow">MAKE ROOM FOR FOCUS</p><h1>Book a library space.</h1>
        <p className="auth-intro">Choose a space and the time that works for you.</p>
        <form className="app-form" onSubmit={handleSubmit}>
          <label htmlFor="booking-space">Library space</label>
          <select id="booking-space" name="space" value={form.space} onChange={handleChange} required>
            <option value="">Select a space</option>
            {spaces.map((space) => <option key={space.value} value={space.value}>{space.label}</option>)}
          </select>
          <label htmlFor="booking-date">Date</label>
          <input id="booking-date" name="date" type="date" min={localDateValue()} value={form.date} onChange={handleChange} required />
          <div className="time-fields">
            <div><label htmlFor="booking-start">Start time</label><input id="booking-start" name="startTime" type="time" value={form.startTime} onChange={handleChange} required /></div>
            <div><label htmlFor="booking-end">End time</label><input id="booking-end" name="endTime" type="time" min={form.startTime || undefined} value={form.endTime} onChange={handleChange} required /></div>
          </div>
          {notice && <p className={notice.startsWith('Choose') ? 'form-error' : 'form-notice'} role="status">{notice}</p>}
          <button className="button button-primary form-submit" type="submit">Review booking details</button>
        </form>
      </section>
    </main>
  );
}
