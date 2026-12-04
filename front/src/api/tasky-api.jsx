// The /api/tasks routes are protected by the authenticate middleware,
// so every request must carry the JWT from local storage.
// Note: the login endpoint returns the token already prefixed with "BEARER ",
// and that whole string is what gets stored, so only add a prefix if it is missing.
const authHeaders = (extra = {}) => {
    const token = localStorage.getItem("token");
    if (!token) return { ...extra };
    const value = /^bearer /i.test(token) ? token : `Bearer ${token}`;
    return { ...extra, Authorization: value };
};

export const getTasks = async () => {
    const response = await fetch(
        `http://localhost:8080/api/tasks`, {
            headers: {
                'Authorization': window.localStorage.getItem('token')
            }
        }
    )
    return response.json();
};

export const addTask = async(data) => {
    const res = await fetch(
        `http://localhost:8080/api/tasks`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': window.localStorage.getItem('token')
            },
            body: JSON.stringify(data)
        }
    )
        return res.json();
};

export const deleteTask = async (id) => {
    const res =  fetch(
        `http://localhost:8080/api/tasks/${id}`,
        {
            method: 'DELETE',
            headers: {
                'Authorization': window.localStorage.getItem('token')
            }
        }
    )
    return res;
};

export const updateTask = async (data) => {
    const res = await fetch(
        `http://localhost:8080/api/tasks/${data._id}`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': window.localStorage.getItem('token')
            },
            body: JSON.stringify(data)
        }
    )
        return res.json();
};

/* ---------- Patients ---------- */

export const getPatients = async () => {
    const response = await fetch(
        `http://localhost:8080/api/patients`,
        { headers: authHeaders() }
    );
    return response.json();
};

export const addPatient = async (data) => {
    const response = await fetch(
        `http://localhost:8080/api/patients`,
        {
            method: 'POST',
            headers: authHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify(data)
        }
    );
    return response.json();
};

export const updatePatient = async (data) => {
    const response = await fetch(
        `http://localhost:8080/api/patients/${data._id}`,
        {
            method: 'PUT',
            headers: authHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify(data)
        }
    );
    return response.json();
};

export const deletePatient = async (id) => {
    return fetch(
        `http://localhost:8080/api/patients/${id}`,
        { method: 'DELETE', headers: authHeaders() }
    );
};

/* ---------- Beds ---------- */

export const getBeds = async () => {
    const response = await fetch(
        `http://localhost:8080/api/beds`,
        { headers: authHeaders() }
    );
    return response.json();
};

export const allocateBed = async (bedId, patientId) => {
    const response = await fetch(
        `http://localhost:8080/api/beds/${bedId}/allocate`,
        {
            method: 'PUT',
            headers: authHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ patientId })
        }
    );
    return response.json();
};

export const freeBed = async (bedId) => {
    const response = await fetch(
        `http://localhost:8080/api/beds/${bedId}/free`,
        { method: 'PUT', headers: authHeaders() }
    );
    return response.json();
};

export const login = async (username, password) => {
    const response = await fetch('http://localhost:8080/api/users', {
        headers: {
            'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ username: username, password: password })
    });
    return response.json();
};

export const signup = async (username, password) => {
    const response = await fetch('http://localhost:8080/api/users?action=register', {
        headers: {
            'Content-Type': 'application/json'
        },
        method: 'post',
        body: JSON.stringify({ username: username, password: password })
    });
    return response.json();
};
