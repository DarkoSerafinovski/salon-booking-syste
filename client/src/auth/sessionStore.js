import api from "../api"; // Importuj api ovde

let session = null;

export const setSession = (s) => {
  session = s;
  if (s?.access_token) {
    // Čim dobijemo sesiju, zakucavamo je u Axios default headere
    api.defaults.headers.common["Authorization"] = `Bearer ${s.access_token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
};

export const getSession = () => session;
