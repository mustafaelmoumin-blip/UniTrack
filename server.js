require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const port = process.env.PORT || 3000;

connectDB()
  .then(function () {
    app.listen(port, function () {
      console.log('UniTrack is running on port ' + port);
    });
  })
  .catch(function (error) {
    console.error('Unable to start UniTrack:', error.message);
    process.exit(1);
  });
