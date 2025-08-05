const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:5000";

export const fetchExpenses = async (token) => {
  const response = await fetch(`${API_BASE}/api/expenses`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
};

export const addExpense = async (expense, token) => {
  const response = await fetch(`${API_BASE}/api/expenses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(expense),
  });
  return response.json();
};

export const deleteExpense = async (id, token) => {
  const response = await fetch(`${API_BASE}/api/expenses/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
};

export const updateProfile = async (profile, token) => {
  const response = await fetch(`${API_BASE}/api/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profile),
  });
  return response.json();
};
