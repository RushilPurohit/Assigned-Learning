import React from "react";
import "./SearchBar.css";

function SearchBar({searchTerm, setSearchTerm})
{
    return (
        <div className="search-container">
            <input 
            type="text"
            placeholder="Search by name or email, department, designation"
            value = {searchTerm}
            onChange={(e)=>setSearchTerm(e.target.value)}
            />
        </div>
    );
}

export default SearchBar;