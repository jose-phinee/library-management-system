import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <h2 className="book-card__title">
        <Link to={`/books/${book.id}`}>{book.title}</Link>
      </h2>
      <p className="book-card__author">by {book.author}</p>
      <p className="book-card__meta">
        {book.genre && <span className="tag">{book.genre.name}</span>}
        {book.publishedYear && <span>{book.publishedYear}</span>}
      </p>
    </article>
  );
}