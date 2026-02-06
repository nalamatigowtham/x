import React from 'react';

function StoreList({ stores, onDelete }) {
    if (stores.length === 0) {
        return (
            <div className="bg-white p-6 rounded shadow text-center text-gray-500">
                No stores found. Create one to get started!
            </div>
        );
    }

    return (
        <div className="grid gap-4">
            {stores.map(store => (
                <div key={store.id} className="bg-white p-6 rounded shadow flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-semibold">{store.name}</h3>
                        <p className="text-sm text-gray-500">Type: {store.type}</p>
                        <div className="mt-2 flex space-x-2">
                            <span className={`px-2 py-1 text-xs rounded ${getStatusColor(store.status)}`}>
                                {store.status}
                            </span>
                            {store.status === 'Ready' && (
                                <>
                                    <a href={store.url} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline text-sm">
                                        Visit Store
                                    </a>
                                    <span className="text-gray-300">|</span>
                                    <a href={`${store.url}/wp-admin`} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline text-sm">
                                        Admin
                                    </a>
                                </>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={() => onDelete(store.id)}
                        className="text-red-500 hover:text-red-700 font-medium"
                    >
                        Delete
                    </button>
                </div>
            ))}
        </div>
    );
}

function getStatusColor(status) {
    switch (status) {
        case 'Ready': return 'bg-green-100 text-green-800';
        case 'Provisioning': return 'bg-yellow-100 text-yellow-800';
        case 'Failed': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
}

export default StoreList;
