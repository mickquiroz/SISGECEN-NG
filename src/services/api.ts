import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:3000/api',
});

export const searchServices = async (query: string) => {
    const { data } = await api.get('/services', { params: { query } });
    return data;
};

export const getServiceDetail = async (code: string) => {
    const { data } = await api.get(`/services/${code}`);
    return data;
};

export const executePlaybook = async (payload: any) => {
    const { data } = await api.post('/playbook/execute', payload);
    return data;
};
