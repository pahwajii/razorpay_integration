import React from 'react';
import MessageDisplay from './MessageDisplay'; // <-- We can import components!

function AuthScreen({ email, setEmail, handleAuth, loading, message }) {
    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
                <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">Welcome</h1>
                <form onSubmit={handleAuth}>
                    <div className="mb-4">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                            Email Address
                        </label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <MessageDisplay message={message} />
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full text-white font-medium py-2 px-4 rounded-md transition duration-150 ${
                            loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                        }`}
                    >
                        {loading ? 'Loading...' : 'Sign Up / Login'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AuthScreen; // <-- The all-important export line