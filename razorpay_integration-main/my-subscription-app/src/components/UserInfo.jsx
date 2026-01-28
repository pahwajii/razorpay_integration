// src/components/UserInfo.jsx
import React from 'react';

function UserInfo({ user }) {
    let statusText = '';
    let statusColor = '';

    switch(user.role) {
        case 'free':
            statusText = 'You are on the Free Plan.';
            statusColor = 'text-gray-600 bg-gray-100';
            break;
        case 'trial':
            const endDate = new Date(user.trialEnds).toLocaleDateString();
            statusText = `You are on a 7-Day Free Trial. Trial ends on ${endDate}.`;
            statusColor = 'text-blue-800 bg-blue-100';
            break;
        case 'premium_399':
            statusText = 'You are a Starter (₹399) subscriber. Thank you!';
            statusColor = 'text-green-800 bg-green-100';
            break;
         case 'premium_higher':
            statusText = 'You are a Pro (₹699) subscriber. Thank you!';
            statusColor = 'text-purple-800 bg-purple-100';
            break;
    }

    return (
        <div className={`p-4 rounded-lg mb-6 ${statusColor} font-medium`}>
            {statusText}
        </div>
    );
}

export default UserInfo;