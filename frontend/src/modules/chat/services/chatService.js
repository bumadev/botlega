import axios from 'axios';

const API = "v1/chat";

export async function getConversations() {
    return axios.get(`${API}/conversations`);
}

export async function postGenerateResponse(payload) {
    return axios.post(`${API}/generate`, payload);
}