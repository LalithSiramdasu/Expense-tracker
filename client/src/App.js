import React, { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import DashboardLayout from "./components/DashboardLayout";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Snackbar,
  Button,
  TextField,
  FormControlLabel,
  Switch,
} from "@mui/material";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useThemeMode } from "./themeModeContext";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import { fetchExpenses, addExpense, deleteExpense, updateProfile } from "./api";

function Analytics({ expenses }) {
  const data = [];
  const groups = {};
  expenses.forEach((exp) => {
    const key = exp.category || "Other";
    groups[key] = (groups[key] || 0) + exp.amount;
  });
  for (const key in groups) {
    data.push({ name: key, amount: groups[key] });
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: "bold" }}>
        Expenses Analytics
      </Typography>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip formatter={(value) => [`₹${value}`, "Amount"]} />
          <Bar dataKey="amount" fill="#1976d2" />
        </BarChart>
      </ResponsiveContainer>
    </Container>
  );
}

function Settings({ user, onUpdateProfile }) {
  const { themeMode, setThemeMode } = useThemeMode();
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    onUpdateProfile(profile);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 2 }}>
        Settings
      </Typography>
      <form onSubmit={handleSubmit}>
        <TextField
          label="Name"
          name="name"
          value={profile.name}
          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          fullWidth
          sx={{ mb: 2 }}
        />
        <TextField
          label="Email"
          name="email"
          value={profile.email}
          onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          fullWidth
          sx={{ mb: 2 }}
        />
        <Button type="submit" variant="contained" color="primary">
          Update Profile
        </Button>
      </form>
      <FormControlLabel
        control={
          <Switch
            checked={themeMode === "dark"}
            onChange={() =>
              setThemeMode(themeMode === "light" ? "dark" : "light")
            }
          />
        }
        label="Dark Mode"
        sx={{ mt: 2 }}
      />
    </Container>
  );
}

function ExpensesPage({
  expenses,
  onAddExpense,
  onDeleteExpense,
  onLogout,
  user,
}) {
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const totalAmount = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const numTransactions = expenses.length;

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={6}>
          <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
            <CardContent>
              <Typography
                variant="h6"
                color="text.secondary"
                sx={{ display: "flex", alignItems: "center", mb: 1 }}
              >
                <AttachMoneyIcon sx={{ mr: 1 }} /> Total Expenses
              </Typography>
              <Typography variant="h4" color="primary" fontWeight="bold">
                ₹{totalAmount.toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
            <CardContent>
              <Typography
                variant="h6"
                color="text.secondary"
                sx={{ display: "flex", alignItems: "center", mb: 1 }}
              >
                <ReceiptLongIcon sx={{ mr: 1 }} /> Transactions
              </Typography>
              <Typography variant="h4" color="secondary" fontWeight="bold">
                {numTransactions}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <ExpenseForm
        onAdd={(expense) => {
          onAddExpense(expense);
          setSnackbarOpen(true);
        }}
      />

      <ExpenseList expenses={expenses} onDelete={onDeleteExpense} />

      <Button
        variant="outlined"
        color="secondary"
        sx={{ mt: 2 }}
        onClick={onLogout}
      >
        Logout
      </Button>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
        message="Expense added!"
        onClose={() => setSnackbarOpen(false)}
      />
    </Container>
  );
}

function RequireAuth({ isAuthenticated, children }) {
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [user, setUser] = useState(null);
  const isAuthenticated = !!user;
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchExpenses(token).then(setExpenses).catch(console.error);
    }
  }, [token]);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    navigate("/");
  };

  const handleSignup = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    navigate("/");
  };

  const handleLogout = () => {
    setUser(null);
    setExpenses([]);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleAddExpense = async (expense) => {
    try {
      const newExpense = await addExpense(expense, token);
      setExpenses([...expenses, newExpense]);
    } catch (err) {
      console.error("Error adding expense:", err);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await deleteExpense(id, token);
      setExpenses(expenses.filter((exp) => exp._id !== id));
    } catch (err) {
      console.error("Error deleting expense:", err);
    }
  };

  const handleUpdateProfile = async (profile) => {
    try {
      const updatedUser = await updateProfile(profile, token);
      setUser(updatedUser.user);
      localStorage.setItem("user", JSON.stringify(updatedUser.user));
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };

  return (
    <Routes>
      <Route path="/login" element={<Login onLogin={handleLogin} />} />
      <Route path="/signup" element={<Signup onSignup={handleSignup} />} />
      <Route
        element={
          <RequireAuth isAuthenticated={isAuthenticated}>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route
          path="/"
          element={
            <ExpensesPage
              expenses={expenses}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
              onLogout={handleLogout}
              user={user}
            />
          }
        />
        <Route path="/analytics" element={<Analytics expenses={expenses} />} />
        <Route
          path="/settings"
          element={
            <Settings user={user} onUpdateProfile={handleUpdateProfile} />
          }
        />
      </Route>
    </Routes>
  );
}
