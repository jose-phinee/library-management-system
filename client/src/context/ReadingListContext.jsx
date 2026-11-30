import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const STORAGE_KEY = 'readingList';

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.some((book) => book.id === action.book.id)) return state;
      return [...state, action.book];
    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.id);
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

function loadList() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, undefined, loadList);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    } catch {
      // storage unavailable (private mode, quota): the list still works in memory
    }
  }, [readingList]);

  const value = useMemo(
    () => ({
      readingList,
      count: readingList.length,
      addBook: (book) => dispatch({ type: 'ADD_BOOK', book }),
      removeBook: (id) => dispatch({ type: 'REMOVE_BOOK', id }),
      clearList: () => dispatch({ type: 'CLEAR_LIST' }),
      isInList: (id) => readingList.some((book) => book.id === id),
    }),
    [readingList],
  );

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used inside <ReadingListProvider>');
  }
  return context;
}