import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import HotelIcon from '@mui/icons-material/Hotel';
import { formatDob } from '../util';

function Patient({ patient, deletePatient, allocate }) {
    const admitted = patient.status === 'Admitted';

    return (
        <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ backgroundColor: admitted ? 'lightblue' : 'lightgray', padding: '20px' }}>
                <CardHeader
                    title={patient.name}
                    sx={{
                        backgroundColor: 'white',
                        borderRadius: '3px',
                        padding: '20px',
                        textAlign: 'center'
                    }}
                />
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                        <Chip
                            label={patient.status}
                            color={admitted ? 'success' : 'default'}
                            size="small"
                        />
                    </Box>
                    <Typography component="p" variant="subtitle2" align="center">
                        Date of birth: {formatDob(patient.dateOfBirth)}
                    </Typography>
                    <Typography component="p" variant="subtitle2" align="center">
                        Gender: {patient.gender}
                    </Typography>
                    {patient.bedNumber ? (
                        <Typography
                            component="p"
                            variant="subtitle1"
                            align="center"
                            sx={{ fontStyle: 'italic', mt: 1 }}
                        >
                            In bed {patient.bedNumber}
                        </Typography>
                    ) : null}
                </CardContent>
                <CardActions sx={{ justifyContent: 'space-between', padding: '20px' }}>
                    <Tooltip title="Go to bed allocation">
                        <IconButton color="primary" onClick={allocate}>
                            <HotelIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete patient">
                        <IconButton color="error" onClick={deletePatient}>
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>
                </CardActions>
            </Card>
        </Grid>
    );
}

export default Patient;
