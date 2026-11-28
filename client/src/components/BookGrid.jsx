import { useEffect, useState } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookGrid({ search, genreId }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ limit: '100' });
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);

    setLoading(true);
    setError(null);

    fetch(`${API_URL}/books?${params}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`The server returned an error (${res.status}).`);
        return res.json();
      })
      .then((json) => setBooks(json.data))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(
          err instanceof TypeError
            ? 'Could not reach the server. Is the API running?'
            : err.message,
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, genreId, attempt]);

  if (loading) return <p className="status" role="status">Loading books…</p>;

  if (error) {
    return (
      <div className="status status--error" role="alert">
        <p>{error}</p>
        <button type="button" onClick={() => setAttempt((n) => n + 1)}>
          Try again
        </button>
      </div>
    );
  }

  if (books.length === 0) {
    return <p className="status">No books match your search. Try a different word or genre.</p>;
  }

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}