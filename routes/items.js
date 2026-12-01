const express = require('express');
const router = express.Router();
const StudyItem = require('../models/StudyItem');
const requireAuth = require('../middleware/requireAuth');

// Anyone can read the planner, but changes require a signed-in account.
router.get('/', async function (req, res) {
  try {
    const items = await StudyItem.find();

    res.render('items/list', {
      title: 'My Study Planner',
      items: items,
      error: null
    });
  } catch (error) {
    console.log(error);

    res.status(500).render('items/list', {
      title: 'My Study Planner',
      items: [],
      error: 'Unable to load study items.'
    });
  }
});

// Show the form used to create a study item.
router.get('/new', requireAuth, function (req, res) {
  res.render('items/form', {
    title: 'Add a Study Item',
    item: {},
    error: null
  });
});

// Save a new study item to MongoDB.
router.post('/', requireAuth, async function (req, res) {
  try {
    const item = new StudyItem(req.body);
    await item.save();
    res.redirect('/items');
  } catch (error) {
    console.log(error);
    res.status(400).render('items/form', {
      title: 'Add a Study Item',
      item: req.body,
      error: 'Please check the required fields and try again.'
    });
  }
});

// Find one item and show its current values in the form.
router.get('/:id/edit', requireAuth, async function (req, res) {
  try {
    const item = await StudyItem.findById(req.params.id);

    if (!item) {
      return res.status(404).send('Study item not found.');
    }

    res.render('items/form', {
      title: 'Edit Study Item',
      item: item,
      error: null,
      formAction: '/items/' + item._id + '/edit'
    });
  } catch (error) {
    console.log(error);
    res.redirect('/items');
  }
});

// Save changes to an existing study item.
router.post('/:id/edit', requireAuth, async function (req, res) {
  try {
    const item = await StudyItem.findById(req.params.id);

    if (!item) {
      return res.status(404).send('Study item not found.');
    }

    item.type = req.body.type;
    item.course = req.body.course;
    item.title = req.body.title;
    item.dueDate = req.body.dueDate;
    item.status = req.body.status;
    item.notes = req.body.notes;

    await item.save();
    res.redirect('/items');
  } catch (error) {
    console.log(error);
    res.redirect('/items');
  }
});

// Remove one item after the form's confirmation prompt is accepted.
router.post('/:id/delete', requireAuth, async function (req, res) {
  try {
    const item = await StudyItem.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).send('Study item not found.');
    }

    res.redirect('/items');
  } catch (error) {
    console.log(error);
    res.redirect('/items');
  }
});

module.exports = router;
