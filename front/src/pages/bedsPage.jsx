import { useState, useEffect, useCallback } from 'react';
import Grid from '@mui/material/Grid';
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import { getBeds, getPatients, allocateBed, freeBed } from '../api/tasky-api';
import { formatDob } from '../util';

function BedsPage() {
    const [beds, setBeds] = useState([]);
    const [patients, setPatients] = useState([]);
    // Which patient is picked in each empty bed's dropdown, keyed by bed id.
    const [selection, setSelection] = useState({});
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        try {
            const [bedList, patientList] = await Promise.all([getBeds(), getPatients()]);
            setBeds(Array.isArray(bedList) ? bedList : []);
            setPatients(Array.isArray(patientList) ? patientList : []);
            setError('');
        } catch (err) {
            console.error(err);
            setBeds([]);
            setPatients([]);
            setError('Could not load the ward. Is the API running?');
        }
    }, []);

    useEffect(() => {
        let active = true;
        // The state updates happen inside load(), after its awaits, so they
        // never run during this effect's own render pass.
        const run = async () => {
            if (active) await load();
        };
        run();
        return () => {
            active = false;
        };
    }, [load]);

    // A patient already in a bed must not appear in another bed's dropdown.
    const occupiedIds = beds.filter((bed) => bed.patient).map((bed) => bed.patient._id);
    const availablePatients = patients.filter(
        (patient) => !occupiedIds.includes(patient._id)
    );

    const allocateHandler = async (bedId) => {
        const patientId = selection[bedId];
        if (!patientId) {
            setError('Choose a patient before allocating the bed.');
            return;
        }
        try {
            const result = await allocateBed(bedId, patientId);
            if (result && result.code) {
                setError(result.msg || 'The bed could not be allocated.');
                return;
            }
            setSelection((previous) => ({ ...previous, [bedId]: '' }));
            // Reload so both the ward and the patient statuses reflect the change.
            await load();
        } catch (err) {
            console.error(err);
            setError('The bed could not be allocated.');
        }
    };

    const freeHandler = async (bedId) => {
        try {
            const result = await freeBed(bedId);
            if (result && result.code) {
                setError(result.msg || 'The bed could not be freed.');
                return;
            }
            await load();
        } catch (err) {
            console.error(err);
            setError('The bed could not be freed.');
        }
    };

    return (
        <Container maxWidth="lg" component="main">
            <Typography variant="h4" align="center" sx={{ mb: 1 }}>
                Ward Beds
            </Typography>
            <Typography align="center" sx={{ mb: 3 }}>
                {occupiedIds.length} of {beds.length} beds occupied
            </Typography>

            {error ? (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                    {error}
                </Alert>
            ) : null}

            <Grid container spacing={4} sx={{ justifyContent: 'center' }}>
                {beds.map((bed) => (
                    <Grid key={bed._id} size={{ xs: 12, sm: 6, md: 4 }}>
                        <Card
                            sx={{
                                padding: '10px',
                                backgroundColor: bed.patient ? 'lightblue' : 'whitesmoke',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between'
                            }}
                        >
                            <CardHeader
                                title={`Bed ${bed.number}`}
                                sx={{
                                    backgroundColor: 'white',
                                    borderRadius: '3px',
                                    textAlign: 'center'
                                }}
                            />
                            <CardContent>
                                {bed.patient ? (
                                    <>
                                        <Typography variant="h6" align="center">
                                            {bed.patient.name}
                                        </Typography>
                                        <Typography variant="subtitle2" align="center">
                                            DOB: {formatDob(bed.patient.dateOfBirth)}
                                        </Typography>
                                        <Typography variant="subtitle2" align="center">
                                            {bed.patient.gender}
                                        </Typography>
                                    </>
                                ) : (
                                    <>
                                        <Typography
                                            align="center"
                                            sx={{ fontStyle: 'italic', mb: 2 }}
                                        >
                                            Empty
                                        </Typography>
                                        <TextField
                                            select
                                            fullWidth
                                            size="small"
                                            label="Patient"
                                            value={selection[bed._id] || ''}
                                            onChange={(event) =>
                                                setSelection((previous) => ({
                                                    ...previous,
                                                    [bed._id]: event.target.value
                                                }))
                                            }
                                        >
                                            {availablePatients.length === 0 ? (
                                                <MenuItem value="" disabled>
                                                    No unallocated patients
                                                </MenuItem>
                                            ) : (
                                                availablePatients.map((patient) => (
                                                    <MenuItem
                                                        key={patient._id}
                                                        value={patient._id}
                                                    >
                                                        {patient.name}
                                                    </MenuItem>
                                                ))
                                            )}
                                        </TextField>
                                    </>
                                )}
                            </CardContent>
                            <CardActions sx={{ justifyContent: 'center' }}>
                                {bed.patient ? (
                                    <Button
                                        variant="contained"
                                        color="error"
                                        size="small"
                                        onClick={() => freeHandler(bed._id)}
                                    >
                                        Discharge
                                    </Button>
                                ) : (
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size="small"
                                        disabled={!selection[bed._id]}
                                        onClick={() => allocateHandler(bed._id)}
                                    >
                                        Allocate
                                    </Button>
                                )}
                            </CardActions>
                        </Card>
                    </Grid>
                ))}
            </Grid>
        </Container>
    );
}

export default BedsPage;
