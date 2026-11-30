import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();

  return (
    <section>
      <h1>My reading list</h1>

      {readingList.length === 0 ? (
        <p className="status">
          Your reading list is empty. <Link to="/">Browse books</Link> to add some.
        </p>
      ) : (
        <>
          <ul className="reading-list">
            {readingList.map((book) => (
              <li key={book.id}>
                <span>
                  <Link to={`/books/${book.id}`}>{book.title}</Link> by {book.author}
                </span>
                <button type="button" onClick={() => removeBook(book.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={clearList}>Clear list</button>
        </>
      )}
    </section>
  );
}