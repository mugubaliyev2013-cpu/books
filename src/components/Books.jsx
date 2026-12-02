import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import Loader from "./Loader";

const Books = () => {
  const [books, setBooks] = useState(() => {
    try {
      const saved = localStorage.getItem("data");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("all");
  const [languages, setLanguages] = useState("all");
  const searchRef = useRef(null);

  useEffect(() => {
    const getBooks = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          "https://openlibrary.org/search.json?q=harry+potter&limit=100"
        );
        
        const data = response.data;
        setBooks(data.docs);
        localStorage.setItem("data", JSON.stringify(data.docs));
      } catch (err) {
        setError(err.message);
        console.log(err.message);
      } finally {
        setLoading(false);
      }
    };
    getBooks();
  }, []);

  if (loading) {
    return <Loader />;
  }

  if (error && books.length === 0) {
    return <p className="text-center mt-10 text-red-500">Error: {error}</p>;
  }

  const changeLanguages = [];
  books.forEach((book) => {
    book.language?.forEach((lang) => {
      if (!changeLanguages.includes(lang)) {
        changeLanguages.push(lang);
      }
    });
  });

  const sortedBooks = books
    .filter((book) =>
      book.title?.toLowerCase().trim().includes(search.toLowerCase().trim())
    )
    .filter((book) => languages === "all" || book.language?.includes(languages))
    .sort((a, b) => {
      if (sort === "inc") {
        return (a.first_publish_year || 0) - (b.first_publish_year || 0);
      }
      if (sort === "dec") {
        return (b.first_publish_year || 0) - (a.first_publish_year || 0);
      }
      return 0; 
    });

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchRef.current.value);
  };

  return (
    <div className="books-page">
      <div className="matrix-page-background" aria-hidden="true">
        {Array.from({ length: 70 }, (_, column) => (
          <span className="matrix-page-column" key={column}>
            アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミメモヤユヨラワABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789
          </span>
        ))}
      </div>
      <div className="container mx-auto">
      <form
        onSubmit={handleSearch}
        className="flex flex-wrap items-center justify-around p-10 gap-4"
      >
        <div className="flex items-center gap-x-4">
          <input
            ref={searchRef}
            type="text"
            className="border border-blue-500 outline-none py-2 px-4 rounded-xl border-2"
            placeholder="Search book..."
          />
          <button
            type="submit"
            className="bg-blue-500 px-4 py-2 rounded-xl text-white cursor-pointer"
          >
            Search...
          </button>
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="border border-blue-500 py-2 px-4 rounded-xl outline-none border-2"
        >
          <option value="all">Sort by Year (Default)</option>
          <option value="inc">Year Sort ⬆️</option>
          <option value="dec">Year Sort ⬇️</option>
        </select>

        <select
          value={languages}
          onChange={(e) => setLanguages(e.target.value)}
          className="border border-blue-500 py-2 px-4 rounded-xl outline-none border-2"
        >
          <option value="all">ALL LANGUAGES</option>
          {changeLanguages.map((lang, i) => (
            <option key={i} value={lang}>
              {lang.toUpperCase()}
            </option>
          ))}
        </select>
      </form>

      <div className="books flex items-center justify-center flex-wrap gap-4">
        {sortedBooks.map((book, i) => {
          const id = book.key?.split("/").pop();

          return (
            <Link key={i} to={`/books/${id}`}>
              <BookCard>
                <div className="card">
                  <div className="content">
                    <div className="front">
                      {book.cover_i ? (
                        <img
                          src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                          alt={book.title}
                        />
                      ) : (
                        <div className="no-cover">No Cover</div>
                      )}
                      <div className="front-title">{book.title}</div>
                    </div>
                    <div className="back">
                      <span className="badge">BOOK DETAILS</span>
                      <h2>{book.title}</h2>
                      <p>Author:{book.author_name?.join(", ") || "Unknown"}</p>
                      <p>Year: {book.first_publish_year || "Unknown"}</p>
                      <p>Rating:{book.ratings_average ? `${book.ratings_average.toFixed(1)} / 5` : "No rating"}</p>
                      <p>Language: {book.language?.map((lang) => lang.toUpperCase()).join(", ") || "Unknown"}</p>
                      <p>Editions:{book.edition_count || "Unknown"}</p>
                    </div>
                  </div>
                </div>
              </BookCard>
            </Link>
          );
        })}
      </div>
      </div>
    </div>
  );
};

const BookCard = styled.div`
  .card {
    width: 260px;
    height: 360px;
    perspective: 1000px;
  }

  .content {
    width: 100%;
    height: 100%;
    position: relative;
    transform-style: preserve-3d;
    transition: transform 600ms ease;
    border-radius: 12px;
    box-shadow: 0 5px 18px #00000025;
  }

  .card:hover .content {
    transform: rotateY(180deg);
  }

  .front, .back {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: 12px;
    overflow: hidden;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }

  .front {
    background: #151515;
    color: white;
  }

  .front img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .no-cover {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #666;
    background: #eee;
  }

  .front-title {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 12px 9px;
    color: white;
    font-weight: 700;
    font-size: 14px;
    background: linear-gradient(transparent, #000000dd);
  }

  .back {
    box-sizing: border-box;
    padding: 22px;
    background: linear-gradient(145deg, #101b25, #071018);
    color: white;
    transform: rotateY(180deg);
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 13px;
    border: 1px solid #20c99755;
  }

  .back .badge {
    align-self: flex-start;
    padding: 4px 9px;
    border-radius: 20px;
    background: #20c997;
    color: #10251f;
    font-size: 9px;
    font-weight: 700;
  }

  .back h2 {
    font-size: 19px;
    line-height: 1.3;
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .back p {
    font-size: 14px;
    line-height: 1.4;
    color: #e5e7eb;
    overflow-wrap: anywhere;
  }

  .back p b {
    color: #20c997;
  }

  @media (max-width: 480px) {
    .card {
      width: 230px;
      height: 330px;
    }
  }
`;

export default Books;