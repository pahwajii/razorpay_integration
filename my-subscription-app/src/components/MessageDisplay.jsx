// src/components/MessageDisplay.jsx
import React from 'react';

function MessageDisplay({ message }) {
    if (!message.text) return null;
    
    const colors = {
        error: 'bg-red-100 border-red-400 text-red-700',
        success: 'bg-green-100 border-green-400 text-green-700',
        info: 'bg-blue-100 border-blue-400 text-blue-700',
    };

    return (
        <div className={`border ${colors[message.type] || 'bg-gray-100 border-gray-400 text-gray-700'} px-4 py-3 rounded-md relative mb-4`} role="alert">
            <span className="block sm:inline">{message.text}</span>
        </div>
    );
}

export default MessageDisplay;