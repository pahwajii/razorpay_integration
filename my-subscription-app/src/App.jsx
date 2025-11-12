// src/App.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { decodeJwt } from './utils'; // <-- Our new helper

// Import your components (we'll create these in a moment)
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';

// Define the API base URL
const API = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// --- THIS IS A *CRITICAL* PIECE OF "PRODUCTION" CODE ---
// This "interceptor" automatically adds the auth token to
// every API request *after* we've logged in.
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
// --------------------------------------------------------

function App() {
    // We use localStorage directly. No more mockStorage!
    const [token, setToken] = useState(localStorage.getItem('authToken'));
    const [user, setUser] = useState(decodeJwt(token));
    const [email, setEmail] = useState('');
    const [loadingAuth, setLoadingAuth] = useState(false);
    const [loadingPlanId, setLoadingPlanId] = useState(null);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [plans, setPlans] = useState([]);

    // Effect to fetch plans on load
    useEffect(() => {
        const fetchPlans = async () => {
            try {
                // Use the new 'API' instance
                const res = await API.get('/plans');
                setPlans(res.data);
            } catch (error) {
                console.error("Failed to fetch plans:", error);
                setMessage({ type: 'error', text: 'Could not load subscription plans. Is the backend server running?' });
            }
        };
        fetchPlans();
    }, []);

    // Effect to update user state when token changes
    useEffect(() => {
        const decodedUser = decodeJwt(token);
        setUser(decodedUser);
        if (token) {
            localStorage.setItem('authToken', token);
        } else {
            localStorage.removeItem('authToken');
        }
    }, [token]);

    // --- API Handlers (now using Axios) ---

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoadingAuth(true);
        setMessage({ type: '', text: '' });
        try {
            const res = await API.post('/auth/register-or-login', { email });
            setToken(res.data.token);
            setMessage({ type: 'success', text: 'Logged in successfully!' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || error.message });
        }
        setLoadingAuth(false);
    };

    const handleLogout = () => {
        setToken(null);
        setEmail('');
        setMessage({ type: '', text: '' });
        document.body.style.background = '#f3f4f6';
    };

    const handleSubscribe = async (planId) => {
        setLoadingPlanId(planId);
        setMessage({ type: '', text: '' });
        try {
            // 1. Create subscription on backend
            const res = await API.post('/subscriptions/create', { planId });
            const subData = res.data;

            // 2. Open Razorpay Checkout
            const options = {
                key: subData.razorpayKey,
                subscription_id: subData.subscription_id,
                name: 'My Web App',
                description: 'Subscription Activation',
                handler: (response) => handlePaymentSuccess(response, subData.subscription_id), // Pass sub_id
                prefill: {
                    email: user.email,
                },
                theme: {
                    color: '#3b82f6',
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', (response) => {
                console.error(response);
                setMessage({ type: 'error', text: `Payment Failed: ${response.error.description}` });
                setLoadingPlanId(null);
            });
            rzp.open();

        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || error.message });
            setLoadingPlanId(null);
        }
    };
    
    // Note: I modified this to pass the subscription_id from the handler
    const handlePaymentSuccess = async (response) => {
        setMessage({ type: 'info', text: 'Verifying payment...' });
        try {
            // We already have the auth token from the interceptor
            const res = await API.post('/subscriptions/verify', {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_signature: response.razorpay_signature,
            });

            setToken(res.data.token); // Set the new token with the updated role!
            setMessage({ type: 'success', text: 'Subscription Activated! Welcome!' });

        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || error.message });
        }
        setLoadingPlanId(null);
    };

    // --- Render Logic ---

    if (!user) {
        return (
            <AuthScreen
                email={email}
                setEmail={setEmail}
                handleAuth={handleAuth}
                loading={loadingAuth}
                message={message}
            />
        );
    }

    return (
        <Dashboard
            user={user}
            plans={plans}
            handleLogout={handleLogout}
            handleSubscribe={handleSubscribe}
            message={message}
            subscribingPlanId={loadingPlanId}
        />
    );
}

export default App;