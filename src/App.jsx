import React, { useState, useEffect } from 'react';

// Get API URL from .env config
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function App() {
    // Navigation state: 'list', 'detail', 'create', 'edit'
    const [view, setView] = useState('list');
    const [dogs, setDogs] = useState([]);
    const [selectedDog, setSelectedDog] = useState(null);
    const [searchName, setSearchName] = useState('');
    const [editingDogId, setEditingDogId] = useState(null);

    // Form fields state
    const [formData, setFormData] = useState({ name: '', age: '', description: '', image: '' });

    // 1. Get dogs list (with partial name filter)
    const fetchDogs = async (nameFilter = '') => {
        try {
            const url = nameFilter ? `${API_URL}/api/v1/dogs?name=${nameFilter}` : `${API_URL}/api/v1/dogs`;
            const res = await fetch(url);
            const data = await res.json();
            setDogs(data);
        } catch (err) {
            console.error("Error loading dogs:", err);
        }
    };

    useEffect(() => {
        fetchDogs();
    }, []);

    // Search form handler
    const handleSearch = (e) => {
        e.preventDefault();
        fetchDogs(searchName);
    };

    // 2. Get details of a specific dog
    const showDogDetails = async (id) => {
        try {
            const res = await fetch(`${API_URL}/api/v1/dogs/${id}`);
            const data = await res.json();
            setSelectedDog(data);
            setView('detail');
        } catch (err) {
            console.error("Error loading details:", err);
        }
    };

    // 3. Create a new dog entry
    const handleCreateDog = async (e) => {
        e.preventDefault();
        try {
            const formDataToSend = new FormData();
            formDataToSend.append('name', formData.name);
            formDataToSend.append('age', parseInt(formData.age) || 0);
            formDataToSend.append('description', formData.description);
            formDataToSend.append('image', formData.image);

            const res = await fetch(`${API_URL}/api/v1/dogs`, {
                method: 'POST',
                body: formDataToSend
            });

            if (res.ok) {
                setFormData({ name: '', age: '', description: '', image: '' });
                fetchDogs();
                setView('list');
            }
        } catch (err) {
            console.error("Error creating dog:", err);
        }
    };

    // 4. Update an existing dog entry
    const handleUpdateDog = async (e) => {
        e.preventDefault();
        try {
            const formDataToSend = new FormData();
            formDataToSend.append('name', formData.name);
            formDataToSend.append('age', parseInt(formData.age) || 0);
            formDataToSend.append('description', formData.description);

            // Картинку обновляем только если юзер выбрал новый файл
            if (formData.image) {
                formDataToSend.append('image', formData.image);
            }

            const res = await fetch(`${API_URL}/api/v1/dogs/${editingDogId}`, {
                method: 'PUT',
                body: formDataToSend
            });

            if (res.ok) {
                setFormData({ name: '', age: '', description: '', image: '' });
                setEditingDogId(null);
                fetchDogs();
                setView('list');
            }
        } catch (err) {
            console.error("Error updating dog:", err);
        }
    };

    // 5. Delete a dog entry
    const handleDeleteDog = async (id) => {
        if (!window.confirm("Are you sure you want to delete this dog?")) return;

        try {
            const res = await fetch(`${API_URL}/api/v1/dogs/${id}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                fetchDogs();
            }
        } catch (err) {
            console.error("Error deleting dog:", err);
        }
    };

    return (
        <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
                <h1 style={{ cursor: 'pointer' }} onClick={() => { setView('list'); fetchDogs(); }}>🐶 Dogs Club</h1>
                {view === 'list' && (
                    <button onClick={() => setView('create')} style={{ padding: '10px 15px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                        + Add Dog
                    </button>
                )}
            </header>

            {/* --- SCREEN 1: LIST VIEW & TABLE --- */}
            {view === 'list' && (
                <main style={{ marginTop: '20px' }}>
                    <form onSubmit={handleSearch} style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
                        <input
                            type="text"
                            placeholder="Search by name..."
                            value={searchName}
                            onChange={(e) => setSearchName(e.target.value)}
                            style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                        />
                        <button type="submit" style={{ padding: '8px 15px', background: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Search</button>
                    </form>

                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                <th style={{ padding: '12px' }}>Photo</th>
                                <th style={{ padding: '12px' }}>Name</th>
                                <th style={{ padding: '12px' }}>Age (years)</th>
                                <th style={{ padding: '12px' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dogs.map(dog => (
                                <tr key={dog.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                    <td style={{ padding: '12px' }}>
                                        <img
                                            src={dog.image_url}
                                            alt={dog.name}
                                            style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '50%' }}
                                        />
                                    </td>
                                    <td style={{ padding: '12px', fontWeight: 'bold' }}>{dog.name}</td>
                                    <td style={{ padding: '12px' }}>{dog.age}</td>
                                    <td style={{ padding: '12px' }}>
                                        <button onClick={() => showDogDetails(dog.id)} style={{ padding: '5px 10px', background: '#17a2b8', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', marginRight: '5px' }}>
                                            Open
                                        </button>
                                        <button onClick={() => handleDeleteDog(dog.id)} style={{ padding: '5px 10px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </main>
            )}

            {/* --- SCREEN 2: DOG DETAILS --- */}
            {view === 'detail' && selectedDog && (
                <main style={{ marginTop: '20px', display: 'flex', gap: '20px', background: '#f8f9fa', padding: '20px', borderRadius: '8px' }}>
                    <img
                        src={selectedDog.image_url}
                        alt={selectedDog.name}
                        style={{ width: '250px', height: '250px', objectFit: 'cover', borderRadius: '8px' }}
                    />
                    <div>
                        <h2>{selectedDog.name}</h2>
                        <p><strong>Age:</strong> {selectedDog.age} years</p>
                        <p><strong>Description:</strong> {selectedDog.description}</p>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                            <button onClick={() => setView('list')} style={{ padding: '8px 15px', background: '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                                Back to List
                            </button>
                            <button
                                onClick={() => {
                                    setFormData({ name: selectedDog.name, age: selectedDog.age, description: selectedDog.description, image: null });
                                    setEditingDogId(selectedDog.id);
                                    setView('edit');
                                }}
                                style={{ padding: '8px 15px', background: '#ffc107', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                                Edit Details
                            </button>
                        </div>
                    </div>
                </main>
            )}

            {/* --- SCREEN 3: CREATION FORM --- */}
            {view === 'create' && (
                <main style={{ marginTop: '20px', background: '#f8f9fa', padding: '20px', borderRadius: '8px' }}>
                    <h2>Add New Pet</h2>
                    <form onSubmit={handleCreateDog} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <label>Name:
                            <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                        </label>
                        <label>Age:
                            <input type="number" required value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                        </label>
                        <label>Description:
                            <textarea required value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px', height: '60px' }} />
                        </label>
                        <label>Choose Photo (File):
                            <input
                                type="file"
                                accept="image/*"
                                required
                                onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                                style={{ width: '100%', marginTop: '5px' }}
                            />
                        </label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button type="submit" style={{ padding: '10px 20px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Save</button>
                            <button type="button" onClick={() => setView('list')} style={{ padding: '10px 20px', background: '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                        </div>
                    </form>
                </main>
            )}

            {/* --- SCREEN 4: EDIT FORM --- */}
            {view === 'edit' && (
                <main style={{ marginTop: '20px', background: '#f8f9fa', padding: '20px', borderRadius: '8px' }}>
                    <h2>Edit Pet Details</h2>
                    <form onSubmit={handleUpdateDog} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <label>Name:
                            <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                        </label>
                        <label>Age:
                            <input type="number" required value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px' }} />
                        </label>
                        <label>Description:
                            <textarea required value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} style={{ width: '100%', padding: '8px', marginTop: '5px', height: '60px' }} />
                        </label>
                        <label>Replace Photo (Optional):
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                                style={{ width: '100%', marginTop: '5px' }}
                            />
                        </label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button type="submit" style={{ padding: '10px 20px', background: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Update</button>
                            <button type="button" onClick={() => setView('detail')} style={{ padding: '10px 20px', background: '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                        </div>
                    </form>
                </main>
            )}
        </div>
    );
}