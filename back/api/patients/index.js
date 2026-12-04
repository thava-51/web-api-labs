import express from 'express';
import Patient from './patientModel';
import Bed from '../beds/bedModel';
import asyncHandler from 'express-async-handler';

const router = express.Router(); // eslint-disable-line

// Get the logged in user's patients
router.get('/', asyncHandler(async (req, res) => {
    const patients = await Patient.find({ userId: req.user._id });
    res.status(200).json(patients);
}));

// Get one patient
router.get('/:id', asyncHandler(async (req, res) => {
    const patient = await Patient.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });
    if (!patient) {
        return res.status(404).json({ code: 404, msg: 'Unable to find Patient' });
    }
    res.status(200).json(patient);
}));

// Create a patient
router.post('/', asyncHandler(async (req, res) => {
    const newPatient = req.body;
    newPatient.userId = req.user._id;
    newPatient.created_at = new Date();
    // The bed page is the only place allocation happens, so a new patient
    // always starts out of bed.
    newPatient.status = 'Not Admitted';
    const patient = await Patient(newPatient).save();
    res.status(201).json(patient);
}));

// Update a patient
router.put('/:id', asyncHandler(async (req, res) => {
    if (req.body._id) delete req.body._id;
    // Never let a client reassign a patient to another user.
    if (req.body.userId) delete req.body.userId;
    req.body.updated_at = new Date();

    const patient = await Patient.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id },
        req.body,
        { new: true, runValidators: true }
    );

    if (!patient) {
        return res.status(404).json({ code: 404, msg: 'Unable to find Patient' });
    }

    // If the patient has just been marked "Not Admitted", they can no longer
    // be holding a bed, so empty whichever bed they were in.
    if (patient.status === 'Not Admitted') {
        await Bed.updateMany({ patient: patient._id }, { patient: null });
    }

    res.status(200).json(patient);
}));

// Delete a patient
router.delete('/:id', asyncHandler(async (req, res) => {
    const result = await Patient.deleteOne({
        _id: req.params.id,
        userId: req.user._id,
    });

    if (!result.deletedCount) {
        return res.status(404).json({ code: 404, msg: 'Unable to find Patient' });
    }

    // Free the bed so the ward does not keep a reference to a patient
    // that no longer exists.
    await Bed.updateMany({ patient: req.params.id }, { patient: null });

    res.status(204).json();
}));

export default router;
