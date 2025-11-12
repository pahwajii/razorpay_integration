// src/components/FeatureButton.jsx
import React from 'react';

// We will add the .btn-disabled, .btn-free, etc. classes to src/index.css
function FeatureButton({ name, enabled, tier = 'free', onClick = () => {} }) {
    let btnClass = 'w-full text-white font-medium py-3 px-4 rounded-md transition duration-150 ';
    
    if (!enabled) {
        btnClass += 'btn-disabled';
    } else if (tier === 'premium') {
        btnClass += 'btn-premium';
    } else if (tier === 'higher') {
        btnClass += 'btn-higher';
    } else {
         // Default to 'free' style
         btnClass += 'btn-free';
    }
    
    return (
        <button 
            disabled={!enabled} 
            className={btnClass}
            onClick={enabled ? onClick : () => {}}
        >
            {name}
            {!enabled && <span className="text-xs block opacity-80">(Requires Subscription)</span>}
        </button>
    );
}

export default FeatureButton;