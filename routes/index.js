const express = require('express');
const router = express.Router();

// Display the UniTrack splash page.
router.get('/', function (req, res) {
  res.render('index', { title: 'UniTrack' });
});

module.exports = router;
