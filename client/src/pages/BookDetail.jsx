import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setBook(null);

    fetch(`${API_URL}/books/${id}`, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) throw new Error('This book could not be found.');
        if (!res.ok) throw new Error(`The server returned an error (${res.status}).`);
        return res.json();
      })
      .then(setBook)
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
  }, [id]);

  return (
    <section>
      <Link to="/" className="back-link">← Back to all books</Link>

      {loading && <p className="status" role="status">Loading book…</p>}
      {error && <p className="status status--error" role="alert">{error}</p>}

      {book && (
        <article className="book-detail">
          <h1>{book.title}</h1>
          <p className="book-card__author">by {book.author}</p>
          <dl>
            <dt>Genre</dt>
            <dd>{book.genre ? book.genre.name : 'Not specified'}</dd>
            <dt>ISBN</dt>
            <dd>{book.isbn}</dd>
            <dt>Published</dt>
            <dd>{book.publishedYear ?? 'Unknown'}</dd>
            <dt>Copies</dt>
            <dd>{book.totalCopies}</dd>
          </dl>
        </article>
      )}
    </section>
  );
}