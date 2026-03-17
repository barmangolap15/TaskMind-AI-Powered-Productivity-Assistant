require('dotenv').config();

module.exports = ({ config }) => {
  return {
    ...config,
    extra: {
      ...(config.extra || {}),
      GROQ_API_KEY: process.env.GROQ_API_KEY,
      GROQ_API_URL: process.env.GROQ_API_URL,
    },
  };
};
