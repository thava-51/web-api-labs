import express from 'express';
import Bed from './bedModel';
import Patient from '../patients/patientModel';
import asyncHandler from 'express-async-handler';

const router = express.Router(); // eslint-disable-line

// The ward size. Ten for now, per the requirement.
const BED_COUNT = 10;

// Create any beds the user is missing. Called before every read so a new
// user sees a full ward on their first visit without a separate seed script.
const ensureBeds = async (userId) => {
    const existing = await Bed.find({ userId }).select('number');
    const have = existing.map((bed) => bed.number);

    const missing = [];
    for (let number = 1; number <= BED_COUNT; number += 1) {
        if (!have.includes(number)) {
            missing.push({ number, patient: null, userId });
        }
    }

    if (missing.length) {
        await Bed.insertMany(missing);
    }
};

// Get all of the user's beds, with the occupant's details filled in
router.get('/', asyncHandler(async (req, res) => {
    await ensureBeds(req.user._id);
    const beds = await Bed.find({ userId: req.user._id })
        .sort({ number: 1 })
        .populate('patient', 'name dateOfBirth gender status');
    res.status(200).json(beds);
}));

// Allocate a patient to a bed
router.put('/:id/allocate', asyncHandler(async (req, res) => {
    const { patientId } = req.body;

    if (!patientId) {
        return res.status(400).json({ code: 400, msg: 'patientId is required' });
    }

    const bed = await Bed.findOne({ _id: req.params.id, userId: req.user._id });
    if (!bed) {
        return res.status(404).json({ code: 404, msg: 'Unable to find Bed' });
    }

    // Only the user's own patients can be admitted to their ward.
    const patient = await Patient.findOne({ _id: patientId, userId: req.user._id });
    if (!patient) {
        return res.status(404).json({ code: 404, msg: 'Unable to find Patient' });
    }

    if (bed.patient && String(bed.patient) !== patientId) {
        return res.status(409).json({ code: 409, msg: 'That bed is already occupied' });
    }

    // A patient can only be in one bed, so clear any bed they already hold
    // before putting them in this one.
    await Bed.updateMany(
        { userId: req.user._id, patient: patient._id },
        { patient: null }
    );

    bed.patient = patient._id;
    await bed.save();

    patient.status = 'Admitted';
    patient.updated_at = new Date();
    await patient.save();

    const populated = await bed.populate('patient', 'name dateOfBirth gender status');
    res.status(200).json(populated);
}));

// Discharge whoever is in a bed
router.put('/:id/free', asyncHandler(async (req, res) => {
    const bed = await Bed.findOne({ _id: req.params.id, userId: req.user._id });
    if (!bed) {
        return res.status(404).json({ code: 404, msg: 'Unable to find Bed' });
    }

    if (bed.patient) {
        await Patient.findOneAndUpdate(
            { _id: bed.patient, userId: req.user._id },
            { status: 'Not Admitted', updated_at: new Date() }
        );
        bed.patient = null;
        await bed.save();
    }

    res.status(200).json(bed);
}));

export default router;
