import React from 'react';

const categories = [
    { queryName: 'Trending', displayName: 'Tranding', iconClass: 'fa-solid fa-fire' },
    { queryName: 'Rooms', displayName: 'Room', iconClass: 'fa-solid fa-bed' },
    { queryName: 'Iconic cities', displayName: 'Iconic cities', iconClass: 'fa-solid fa-mountain-city' },
    { queryName: 'Mountains', displayName: 'Mountains', iconClass: 'fa-solid fa-mountain' },
    { queryName: 'Castles', displayName: 'castels', iconClass: 'fa-brands fa-fort-awesome' },
    { queryName: 'Amazing pools', displayName: 'Amazing pools', iconClass: 'fa-solid fa-person-swimming' },
    { queryName: 'Camping', displayName: 'Camping', iconClass: 'fa-solid fa-campground' },
    { queryName: 'Farms', displayName: 'farms', iconClass: 'fa-solid fa-tractor' },
    { queryName: 'Arctic', displayName: 'arctic', iconClass: 'fa-solid fa-snowflake' },
    { queryName: 'Domes', displayName: 'Domes', iconClass: 'fa-solid fa-igloo' },
    { queryName: 'Boats', displayName: 'Boats', iconClass: 'fa-solid fa-ship' }
];

export default function CategoryFilters({ activeCategory, onSelectCategory, displayTaxes, setDisplayTaxes }) {
    return (
        <div id="filters" className="d-flex align-items-center flex-wrap">
            {categories.map((cat) => {
                const isActive = activeCategory === cat.queryName;
                return (
                    <div 
                        key={cat.queryName} 
                        className={`filter ${isActive ? 'active-filter' : ''}`}
                        onClick={() => onSelectCategory(isActive ? null : cat.queryName)}
                    >
                        <div>
                            <i className={cat.iconClass}></i>
                        </div>
                        <p>{cat.displayName}</p>
                    </div>
                );
            })}
            
            <div className="tax-toggle">
                <div className="form-check-reverse form-switch">
                    <input 
                        className="form-check-input" 
                        type="checkbox" 
                        role="switch" 
                        id="switchCheckDefault"
                        checked={displayTaxes}
                        onChange={(e) => setDisplayTaxes(e.target.checked)}
                        style={{ cursor: 'pointer' }}
                    />
                    <label className="form-check-label" htmlFor="switchCheckDefault" style={{ cursor: 'pointer' }}>
                        Display total after taxes
                    </label>
                </div>
            </div>
        </div>
    );
}
