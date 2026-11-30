import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookCard({ book }) {
  const { addBook, removeBook, isInList } = useReadingList();
  const saved = isInList(book.id);

  function toggleSaved() {
    if (saved) {
      removeBook(book.id);
    } else {
      addBook({ id: book.id, title: book.title, author: book.author });
    }
  }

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
      <button type="button" className="book-card__action" onClick={toggleSaved}>
        {saved ? 'Remove from reading list' : 'Add to reading list'}
      </button>
    </article>
  );
}