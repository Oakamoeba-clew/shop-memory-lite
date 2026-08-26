const appJson = require('./app.json');

module.exports = {
  expo: {
    ...appJson.expo,
    experiments: {
      ...appJson.expo.experiments,
      ...(process.env.GITHUB_PAGES === '1' ? { baseUrl: '/shop-memory-lite' } : {}),
    },
  },
};
