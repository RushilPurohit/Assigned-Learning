import './SearchBar.css'

function SearchBar({ searchTerm, setSearchTerm }) {
  return (
    <label className="search-container">
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input
        type="search"
        placeholder="Search by name, email, department, Location or designation"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        aria-label="Search employees"
      />
    </label>
  )
}

export default SearchBar
