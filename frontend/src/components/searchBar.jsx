/**
 * 
 * This component provides the primary search bar for the application
 * It manages its own local state for the input value and handles form submission
 * 
 */

import { useState } from "react";

export default function SearchBar({ onSearch, disabled }) {
  /** @state value - The current text in the search input field */
  const [value, setValue] = useState("");

  /**
   * Handles form submission
   * 
   * Cleans default form behavior, trims whitespace from the query, and calls the onSearch callback if the query is non-empty.
   * 
   */
  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed) onSearch(trimmed);
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search a movie title, director, or actor..."
        disabled={disabled}
        className="search-input"
      />
      <button 
        type="submit" 
        className="search-button" 
        disabled={disabled}
      >
        {disabled ? "Searching..." : "Search"}
      </button>
    </form>
  );
}