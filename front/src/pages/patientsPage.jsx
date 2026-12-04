import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import Grid from '@mui/material/Grid';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Patient from '../components/Patient';
import AddPatientForm from '../components/PatientForm';
import { getPatients, addPatient, deletePatient, getBeds } from '../api/tasky-api';

const EMPTY_FORM = { name: '', dateOfBirth: '', gender: '' };

function PatientsPage() {
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [bedsByPatient, setBedsByPatient] = useState({});
    const [formState, setFormState] = useState(EMPTY_FORM);
    const [error, setError] = useState('');

    // Patients are loaded with the beds so each card can show which bed,
    // if any, that patient is currently in.
    const load = useCallback(async () => {
        try {
            const [patientList, bedList] = await Promise.all([getPatients(), getBeds()]);

            setPatients(Array.isArray(patientList) ? patientList : []);

            const map = {};
            if (Array.isArray(bedList)) {
                bedList.forEach((bed) => {
                    if (bed.patient) map[bed.patient._id] = bed.number;
                });
            }
            setBedsByPatient(map);
            setError('');
        } catch (err) {
            console.error(err);
            setPatients([]);
            setError('Could not load patients. Is the API running?');
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const formChangeHandler = (event) => {
        const { name, value } = event.target;
        setFormState((previous) => ({ ...previous, [name]: value }));
    };

    const formSubmitHandler = async (event) => {
        event.preventDefault();
        try {
            const created = await addPatient(formState);
            if (!created || !created._id) {
                setError('The patient could not be saved. Check the details and try again.');
                return;
            }
            setPatients((previous) => [...previous, created]);
            setFormState(EMPTY_FORM);
            setError('');
        } catch (err) {
            console.error(err);
            setError('The patient could not be saved.');
        }
    };

    const deleteHandler = async (id) => {
        try {
            await deletePatient(id);
            setPatients((previous) => previous.filter((patient) => patient._id !== id));
            setBedsByPatient((previous) => {
                const next = { ...previous };
                delete next[id];
                return next;
            });
        } catch (err) {
            console.error(err);
            setError('The patient could not be deleted.');
        }
    };

    return (
        <>
            <Container maxWidth="md" component="main">
                <Typography variant="h4" align="center" sx={{ mb: 3 }}>
                    Patients
                </Typography>

                {error ? (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                ) : null}

                {patients.length === 0 && !error ? (
                    <Typography align="center" sx={{ mb: 3 }}>
                        No patients yet. Add one below.
                    </Typography>
                ) : null}

                <Grid container spacing={5} sx={{ justifyContent: 'center' }}>
                    {patients.map((patient) => (
                        <Patient
                            key={patient._id}
                            patient={{ ...patient, bedNumber: bedsByPatient[patient._id] }}
                            deletePatient={() => deleteHandler(patient._id)}
                            allocate={() => navigate('/beds')}
                        />
                    ))}
                </Grid>
            </Container>

            <Container
                component="footer"
                sx={{
                    borderTop: (theme) => `1px solid ${theme.palette.divider}`,
                    my: 6,
                    py: 6,
                }}
            >
                <Grid container sx={{ justifyContent: 'center' }}>
                    <AddPatientForm
                        values={formState}
                        submit={formSubmitHandler}
                        change={formChangeHandler}
                    />
                </Grid>
            </Container>
        </>
    );
}

export default PatientsPage;
