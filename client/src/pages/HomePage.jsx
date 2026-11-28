import { useEffect, useState } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/genres`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then(setGenres)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <section>
      <h1>Browse books</h1>
      <div className="controls">
        <SearchBar onSearch={setSearch} />
        <label>
          <span className="visually-hidden">Filter by genre</span>
          <select value={genreId} onChange={(e) => setGenreId(e.target.value)}>
            <option value="">All genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <BookGrid search={search} genreId={genreId} />
    </section>
  );
}

