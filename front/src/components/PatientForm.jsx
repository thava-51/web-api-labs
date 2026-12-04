import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];

function AddPatientForm({ values, submit, change }) {
    return (
        <Box
            component="form"
            sx={{
                '& .MuiOutlinedInput-root': { m: 1, width: '30ch' },
                marginTop: '30pt',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
            }}
            onSubmit={submit}
        >
            <div>
                <TextField
                    required
                    name="name"
                    label="Patient Name"
                    value={values.name}
                    slotProps={{ inputLabel: { shrink: true } }}
                    onChange={change}
                />
            </div>
            <div>
                <TextField
                    required
                    name="dateOfBirth"
                    label="Date of Birth"
                    type="date"
                    value={values.dateOfBirth}
                    slotProps={{ inputLabel: { shrink: true } }}
                    onChange={change}
                />
            </div>
            <div>
                <TextField
                    required
                    select
                    name="gender"
                    label="Gender"
                    value={values.gender}
                    slotProps={{ inputLabel: { shrink: true } }}
                    onChange={change}
                >
                    {GENDERS.map((gender) => (
                        <MenuItem key={gender} value={gender}>
                            {gender}
                        </MenuItem>
                    ))}
                </TextField>
            </div>
            <div>
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    startIcon={<PersonAddIcon />}
                    sx={{ m: 1, p: 1, width: '95%' }}
                >
                    Add Patient
                </Button>
            </div>
        </Box>
    );
}

export default AddPatientForm;
