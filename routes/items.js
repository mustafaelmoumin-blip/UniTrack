const express = require('express');
const router = express.Router();
const StudyItem = require('../models/StudyItem');

// Read all study items and display them in the planner.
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

router.get('/new', function (req, res) {
  res.render('items/form', {
    title: 'Add a Study Item',
    item: {},
    error: null
  });
});

router.post('/', async function (req, res) {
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

router.get('/new', function (req, res) {
  res.render('items/form', {
    title: 'Add a Study Item',
    item: {},
    error: null
  });
});

router.post('/', async function (req, res) {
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
router.get('/new', function (req, res) {
  res.render('items/form', {
    title: 'Add a Study Item',
    item: {},
    error: null
  });
});

router.get('/:id/edit', async function (req, res) {
  try {
    const item = await StudyItem.findById(req.params.id);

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

router.post('/:id/edit', async function (req, res) {
  try {
    const item = await StudyItem.findById(req.params.id);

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

router.post('/:id/delete', async function (req, res) {
  try {
    await StudyItem.findByIdAndDelete(req.params.id);
    res.redirect('/items');
  } catch (error) {
    console.log(error);
    res.redirect('/items');
  }
});

module.exports = router;