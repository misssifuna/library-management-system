import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const STORAGE_KEY = 'library_reading_list';
const ReadingListContext = createContext(null);

function readInitialList() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      return state.some((book) => String(book.id) === String(action.payload.id))
        ? state : [...state, action.payload];
    case 'REMOVE_BOOK':
      return state.filter((book) => String(book.id) !== String(action.payload));
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, undefined, readInitialList);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList)); } catch {
      // Keep the in-memory reading list available if storage is unavailable.
    }
  }, [readingList]);

  const value = useMemo(() => ({
    readingList,
    addBook: (book) => dispatch({ type: 'ADD_BOOK', payload: book }),
    removeBook: (bookId) => dispatch({ type: 'REMOVE_BOOK', payload: bookId }),
    clearList: () => dispatch({ type: 'CLEAR_LIST' }),
  }), [readingList]);

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) throw new Error('useReadingList must be used within a ReadingListProvider.');
  return context;
}
