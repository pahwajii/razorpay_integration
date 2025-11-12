// src/components/Dashboard.jsx
import React from 'react';
import UserInfo from './UserInfo';
import MessageDisplay from './MessageDisplay';
import FeatureButton from './FeatureButton';
import PlanCard from './PlanCard';

// Note: Your custom button styles are now in src/index.css
// because Tailwind is set up. We'll add them there.
// For now, this component will just work.

function Dashboard({ user, plans, handleLogout, handleSubscribe, message, subscribingPlanId }) {
    const access = {
        free: ['free'],
        trial: ['free', 'premium_399'],
        premium_399: ['free', 'premium_399'],
        premium_higher: ['free', 'premium_399', 'premium_higher'],
    };
    const userAccess = access[user.role] || [];
    
    const canUsePremium = userAccess.includes('premium_399');
    const canUseHigher = userAccess.includes('premium_higher');

    const handleFeatureClick = (featureName) => {
        document.body.style.background = ''; // Clear existing gradient
        
        switch(featureName) {
            case 'Free Feature 1':
                document.body.style.backgroundColor = '#fca5a5'; // Tailwind red-300
                break;
            case 'Free Feature 2':
                document.body.style.backgroundColor = '#fdba74'; // Tailwind orange-300
                break;
            case 'Premium Feature 3':
                document.body.style.backgroundColor = '#86efac'; // Tailwind green-300
                break;
            case 'Premium Feature 4':
                document.body.style.backgroundColor = '#67e8f9'; // Tailwind cyan-300
                break;
            case 'Premium Feature 5':
                document.body.style.backgroundColor = '#c4b5fd'; // Tailwind violet-300
                break;
            case 'Pro Feature 6':
                document.body.style.background = 'linear-gradient(to right, #a855f7, #3b82f6)';
                break;
            case 'Reset':
                document.body.style.background = '#f3f4f6'; // Back to default gray-100
                break;
            default:
                document.body.style.background = '#f3f4f6';
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-5xl">
            <header className="flex justify-between items-center mb-6 pb-4 border-b">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">My App Dashboard</h1>
                    <p className="text-gray-600">Welcome, {user.email}</p>
                </div>
                <button
                    onClick={handleLogout}
                    className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-md transition duration-150"
                >
                    Logout
                </button>
            </header>

            <UserInfo user={user} />
            <MessageDisplay message={message} />
            
            {/* Feature Buttons */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-gray-700">App Features</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Free Buttons */}
                    <FeatureButton name="Free Feature 1" enabled={true} tier="free" onClick={() => handleFeatureClick("Free Feature 1")} />
                    <FeatureButton name="Free Feature 2" enabled={true} tier="free" onClick={() => handleFeatureClick("Free Feature 2")} />
                    
                    {/* Premium Buttons (₹399 / Trial) */}
                    <FeatureButton name="Premium Feature 3" enabled={canUsePremium} tier="premium" onClick={() => handleFeatureClick("Premium Feature 3")} />
                    <FeatureButton name="Premium Feature 4" enabled={canUsePremium} tier="premium" onClick={() => handleFeatureClick("Premium Feature 4")} />
                    <FeatureButton name="Premium Feature 5" enabled={canUsePremium} tier="premium" onClick={() => handleFeatureClick("Premium Feature 5")} />

                    {/* Higher Plan Button (₹699) */}
                    <FeatureButton name="Pro Feature 6" enabled={canUseHigher} tier="higher" onClick={() => handleFeatureClick("Pro Feature 6")} />
                    
                    {/* NEW: Reset Button */}
                    <FeatureButton name="Reset Background" enabled={true} tier="free" onClick={() => handleFeatureClick("Reset")} />
                </div>
            </div>

            {/* Subscription Plans */}
            {user.role !== 'premium_higher' && (
                 <div className="bg-white p-6 rounded-lg shadow-md">
                     <h2 className="text-2xl font-semibold mb-4 text-gray-700">Subscription Plans</h2>
                     <div className="grid md:grid-cols-2 gap-6">
                         {plans.map((plan) => (
                             <PlanCard
                                 key={plan.id}
                                 plan={plan}
                                 isCurrent={user.role === plan.role}
                                 onSubscribe={() => handleSubscribe(plan.id)}
                                 loading={subscribingPlanId === plan.id}
                             />
                         ))}
                     </div>
                 </div>
            )}
        </div>
    );
}

export default Dashboard;