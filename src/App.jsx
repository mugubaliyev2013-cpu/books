import React from "react";
import Books from "./components/Books";
import { Route, Routes } from "react-router-dom";
import DetailPage from "./pages/DetailPage";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Books />} />
      <Route path="/books/:id" element={<DetailPage />} />
    </Routes>
  );
};

export default App;
