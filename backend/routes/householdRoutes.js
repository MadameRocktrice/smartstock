const express = require('express');
const router = express.Router();
const Household = require('../models/Household');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Location = require('../models/Location');
const ShoppingListItem = require('../models/ShoppingListItem');
const authMiddleware = require('../middleware/auth');
const validateObjectId = require('../middleware/validateObjectId');
const { sendServerError, sendClientError } = require('../utils/errorResponse');

router.use(authMiddleware);
router.param('id', validateObjectId);

// POST /api/households → neuen Haushalt erstellen
router.post('/', async (req, res) => {
  try {
    const newHousehold = new Household({
      name: req.body.name,
      owner: req.user.userId,
      members: [req.user.userId],
    });

    const savedHousehold = await newHousehold.save();

    await User.findByIdAndUpdate(req.user.userId, {
      $push: { households: savedHousehold._id },
    });

    // Default-Kategorien anlegen
    const defaultCategories = [
      'Obst & Gemüse',
      'Backwaren',
      'Milchprodukte',
      'Tiefkühlprodukte',
      'Getränke',
      'Haushalt',
      'Sonstiges',
    ];
    await Category.insertMany(
      defaultCategories.map((name) => ({ name, household: savedHousehold._id }))
    );

    // Default-Standorte anlegen
    const defaultLocations = [
      'Küche',
      'Kühlschrank',
      'Tiefkühler',
      'Vorratsschrank',
    ];
    await Location.insertMany(
      defaultLocations.map((name) => ({ name, household: savedHousehold._id }))
    );

    res.status(201).json(savedHousehold);
  } catch (error) {
    sendClientError(res, error);
  }
});

// POST /api/households/:id/invite → User per Email zum Haushalt hinzufügen
router.post('/:id/invite', async (req, res) => {
  try {
    const { email } = req.body;

    const household = await Household.findById(req.params.id);

    if (!household) {
      return res.status(404).json({ message: 'Haushalt nicht gefunden' });
    }

    if (!household.members.some((m) => m.equals(req.user.userId))) {
      return res.status(403).json({ message: 'Du bist kein Mitglied dieses Haushalts' });
    }

    const userToInvite = await User.findOne({ email });

    if (!userToInvite) {
      return res.status(404).json({ message: 'Kein User mit dieser Email gefunden' });
    }

    if (household.members.some((m) => m.equals(userToInvite._id))) {
      return res.status(400).json({ message: 'User ist bereits Mitglied' });
    }

    household.members.push(userToInvite._id);
    await household.save();

    userToInvite.households.push(household._id);
    await userToInvite.save();

    res.json({
      message: 'User erfolgreich hinzugefügt',
      household,
    });
  } catch (error) {
    sendServerError(res, error);
  }
});

// GET /api/households → alle Haushalte des eingeloggten Users
router.get('/', async (req, res) => {
  try {
    const households = await Household.find({
      members: req.user.userId,
    })
      .sort({ createdAt: 1 })
      .populate('members', 'username email')
      .populate('owner', 'username email');

    res.json(households);
  } catch (error) {
    sendServerError(res, error);
  }
});

// GET /api/households/:id → ein einzelner Haushalt
router.get('/:id', async (req, res) => {
  try {
    const household = await Household.findById(req.params.id)
      .populate('members', 'username email')
      .populate('owner', 'username email');

    if (!household) {
      return res.status(404).json({ message: 'Haushalt nicht gefunden' });
    }

    if (!household.members.some((m) => m._id.equals(req.user.userId))) {
      return res.status(403).json({ message: 'Du bist kein Mitglied dieses Haushalts' });
    }

    res.json(household);
  } catch (error) {
    sendServerError(res, error);
  }
});

// PUT /api/households/:id → Haushalt aktualisieren (nur Owner)
router.put('/:id', async (req, res) => {
  try {
    const household = await Household.findById(req.params.id);

    if (!household) {
      return res.status(404).json({ message: 'Haushalt nicht gefunden' });
    }

    if (!household.owner.equals(req.user.userId)) {
      return res.status(403).json({ message: 'Nur der Owner darf den Haushalt ändern' });
    }

    household.name = req.body.name || household.name;
    const updatedHousehold = await household.save();

    res.json(updatedHousehold);
  } catch (error) {
    sendClientError(res, error);
  }
});

// PUT /api/households/:id/note → Notiz aktualisieren (alle Mitglieder)
router.put('/:id/note', async (req, res) => {
  try {
    const household = await Household.findById(req.params.id);

    if (!household) {
      return res.status(404).json({ message: 'Haushalt nicht gefunden' });
    }

    // Alle MITGLIEDER (nicht nur Owner) dürfen die Notiz ändern
    if (!household.members.some((m) => m.equals(req.user.userId))) {
      return res.status(403).json({ message: 'Du bist kein Mitglied dieses Haushalts' });
    }

    household.note = req.body.note || '';
    const updatedHousehold = await household.save();

    // Live-Event: Notiz wurde aktualisiert
    req.io.to(`household_${household._id}`).emit('household:noteUpdated', {
      householdId: household._id,
      note: updatedHousehold.note,
    });

    res.json(updatedHousehold);
  } catch (error) {
    sendClientError(res, error);
  }
});

// DELETE /api/households/:id → Haushalt löschen (nur Owner)
router.delete('/:id', async (req, res) => {
  try {
    const household = await Household.findById(req.params.id);

    if (!household) {
      return res.status(404).json({ message: 'Haushalt nicht gefunden' });
    }

    if (!household.owner.equals(req.user.userId)) {
      return res.status(403).json({ message: 'Nur der Owner darf den Haushalt löschen' });
    }

    const householdId = household._id;

    await Promise.all([
      Product.deleteMany({ household: householdId }),
      Category.deleteMany({ household: householdId }),
      Location.deleteMany({ household: householdId }),
      ShoppingListItem.deleteMany({ household: householdId }),
    ]);

    await User.updateMany(
      { _id: { $in: household.members } },
      { $pull: { households: householdId } }
    );

    await Household.findByIdAndDelete(req.params.id);

    res.json({ message: 'Haushalt gelöscht' });
  } catch (error) {
    sendServerError(res, error);
  }
});

// DELETE /api/households/:id/members/:userId → Owner entfernt Mitglied
router.delete('/:id/members/:userId', async (req, res) => {
  try {
    const household = await Household.findById(req.params.id);
    if (!household) {
      return res.status(404).json({ message: 'Haushalt nicht gefunden' });
    }

    // Nur Owner darf entfernen
    if (!household.owner.equals(req.user.userId)) {
      return res.status(403).json({ message: 'Nur der Owner darf Mitglieder entfernen' });
    }

    // Owner darf sich nicht selbst entfernen
    if (household.owner.equals(req.params.userId)) {
      return res.status(400).json({
        message: 'Owner kann sich nicht selbst entfernen. Lösche stattdessen den Haushalt.',
      });
    }

    // Aus Household.members entfernen
    household.members = household.members.filter((m) => !m.equals(req.params.userId));
    await household.save();

    // Aus User.households entfernen
    await User.findByIdAndUpdate(req.params.userId, {
      $pull: { households: household._id },
    });

    // Live-Event an alle im Raum
    req.io.to(`household_${household._id}`).emit('household:membersChanged', {
      householdId: household._id,
    });

    res.json({ message: 'Mitglied entfernt', household });
  } catch (error) {
    sendServerError(res, error);
  }
});

// POST /api/households/:id/leave → User tritt selbst aus
router.post('/:id/leave', async (req, res) => {
  try {
    const household = await Household.findById(req.params.id);
    if (!household) {
      return res.status(404).json({ message: 'Haushalt nicht gefunden' });
    }

    // Owner darf nicht austreten
    if (household.owner.equals(req.user.userId)) {
      return res.status(400).json({
        message: 'Als Owner kannst du nicht austreten. Lösche stattdessen den Haushalt.',
      });
    }

    // Muss Mitglied sein
    if (!household.members.some((m) => m.equals(req.user.userId))) {
      return res.status(403).json({ message: 'Du bist kein Mitglied dieses Haushalts' });
    }

    // Aus Household.members entfernen
    household.members = household.members.filter((m) => !m.equals(req.user.userId));
    await household.save();

    // Aus User.households entfernen
    await User.findByIdAndUpdate(req.user.userId, {
      $pull: { households: household._id },
    });

    // Live-Event an die Verbleibenden
    req.io.to(`household_${household._id}`).emit('household:membersChanged', {
      householdId: household._id,
    });

    res.json({ message: 'Haushalt verlassen' });
  } catch (error) {
    sendServerError(res, error);
  }
});

module.exports = router;
