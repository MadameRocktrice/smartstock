const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';


// Hilfsfunktion für Requests mit Token
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
  });
  
  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      // Response ist kein JSON (z.B. HTML Error Page)
      if (!response.ok) {
        throw new Error(`Fehler ${response.status}: ${response.statusText}`);
      }
    }
  }
  
  if (!response.ok) {
    throw new Error(data.message || `Fehler ${response.status}`);
  }
  
  return data;
}

// Konkrete Funktionen
export const api = {
  getProducts: () => apiRequest('/products'),
  getProduct: (id) => apiRequest(`/products/${id}`),
  getShoppingList: () => apiRequest('/shoppinglist'),
  getHouseholds: () => apiRequest('/households'),
  getHousehold: (id) => apiRequest(`/households/${id}`),
  createHousehold: (name) => apiRequest('/households', {
    method: 'POST',
    body: JSON.stringify({ name }),
  }),
  updateHousehold: (id, name) => apiRequest(`/households/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name }),
  }),
  updateHouseholdNote: (id, note) => apiRequest(`/households/${id}/note`, {
    method: 'PUT',
    body: JSON.stringify({ note }),
  }),
  deleteHousehold: (id) => apiRequest(`/households/${id}`, {
    method: 'DELETE',
  }),
  inviteToHousehold: (id, email) => apiRequest(`/households/${id}/invite`, {
    method: 'POST',
    body: JSON.stringify({ email }),
  }),
    removeMember: async (householdId, userId) => {
    return apiRequest(`/households/${householdId}/members/${userId}`, {
      method: 'DELETE',
    });
  },

  leaveHousehold: async (householdId) => {
    return apiRequest(`/households/${householdId}/leave`, {
      method: 'POST',
    });
  },
  getCategories: () => apiRequest('/categories'),
  getLocations: () => apiRequest('/locations'),

  

  // Produkt erstellen
  createProduct: (productData) => apiRequest('/products', {
    method: 'POST',
    body: JSON.stringify(productData),
  }),

    // Produkt updaten
  updateProduct: (id, data) => apiRequest(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // Produkt löschen
  deleteProduct: (id) => apiRequest(`/products/${id}`, {
    method: 'DELETE',
  }),

  // Produkt auf Einkaufsliste setzen
  createShoppingItem: (data) => apiRequest('/shoppinglist', {
  method: 'POST',
  body: JSON.stringify(data),
  }),

  // Produkt auf Einkaufsliste aktualisieren
  updateShoppingItem: (id, data) => apiRequest(`/shoppinglist/${id}`, {
  method: 'PUT',
  body: JSON.stringify(data),
  }),

  // Produkt auf Einkaufsliste lösche
  deleteShoppingItem: (id) => apiRequest(`/shoppinglist/${id}`, {
    method: 'DELETE',
  }),
};