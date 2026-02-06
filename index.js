const express = require('express');
const cors = require('cors');
const orchestrator = require('./orchestrator');

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3001;

// In-memory store state (MVP)
let stores = [];

// Get all stores
app.get('/stores', async (req, res) => {
    // In a real app, we might sync this with actual K8s namespaces
    res.json(stores);
});

// Create a new store
app.post('/stores', async (req, res) => {
    const { name, type } = req.body; // type: 'woocommerce' | 'medusa'

    if (!name || !type) {
        return res.status(400).json({ error: 'Name and type are required' });
    }

    const storeId = name.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const newStore = {
        id: storeId,
        name,
        type,
        status: 'Provisioning',
        createdAt: new Date().toISOString(),
        url: `http://${storeId}.local` // Mock URL for now
    };

    stores.push(newStore);
    res.status(202).json(newStore);

    // Trigger orchestration in background
    orchestrator.provisionStore(newStore)
        .then(() => {
            console.log(`Store ${storeId} provisioned successfully`);
            const s = stores.find(s => s.id === storeId);
            if (s) s.status = 'Ready';
        })
        .catch(err => {
            console.error(`Failed to provision store ${storeId}:`, err);
            const s = stores.find(s => s.id === storeId);
            if (s) s.status = 'Failed';
        });
});

// Delete a store
app.delete('/stores/:id', async (req, res) => {
    const { id } = req.params;
    const storeIndex = stores.findIndex(s => s.id === id);

    if (storeIndex === -1) {
        return res.status(404).json({ error: 'Store not found' });
    }

    const store = stores[storeIndex];
    store.status = 'Deleting';
    res.json({ message: 'Deletion started', store });

    orchestrator.deleteStore(id)
        .then(() => {
            stores = stores.filter(s => s.id !== id);
            console.log(`Store ${id} deleted`);
        })
        .catch(err => {
            console.error(`Failed to delete store ${id}:`, err);
            store.status = 'Delete Failed';
        });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
