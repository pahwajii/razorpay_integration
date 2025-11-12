// src/components/PlanCard.jsx
import React from 'react';

function PlanCard({ plan, isCurrent, onSubscribe, loading }) {
    return (
        <div className="border border-gray-200 rounded-lg p-6 flex flex-col justify-between shadow-sm">
            <div>
                <h3 className="text-xl font-bold text-blue-600">{plan.name}</h3>
                <p className="text-3xl font-bold text-gray-900 my-2">
                    ₹{plan.amount / 100}
                    <span className="text-base font-normal text-gray-500"> / month</span>
                </p>
                <p className="text-gray-600 mb-4">
                    {plan.role === 'premium_399' 
                        ? 'Unlocks Premium Features 3, 4, and 5.' 
                        : 'Unlocks all features, including Pro Feature 6.'
                    }
                </p>
            </div>
            <button
                onClick={onSubscribe}
                disabled={loading || isCurrent}
                className={`w-full text-white font-medium py-2 px-4 rounded-md transition duration-150 ${
                    isCurrent
                        ? 'bg-green-500 cursor-default'
                        : loading
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700'
                }`}
            >
                {isCurrent ? 'Current Plan' : (loading ? 'Processing...' : 'Subscribe Now')}
            </button>
        </div>
    );
}

export default PlanCard;