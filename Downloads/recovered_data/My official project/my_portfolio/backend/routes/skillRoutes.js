const express = require('express');
const router = express.Router();
const Skill = require('../models/Skill');

// Get all skill categories
router.get('/', async (req, res) => {
  try {
    const skills = await Skill.find().sort({ order: 1 });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single skill category
router.get('/:id', async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) {
      return res.status(404).json({ message: 'Skill category not found' });
    }
    res.json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create skill category
router.post('/', async (req, res) => {
  try {
    const { category, skills, order } = req.body;
    
    const skillCategory = new Skill({
      category,
      skills,
      order: order || 0
    });

    const savedSkill = await skillCategory.save();
    res.status(201).json(savedSkill);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update skill category
router.put('/:id', async (req, res) => {
  try {
    const { category, skills, order } = req.body;
    
    const skill = await Skill.findByIdAndUpdate(
      req.params.id,
      { category, skills, order },
      { new: true }
    );

    if (!skill) {
      return res.status(404).json({ message: 'Skill category not found' });
    }
    res.json(skill);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete skill category
router.delete('/:id', async (req, res) => {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);
    if (!skill) {
      return res.status(404).json({ message: 'Skill category not found' });
    }
    res.json({ message: 'Skill category deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add skill to category
router.post('/:id/skill', async (req, res) => {
  try {
    const { name, icon, percentage } = req.body;
    
    const skillCategory = await Skill.findById(req.params.id);
    if (!skillCategory) {
      return res.status(404).json({ message: 'Skill category not found' });
    }

    skillCategory.skills.push({ name, icon, percentage });
    await skillCategory.save();
    
    res.json(skillCategory);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update skill in category
router.put('/:categoryId/skill/:skillId', async (req, res) => {
  try {
    const { name, icon, percentage } = req.body;
    
    const skillCategory = await Skill.findById(req.params.categoryId);
    if (!skillCategory) {
      return res.status(404).json({ message: 'Skill category not found' });
    }

    const skill = skillCategory.skills.id(req.params.skillId);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    skill.name = name;
    skill.icon = icon;
    skill.percentage = percentage;
    await skillCategory.save();
    
    res.json(skillCategory);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete skill from category
router.delete('/:categoryId/skill/:skillId', async (req, res) => {
  try {
    const skillCategory = await Skill.findById(req.params.categoryId);
    if (!skillCategory) {
      return res.status(404).json({ message: 'Skill category not found' });
    }

    skillCategory.skills = skillCategory.skills.filter(
      skill => skill._id.toString() !== req.params.skillId
    );
    await skillCategory.save();
    
    res.json({ message: 'Skill deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
