import React, { createContext, useState, useEffect } from "react";
import { assets, doctorImages } from "../assets/assets";

export const AppContext = createContext();

const AppContextProvider = (props) => {
    const currency = '₹'; // Set to Rupees for Indian Rupee consistency, or keep as is
    const [doctors, setDoctors] = useState([]);
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const fetchDoctors = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/doctors`);
            if (res.ok) {
                const data = await res.json();
                const mapped = data.map(doc => ({
                    ...doc,
                    _id: String(doc.id),
                    // Resolve image mapping
                    image: (doc.image && doctorImages[doc.image]) ? doctorImages[doc.image] : (doc.image || assets.profile_pic)
                }));
                setDoctors(mapped);
            } else {
                console.error("Failed to fetch doctors from database");
            }
        } catch (e) {
            console.error("Error fetching doctors:", e);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    const value = {
        doctors,
        currency,
        fetchDoctors
    };

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    );
};

export default AppContextProvider;
