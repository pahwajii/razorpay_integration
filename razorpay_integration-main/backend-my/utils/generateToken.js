// /backend/utils/generateToken.js
import jwt from 'jsonwebtoken';

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      trialEnds: user.trialEnds,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

export default generateToken;