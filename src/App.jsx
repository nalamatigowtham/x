import React, { useState, useEffect } from 'react';
import StoreList from './components/StoreList';
import CreateStoreModal from './components/CreateStoreModal';
import { getStores, createStore, deleteStore } from './api';
import './index.css';

function App() {
  const [stores, setStores] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStores();
    const interval = setInterval(fetchStores, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  const fetchStores = async () => {
    try {
      const data = await getStores();
      setStores(data);
    } catch (error) {
      console.error("Failed to fetch stores", error);
    }
  };

  const handleCreate = async (storeData) => {
    setLoading(true);
    try {
      await createStore(storeData);
      setIsModalOpen(false);
      fetchStores();
    } catch (error) {
      alert("Failed to create store");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this store?")) return;
    try {
      await deleteStore(id);
      fetchStores();
    } catch (error) {
      alert("Failed to delete store");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Store Orchestrator</h1>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            + Create New Store
          </button>
        </header>

        <StoreList stores={stores} onDelete={handleDelete} />

        {isModalOpen && (
          <CreateStoreModal
            onClose={() => setIsModalOpen(false)}
            onSubmit={handleCreate}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}

export default App;
