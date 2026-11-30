import { useState } from 'react';

const SPACES = ['Study Room A', 'Study Room B', 'Group Discussion Room', 'Computer Lab'];
const EMPTY_FORM = { space: '', date: '', startTime: '', endTime: '' };

function todayString() {
  return new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setConfirmation(null);

    if (!form.space || !form.date || !form.startTime || !form.endTime) {
      setError('Please fill in every field.');
      return;
    }
    if (form.date < todayString()) {
      setError('The date cannot be in the past.');
      return;
    }
    if (form.endTime <= form.startTime) {
      setError('The end time must be after the start time.');
      return;
    }

    setError(null);
    // TODO: send `form` to the API (with the JWT in an Authorization header)
    // once the backend has a bookings endpoint. For now we only confirm.
    setConfirmation(form);
    setForm(EMPTY_FORM);
  }

  return (
    <section className="form-page">
      <h1>Book a study space</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Space
          <select name="space" value={form.space} onChange={handleChange}>
            <option value="">Choose a space</option>
            {SPACES.map((space) => (
              <option key={space} value={space}>
                {space}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input
            type="date"
            name="date"
            value={form.date}
            min={todayString()}
            onChange={handleChange}
          />
        </label>
        <label>
          Start time
          <input type="time" name="startTime" value={form.startTime} onChange={handleChange} />
        </label>
        <label>
          End time
          <input type="time" name="endTime" value={form.endTime} onChange={handleChange} />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit">Book space</button>
      </form>

      {confirmation && (
        <p className="form-success" role="status">
          Booking request for {confirmation.space} on {confirmation.date}, {confirmation.startTime}
          –{confirmation.endTime}, received.
        </p>
      )}
    </section>
  );
}