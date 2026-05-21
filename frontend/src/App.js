// App.js
import { useEffect, useState } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import "./App.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function App() {
  const [screen, setScreen] = useState("landing");
  const [authMode, setAuthMode] = useState("login");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);


  // Admin States
  const [adminToken, setAdminToken] = useState("");
  const [adminData, setAdminData] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminExpenses, setAdminExpenses] = useState([]);
  const [adminSearchUser, setAdminSearchUser] = useState("");
  const [inspectingUser, setInspectingUser] = useState(null);
  const [inspectingUserExpenses, setInspectingUserExpenses] = useState([]);

  const [adminLoginData, setAdminLoginData] = useState({
    email: "",
    password: "",
  });

  const [sortBy, setSortBy] = useState("latest");
  const [searchText, setSearchText] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [editExpenseData, setEditExpenseData] = useState({
    title: "",
    amount: "",
    category: "",
    date: "",
    note: "",
  });

  // Chatbot States
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am your AI financial assistant. Ask me about your expenses, budget, savings, or click one of the quick advice chips below!"
    }
  ]);

  // User Financial States
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [expenses, setExpenses] = useState([]);

  // Mock states for interactive Features calculator
  const [mockIncome, setMockIncome] = useState(80000);
  const [mockBudget, setMockBudget] = useState(20000);

  // Pricing toggle state for Products page
  const [billingCycle, setBillingCycle] = useState("monthly");

  const [expenseData, setExpenseData] = useState({
    title: "",
    amount: "",
    category: "",
    date: "",
    note: "",
  });

  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    const savedAdminToken = localStorage.getItem("adminToken");
    const savedAdminData = localStorage.getItem("adminData");
    const savedToken = localStorage.getItem("token");
    const savedIsAdmin = localStorage.getItem("isAdmin");

    if (user || isAdmin) return;

    if (savedAdminToken && savedAdminData && savedIsAdmin === "true") {
      setAdminToken(savedAdminToken);
      setAdminData(JSON.parse(savedAdminData));
      setIsAdmin(true);
      setScreen("adminDashboard");
      fetchAdminData(savedAdminToken);
    } else if (savedToken) {
      loadUserAndExpenses(savedToken);
    }
  }, [user, isAdmin]);

  const handleSignupChange = (e) => {
    setSignupData({ ...signupData, [e.target.name]: e.target.value });
  };

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/signup`,
        signupData
      );
      alert(response.data.message);
      setSignupData({
        name: "",
        email: "",
        password: "",
      });
      setAuthMode("login");
    } catch (error) {
      alert(error.response?.data?.message || "Signup failed");
    }
  };

  const loadUserAndExpenses = async (savedToken) => {
    try {
      const userResponse = await axios.get(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${savedToken}`,
        },
      });

      setToken(savedToken);
      setUser(userResponse.data.user);
      setIsAdmin(false);
      setMonthlyBudget(userResponse.data.user.monthlyBudget || 0);
      setMonthlyIncome(userResponse.data.user.monthlyIncome || 0);
      localStorage.setItem("user", JSON.stringify(userResponse.data.user));
      localStorage.setItem("isAdmin", "false");
      setScreen("dashboard");
      fetchExpenses(savedToken);
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("isAdmin");
      setToken("");
      setUser(null);
      setIsAdmin(false);
      setScreen("landing");
    }
  };

  const fetchExpenses = async (authToken = token) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/expenses`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      setExpenses(response.data.data);
    } catch (error) {
      alert("Failed to fetch expenses");
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      // Try admin login first
      try {
        const adminResponse = await axios.post(
          `${API_BASE_URL}/api/auth/admin-login`,
          {
            email: loginData.email,
            password: loginData.password,
          }
        );

        setAdminToken(adminResponse.data.token);
        setAdminData(adminResponse.data.admin);
        setIsAdmin(true);

        localStorage.setItem("adminToken", adminResponse.data.token);
        localStorage.setItem("adminData", JSON.stringify(adminResponse.data.admin));
        localStorage.setItem("isAdmin", "true");

        setScreen("adminDashboard");
        fetchAdminData(adminResponse.data.token);
        setLoginData({ email: "", password: "" });
        return;
      } catch (adminError) {
        // Fallback to regular user login
      }

      const response = await axios.post(
        `${API_BASE_URL}/api/auth/login`,
        loginData
      );

      const receivedToken = response.data.token;
      localStorage.setItem("token", receivedToken);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      localStorage.setItem("isAdmin", "false");

      setToken(receivedToken);
      setUser(response.data.user);
      setIsAdmin(false);
      setMonthlyBudget(response.data.user.monthlyBudget || 0);
      setMonthlyIncome(response.data.user.monthlyIncome || 0);
      setScreen("dashboard");
      fetchExpenses(receivedToken);
      setLoginData({ email: "", password: "" });
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/admin-login`,
        adminLoginData
      );

      setAdminToken(response.data.token);
      setAdminData(response.data.admin);
      setIsAdmin(true);
      localStorage.setItem("adminToken", response.data.token);
      localStorage.setItem("adminData", JSON.stringify(response.data.admin));
      localStorage.setItem("isAdmin", "true");

      setScreen("adminDashboard");
      fetchAdminData(response.data.token);
    } catch (error) {
      alert(error.response?.data?.message || "Admin login failed");
    }
  };

  const fetchAdminData = async (tokenValue = adminToken) => {
    try {
      const headers = {
        Authorization: `Bearer ${tokenValue}`,
      };

      const statsRes = await axios.get(`${API_BASE_URL}/api/admin/stats`, {
        headers,
      });

      const usersRes = await axios.get(`${API_BASE_URL}/api/admin/users`, {
        headers,
      });

      const expensesRes = await axios.get(
        `${API_BASE_URL}/api/admin/expenses`,
        {
          headers,
        }
      );

      setAdminStats(statsRes.data.stats);
      setAdminUsers(usersRes.data.users);
      setAdminExpenses(expensesRes.data.expenses);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to load admin data");
    }
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    localStorage.removeItem("isAdmin");

    setAdminToken("");
    setAdminData(null);
    setIsAdmin(false);
    setAdminStats(null);
    setAdminUsers([]);
    setAdminExpenses([]);
    setInspectingUser(null);
    setScreen("landing");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("isAdmin");

    setToken("");
    setUser(null);
    setIsAdmin(false);
    setExpenses([]);
    setMonthlyBudget(0);
    setMonthlyIncome(0);
    setScreen("landing");
  };

  const handleExpenseChange = (e) => {
    setExpenseData({
      ...expenseData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/expenses`,
        expenseData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert(response.data.message);
      setExpenseData({
        title: "",
        amount: "",
        category: "",
        date: "",
        note: "",
      });
      fetchExpenses(token);
    } catch (error) {
      alert(error.response?.data?.message || "Expense add failed");
    }
  };

  // AI Assistant trigger actions
  const triggerAIAdvice = (query) => {
    setChatInput(query);
    setTimeout(() => {
      const form = document.getElementById("ai-chat-form");
      if (form) form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    }, 100);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const queryText = chatInput.trim();
    if (!queryText) return;

    const question = queryText.toLowerCase();
    const totalExpense = expenses.reduce((acc, item) => acc + Number(item.amount), 0);
    const today = new Date().toLocaleDateString();
    const todayTotal = expenses
      .filter((exp) => new Date(exp.date).toLocaleDateString() === today)
      .reduce((acc, exp) => acc + Number(exp.amount), 0);

    const categoryEntries = Object.entries(categoryTotals);
    const highestCategory =
      categoryEntries.length > 0
        ? categoryEntries.reduce((max, item) => (item[1] > max[1] ? item : max))
        : null;

    const lowestCategory =
      categoryEntries.length > 0
        ? categoryEntries.reduce((min, item) => (item[1] < min[1] ? item : min))
        : null;

    let botReply =
      "I can analyze your expenses, budget levels, monthly savings, and highest categories. Try asking: 'how much spent today?' or 'what are my smart savings?'";

    if (question.includes("total")) {
      botReply = `Your total recorded lifetime expense is ₹${totalExpense.toLocaleString()}.`;
    } else if (question.includes("today") || question.includes("daily")) {
      botReply = `You have spent ₹${todayTotal.toLocaleString()} today. Keep it up!`;
    } else if (question.includes("month") || question.includes("monthly")) {
      botReply = `This month you spent ₹${monthlyTotal.toLocaleString()}. Your set budget is ₹${monthlyBudget.toLocaleString()}.`;
    } else if (question.includes("remaining") || question.includes("left")) {
      botReply =
        remainingBudget >= 0
          ? `You have ₹${remainingBudget.toLocaleString()} left in your budget.`
          : `Alert: You exceeded your budget by ₹${Math.abs(remainingBudget).toLocaleString()}!`;
    } else if (question.includes("savings") || question.includes("saving") || question.includes("net")) {
      botReply = `Your current monthly savings is ₹${monthlySavings.toLocaleString()} (Income: ₹${monthlyIncome.toLocaleString()} - Spent: ₹${monthlyTotal.toLocaleString()}). That's a savings rate of ${savingsRate.toFixed(1)}%!`;
    } else if (question.includes("budget")) {
      botReply = `Your budget is ₹${monthlyBudget.toLocaleString()}. You have used ${budgetUsedPercent.toFixed(
        1
      )}% of it. ${
        budgetUsedPercent >= 90
          ? "CRITICAL: You are extremely close to or over budget. Freeze luxury spendings."
          : budgetUsedPercent >= 75
          ? "WARNING: You've utilized more than 75% of your budget. Slow down."
          : "You're under control! Excellent financial management."
      }`;
    } else if (question.includes("highest expense") || question.includes("biggest")) {
      botReply = highestExpense
        ? `Your highest expense is "${highestExpense.title}" of ₹${highestExpense.amount.toLocaleString()} in ${highestExpense.category}.`
        : "No expenses recorded yet.";
    } else if (question.includes("recent") || question.includes("latest")) {
      botReply = recentExpense
        ? `Your most recent purchase is "${recentExpense.title}" of ₹${recentExpense.amount.toLocaleString()} on ${new Date(recentExpense.date).toLocaleDateString()}.`
        : "No recent expense found.";
    } else if (question.includes("highest category") || question.includes("most spent")) {
      botReply = highestCategory
        ? `You spend the most on ${highestCategory[0]}: ₹${highestCategory[1].toLocaleString()}.`
        : "No category data found yet.";
    } else if (question.includes("lowest category") || question.includes("least spent")) {
      botReply = lowestCategory
        ? `You spend the least on ${lowestCategory[0]}: ₹${lowestCategory[1].toLocaleString()}.`
        : "No category data found yet.";
    } else if (question.includes("advice") || question.includes("suggest") || question.includes("tip")) {
      if (budgetUsedPercent >= 100) {
        botReply = `Emergency Saving Rule: You exceeded your budget. Immediate steps: 1) Stop all ${highestCategory?.[0] || "non-essential"} purchases. 2) Switch to home-cooked meals. 3) Cancel unused recurring services.`;
      } else if (savingsRate < 10) {
        botReply = `Your savings rate is ${savingsRate.toFixed(1)}%. Aim for at least 20%! Try to reduce variable spendings on ${highestCategory?.[0] || "entertainment"} and increase your monthly income source.`;
      } else {
        botReply = `Great job! Saving ${savingsRate.toFixed(1)}% of your income. Tip: Automate 10% of your earnings into an investment or index fund early in the month to shield it from impulse spending.`;
      }
    } else {
      const matchedCategory = Object.keys(categoryTotals).find((category) =>
        question.includes(category.toLowerCase())
      );
      if (matchedCategory) {
        botReply = `You have spent a total of ₹${categoryTotals[matchedCategory].toLocaleString()} on ${matchedCategory}.`;
      }
    }

    setChatMessages((prev) => [
      ...prev,
      { sender: "user", text: queryText },
      { sender: "bot", text: botReply },
    ]);
    setChatInput("");
  };

  const handleDeleteExpense = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this expense?");
    if (!confirmDelete) return;

    try {
      const response = await axios.delete(
        `${API_BASE_URL}/api/expenses/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert(response.data.message);
      fetchExpenses(token);
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  const startEditExpense = (exp) => {
    setEditingExpenseId(exp._id);
    setEditExpenseData({
      title: exp.title,
      amount: exp.amount,
      category: exp.category,
      date: exp.date ? exp.date.slice(0, 10) : "",
      note: exp.note || "",
    });
  };

  const handleEditExpenseChange = (e) => {
    setEditExpenseData({
      ...editExpenseData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdateExpense = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/expenses/${editingExpenseId}`,
        editExpenseData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert(response.data.message);
      setEditingExpenseId(null);
      fetchExpenses(token);
    } catch (error) {
      alert(error.response?.data?.message || "Update failed");
    }
  };

  // CSV Exporter
  const handleExportCSV = () => {
    if (expenses.length === 0) {
      alert("No expenses to export!");
      return;
    }

    const headers = ["Title", "Amount (INR)", "Category", "Date", "Note"];
    const rows = expenses.map((exp) => [
      `"${exp.title.replace(/"/g, '""')}"`,
      exp.amount,
      `"${exp.category}"`,
      `"${new Date(exp.date).toLocaleDateString()}"`,
      `"${(exp.note || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `ExpenseFlow_Report_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Admin User Inspection logic
  const handleInspectUser = (selectedUser) => {
    setInspectingUser(selectedUser);
    const userExpenses = adminExpenses.filter(
      (exp) => exp.user && exp.user._id === selectedUser._id
    );
    setInspectingUserExpenses(userExpenses);
  };

  const handleDeleteUserAdmin = async (userId) => {
    const confirmVal = window.confirm(
      "CRITICAL ACTION: Are you sure you want to delete this user and ALL their platform expenses?"
    );
    if (!confirmVal) return;

    try {
      const response = await axios.delete(
        `${API_BASE_URL}/api/admin/users/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
      alert(response.data.message);
      setInspectingUser(null);
      fetchAdminData(adminToken);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete user");
    }
  };

  const handleDeleteExpenseAdmin = async (expenseId) => {
    const confirmVal = window.confirm(
      "Are you sure you want to moderate and delete this specific expense?"
    );
    if (!confirmVal) return;

    try {
      const response = await axios.delete(
        `${API_BASE_URL}/api/admin/expenses/${expenseId}`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );
      alert(response.data.message);
      
      // Update local inspection expenses view
      setInspectingUserExpenses((prev) => prev.filter((exp) => exp._id !== expenseId));
      fetchAdminData(adminToken);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete expense");
    }
  };

  const filteredExpenses = expenses
    .filter((exp) => {
      const matchesSearch =
        exp.title.toLowerCase().includes(searchText.toLowerCase()) ||
        exp.category.toLowerCase().includes(searchText.toLowerCase()) ||
        exp.note?.toLowerCase().includes(searchText.toLowerCase());

      const matchesCategory =
        filterCategory === "All" || exp.category === filterCategory;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "latest") return new Date(b.date) - new Date(a.date);
      if (sortBy === "oldest") return new Date(a.date) - new Date(b.date);
      if (sortBy === "high") return Number(b.amount) - Number(a.amount);
      if (sortBy === "low") return Number(a.amount) - Number(b.amount);
      return 0;
    });

  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount);
    return acc;
  }, {});

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyTotal = expenses
    .filter((exp) => {
      const expDate = new Date(exp.date);
      return (
        expDate.getMonth() === currentMonth &&
        expDate.getFullYear() === currentYear
      );
    })
    .reduce((acc, exp) => acc + Number(exp.amount), 0);

  const highestExpense =
    expenses.length > 0
      ? expenses.reduce((max, exp) =>
          Number(exp.amount) > Number(max.amount) ? exp : max
        )
      : null;

  const recentExpense =
    expenses.length > 0
      ? [...expenses].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )[0]
      : null;

  const chartData = Object.entries(categoryTotals).map(([category, total]) => ({
    name: category,
    value: total,
  }));

  const dailySpendingData = expenses.reduce((acc, exp) => {
    const date = new Date(exp.date).toLocaleDateString();
    const existing = acc.find((item) => item.date === date);

    if (existing) {
      existing.amount += Number(exp.amount);
    } else {
      acc.push({
        date,
        amount: Number(exp.amount),
      });
    }
    return acc;
  }, []);

  const sortedDailySpendingData = dailySpendingData.sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  const radarData = chartData.map((item) => ({
    category: item.name,
    spending: item.value,
  }));

  const chartColors = [
    "#6366f1", // Indigo
    "#10b981", // Emerald
    "#f43f5e", // Rose
    "#f59e0b", // Amber
    "#06b6d4", // Cyan
    "#8b5cf6", // Violet
  ];

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/auth/budget`,
        {
          monthlyBudget: Number(monthlyBudget),
          monthlyIncome: Number(monthlyIncome),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setUser(response.data.user);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      alert("Financial configuration saved!");
    } catch (error) {
      alert(error.response?.data?.message || "Update failed");
    }
  };

  const remainingBudget = monthlyBudget - monthlyTotal;
  const budgetUsedPercent =
    monthlyBudget > 0 ? (monthlyTotal / monthlyBudget) * 100 : 0;

  const monthlySavings = monthlyIncome - monthlyTotal;
  const savingsRate = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;
  const budgetAlert = monthlyBudget > 0 && budgetUsedPercent >= 80;

  // Filtered Admin Users list
  const filteredAdminUsers = adminUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(adminSearchUser.toLowerCase()) ||
      u.email.toLowerCase().includes(adminSearchUser.toLowerCase())
  );

  // Admin platform chart details
  const adminCategoryTotals = adminExpenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount);
    return acc;
  }, {});

  const adminChartData = Object.entries(adminCategoryTotals).map(([category, total]) => ({
    name: category,
    value: total,
  }));

  const AppNavbar = () => (
    <nav className="app-navbar">
      <div className="nav-brand">
        <div className="brand-dot"></div>
        <h2>ExpenseFlow</h2>
      </div>

      <div className="nav-links">
        {!user && !isAdmin && (
          <button className="nav-btn btn-secondary" onClick={() => setScreen("landing")}>Home</button>
        )}
        {!user && !isAdmin && (
          <button className="nav-btn btn-primary" onClick={() => setScreen("auth")}>Get Started</button>
        )}

        {user && !isAdmin && (
          <div className="user-profile-badge">
            <div className="avatar-circle">{user.name.charAt(0).toUpperCase()}</div>
            <span className="nav-username">{user.name}</span>
          </div>
        )}

        {isAdmin && adminData && (
          <div className="user-profile-badge admin-badge">
            <div className="avatar-circle">A</div>
            <span className="nav-username">Admin Console</span>
          </div>
        )}

        {user && !isAdmin && (
          <button onClick={handleLogout} className="nav-logout-btn">
            Logout
          </button>
        )}

        {isAdmin && adminData && (
          <button onClick={handleAdminLogout} className="nav-logout-btn">
            Logout
          </button>
        )}
      </div>
    </nav>
  );

  const PublicNavbar = () => (
    <div className="landing-nav">
      <div className="nav-brand" style={{ cursor: "pointer" }} onClick={() => setScreen("landing")}>
        <div className="brand-dot"></div>
        <h2 className="logo">ExpenseFlow</h2>
      </div>
      <div className="landing-nav-links">
        <button className={`landing-nav-link ${screen === "products" ? "active-link" : ""}`} onClick={() => setScreen("products")}>Product</button>
        <button className={`landing-nav-link ${screen === "features" ? "active-link" : ""}`} onClick={() => setScreen("features")}>Features</button>
        <button className="landing-nav-link" onClick={() => setScreen("adminLogin")}>Admin Console</button>
        <button className="landing-get-started" onClick={() => setScreen("auth")}>Get Started</button>
      </div>
    </div>
  );

  return (
    <div className="app">
      {screen === "landing" && (
        <section className="landing">
          <PublicNavbar />

          <div className="hero-section">
            <div className="hero-content-left">
              <div className="hero-badge-wrapper">
                <span className="hero-badge">✨ Redesigned for visual clarity</span>
              </div>
              <h1 className="hero-title">
                Smarter personal finance
                <span className="hero-title-gradient"> tracked beautifully</span>
              </h1>
              <p className="hero-description">
                Elevate your financial habits. Gain automated insights, monitor active monthly budgets, 
                track net savings metrics, and project goals with smooth interactive analytics.
              </p>
              <div className="hero-buttons">
                <button className="hero-primary-btn" onClick={() => setScreen("auth")}>
                  Start Tracking Free
                </button>
                <button className="hero-secondary-btn" onClick={() => setScreen("features")}>
                  Explore Features
                </button>
              </div>
              <div className="hero-stats">
                <div className="hero-stat">
                  <div className="hero-stat-number">10K+</div>
                  <div className="hero-stat-label">Smart Trackers</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-number">20M+</div>
                  <div className="hero-stat-label">Monthly Saved</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-number">0.05s</div>
                  <div className="hero-stat-label">Action Speeds</div>
                </div>
              </div>
            </div>
            <div className="hero-visual">
              <div className="dashboard-preview animate-float">
                <div className="preview-header">
                  <div className="preview-dots">
                    <span></span><span></span><span></span>
                  </div>
                  <div className="preview-title">Smart Summary</div>
                </div>
                <div className="preview-stats">
                  <div className="preview-stat">
                    <span>Total Income</span>
                    <strong>₹80,000</strong>
                  </div>
                  <div className="preview-stat">
                    <span>Net Savings</span>
                    <strong>₹67,550</strong>
                  </div>
                </div>
                <div className="preview-categories">
                  <div className="preview-category">
                    <span>Food</span>
                    <div className="preview-bar"><div style={{ width: '40%' }}></div></div>
                    <span>₹3,250</span>
                  </div>
                  <div className="preview-category">
                    <span>Entertainment</span>
                    <div className="preview-bar"><div style={{ width: '25%' }}></div></div>
                    <span>₹2,200</span>
                  </div>
                  <div className="preview-category">
                    <span>Shopping</span>
                    <div className="preview-bar"><div style={{ width: '55%' }}></div></div>
                    <span>₹7,000</span>
                  </div>
                </div>
              </div>
              <div className="floating-card card-1">
                <div className="floating-icon">📈</div>
                <div>Savings +34%</div>
              </div>
              <div className="floating-card card-2">
                <div className="floating-icon">🔒</div>
                <div>Bank-grade Vault</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {screen === "features" && (
        <section className="features-page animate-fadeIn">
          <PublicNavbar />

          <div className="features-hero">
            <span className="features-badge">⚙️ SYSTEM DISCLOSURE</span>
            <h1 className="features-title">How ExpenseFlow Works</h1>
            <p className="features-subtitle">
              An elegant three-step automated loop engineered to maximize your net savings and secure financial independence.
            </p>
          </div>

          {/* Stepper Timeline */}
          <div className="features-stepper">
            <div className="step-card animate-scaleUp" style={{ animationDelay: "0.1s" }}>
              <div className="step-num">01</div>
              <div className="step-icon-bg">📥</div>
              <h3>Define Income & Goals</h3>
              <p>
                Configure your monthly incoming cash stream and target budget allocations. ExpenseFlow locks these metrics as structural pillars to immediately track spending health.
              </p>
              <div className="step-metric-preview">
                <div className="preview-mini-row">
                  <span>Target Budget</span>
                  <strong>₹20,000</strong>
                </div>
                <div className="preview-mini-bar"><div style={{ width: "30%", background: "var(--accent-indigo)" }}></div></div>
              </div>
            </div>

            <div className="step-card animate-scaleUp" style={{ animationDelay: "0.2s" }}>
              <div className="step-num">02</div>
              <div className="step-icon-bg">⚡</div>
              <h3>Frictionless Transaction Logs</h3>
              <p>
                Log transactions on the fly. Categorize purchases instantly from Food to Healthcare to calculate category outlays, and watch metrics adjust in real-time.
              </p>
              <div className="step-metric-preview">
                <div className="preview-log-entry">
                  <span>Lunch at Café</span>
                  <span className="text-rose">-₹450</span>
                </div>
                <div className="preview-log-entry" style={{ borderTop: "1px dashed rgba(255,255,255,0.06)", paddingTop: "6px" }}>
                  <span>Gym Membership</span>
                  <span className="text-rose">-₹1,500</span>
                </div>
              </div>
            </div>

            <div className="step-card animate-scaleUp" style={{ animationDelay: "0.3s" }}>
              <div className="step-num">03</div>
              <div className="step-icon-bg">✦</div>
              <h3>Instant AI Context Advice</h3>
              <p>
                Unlock interactive AI consulting. Access automatic budget reviews, category outlay reports, and customized savings rate recommendations based on your unique records.
              </p>
              <div className="step-metric-preview">
                <div className="preview-chat-chip">📊 Show monthly stats</div>
                <div className="preview-chat-bubble">
                  <strong>AI Advisor:</strong> You saved <strong>34.2%</strong> of your earnings this month! High-performance state.
                </div>
              </div>
            </div>
          </div>

          {/* Simulated Calculator Showcase */}
          <div className="features-showcase mb-5">
            <div className="showcase-content">
              <h2>Try the Live Financial Engine</h2>
              <p className="text-secondary">
                Experience our real-time calculations before you register. Enter your target numbers to see your Savings Rate and Net Savings adjust instantly!
              </p>

              <div className="showcase-inputs">
                <div className="showcase-input-group">
                  <label>Simulate Monthly Income (INR)</label>
                  <input
                    type="number"
                    value={mockIncome}
                    onChange={(e) => setMockIncome(Math.max(0, Number(e.target.value)))}
                    placeholder="e.g. 80000"
                  />
                </div>
                <div className="showcase-input-group">
                  <label>Simulate Target Budget (INR)</label>
                  <input
                    type="number"
                    value={mockBudget}
                    onChange={(e) => setMockBudget(Math.max(0, Number(e.target.value)))}
                    placeholder="e.g. 20000"
                  />
                </div>
              </div>

              <div className="showcase-action-row">
                <button className="showcase-cta-btn" onClick={() => setScreen("auth")}>
                  Claim Free Account
                </button>
              </div>
            </div>

            <div className="showcase-visual">
              <div className="showcase-metric-card border-emerald">
                <span>Calculated Net Savings Target</span>
                <h2>₹{(mockIncome - mockBudget >= 0 ? mockIncome - mockBudget : 0).toLocaleString()}</h2>
                <p>Calculated as (Income - Target Budget)</p>
              </div>

              <div className="showcase-metric-card border-indigo">
                <span>Simulated Savings Rate Goal</span>
                <h2>
                  {mockIncome > 0
                    ? (((mockIncome - mockBudget >= 0 ? mockIncome - mockBudget : 0) / mockIncome) * 100).toFixed(1)
                    : "0.0"}%
                </h2>
                <p className="rate-text">
                  {mockIncome > 0 && ((mockIncome - mockBudget) / mockIncome) * 100 >= 20
                    ? "✨ Optimal saving rate (>20%)"
                    : "⚠️ Below recommended rate (<20%)"}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {screen === "products" && (
        <section className="products-page animate-fadeIn">
          <PublicNavbar />

          <div className="products-hero">
            <span className="products-badge">💳 FLEXIBLE LICENSING</span>
            <h1 className="products-title">Pricing & Financial Tiers</h1>
            <p className="products-subtitle">
              Honest, transparent tiers. Choose the structure that fits your earning bracket and budget targets.
            </p>

            {/* Dynamic Billing Toggle */}
            <div className="billing-toggle-wrapper">
              <span className={billingCycle === "monthly" ? "active-cycle" : "inactive-cycle"}>Monthly Billing</span>
              <button
                className={`billing-slider-btn ${billingCycle === "yearly" ? "slide-yearly" : ""}`}
                onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
                aria-label="Toggle Billing Cycle"
              >
                <div className="slider-handle"></div>
              </button>
              <span className={billingCycle === "yearly" ? "active-cycle" : "inactive-cycle"}>
                Yearly Billing <span className="discount-badge">20% OFF</span>
              </span>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="pricing-grid mb-5">
            {/* Tier 1: Essential */}
            <div className="pricing-card animate-scaleUp">
              <div className="tier-header">
                <h3>Essential</h3>
                <p className="tier-desc">Core personal budget tracking for single earners.</p>
                <div className="tier-price">
                  <h2>₹0</h2>
                  <span>/ month</span>
                </div>
              </div>
              <ul className="tier-features">
                <li><span>✓</span> Unlimited expense records</li>
                <li><span>✓</span> Standard category analytics</li>
                <li><span>✓</span> Basic pie charts & grids</li>
                <li><span>✓</span> Standard security vaults</li>
                <li className="text-muted"><span>×</span> CSV spreadsheet reports</li>
                <li className="text-muted"><span>×</span> Context AI Prompt chips</li>
              </ul>
              <button className="pricing-cta-btn secondary" onClick={() => setScreen("auth")}>
                Start Free Tracking
              </button>
            </div>

            {/* Tier 2: Pro */}
            <div className="pricing-card recommended animate-scaleUp">
              <div className="recommended-ribbon">🏆 MOST POPULAR</div>
              <div className="tier-header">
                <h3>Professional</h3>
                <p className="tier-desc">Advanced velocity curves & automated AI advising.</p>
                <div className="tier-price">
                  <h2>₹{billingCycle === "monthly" ? "149" : "119"}</h2>
                  <span>/ month</span>
                </div>
                {billingCycle === "yearly" && (
                  <p className="yearly-billed-label">Billed ₹1,428 annually</p>
                )}
              </div>
              <ul className="tier-features">
                <li><span>✓</span> <strong>Everything in Essential</strong></li>
                <li><span>✓</span> Premium curved Area velocity curves</li>
                <li><span>✓</span> Interactive savings rate dials</li>
                <li><span>✓</span> CSV Spreadsheet Exporter</li>
                <li><span>✓</span> AI Advice Advisor with Chips</li>
                <li><span>✓</span> Fast priority server sync</li>
              </ul>
              <button className="pricing-cta-btn primary" onClick={() => setScreen("auth")}>
                Upgrade to Professional
              </button>
            </div>

            {/* Tier 3: Enterprise */}
            <div className="pricing-card animate-scaleUp">
              <div className="tier-header">
                <h3>Enterprise</h3>
                <p className="tier-desc">Multi-account access & collaborative sheets.</p>
                <div className="tier-price">
                  <h2>₹{billingCycle === "monthly" ? "499" : "399"}</h2>
                  <span>/ month</span>
                </div>
                {billingCycle === "yearly" && (
                  <p className="yearly-billed-label">Billed ₹4,788 annually</p>
                )}
              </div>
              <ul className="tier-features">
                <li><span>✓</span> <strong>Everything in Professional</strong></li>
                <li><span>✓</span> Unlimited multi-account sync</li>
                <li><span>✓</span> Shared collaborative family sheets</li>
                <li><span>✓</span> Predictive AI expense models</li>
                <li><span>✓</span> Advanced custom PDF outputs</li>
                <li><span>✓</span> Dedicated 24/7 client relations</li>
              </ul>
              <button className="pricing-cta-btn secondary" onClick={() => setScreen("auth")}>
                Contact Enterprise
              </button>
            </div>
          </div>
        </section>
      )}

      {screen === "auth" && (
        <section className="auth-page">
          <div className="auth-card animate-scaleUp">
            <button className="back-btn" onClick={() => setScreen("landing")}>
              ← Home
            </button>

            <h1>{authMode === "login" ? "Welcome back" : "Create account"}</h1>
            <p className="auth-subtitle">
              {authMode === "login"
                ? "Enter your credentials to access your financial vault"
                : "Register in under a minute to start budget control"}
            </p>

            <div className="auth-tabs">
              <button
                className={authMode === "login" ? "active-tab" : ""}
                onClick={() => setAuthMode("login")}
              >
                Login
              </button>
              <button
                className={authMode === "signup" ? "active-tab" : ""}
                onClick={() => setAuthMode("signup")}
              >
                Signup
              </button>
            </div>

            {authMode === "signup" ? (
              <form onSubmit={handleSignupSubmit} className="auth-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Jane Doe"
                    value={signupData.name}
                    onChange={handleSignupChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="jane@example.com"
                    value={signupData.email}
                    onChange={handleSignupChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Secure Password</label>
                  <input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={signupData.password}
                    onChange={handleSignupChange}
                    required
                  />
                </div>
                <button type="submit" className="auth-submit">
                  Create Free Account
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="auth-form">
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="jane@example.com"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    required
                  />
                </div>
                <button type="submit" className="auth-submit">
                  Sign In Securely
                </button>
              </form>
            )}
          </div>
        </section>
      )}

      {screen === "adminLogin" && (
        <section className="auth-page">
          <div className="auth-card animate-scaleUp">
            <button className="back-btn" onClick={() => setScreen("landing")}>
              ← Home
            </button>

            <h1>Admin Vault</h1>
            <p className="auth-subtitle">
              Verify credentials to access platform-wide control panels
            </p>

            <form onSubmit={handleAdminLogin} className="auth-form">
              <div className="form-group">
                <label>Admin Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="admin@expenseflow.com"
                  value={adminLoginData.email}
                  onChange={(e) =>
                    setAdminLoginData({
                      ...adminLoginData,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Access Key</label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={adminLoginData.password}
                  onChange={(e) =>
                    setAdminLoginData({
                      ...adminLoginData,
                      password: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <button type="submit" className="auth-submit admin-btn">
                Authorize Access
              </button>
            </form>
          </div>
        </section>
      )}

      {screen === "adminDashboard" && isAdmin && (
        <section className="dashboard-page animate-fadeIn">
          <AppNavbar />

          <div className="admin-header-row">
            <div>
              <h1 className="dashboard-title">System Control Center</h1>
              <p className="dashboard-subtitle">Monitor registered users, active database entries, and overall transactions</p>
            </div>
            <div className="active-admin-badge">Logged in: {adminData?.email}</div>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card stat-card border-left-indigo">
              <h3>Total System Users</h3>
              <h2>{adminStats?.totalUsers || 0}</h2>
              <p>Registered across database</p>
            </div>

            <div className="dashboard-card stat-card border-left-rose">
              <h3>Transaction Records</h3>
              <h2>{adminStats?.totalExpenses || 0}</h2>
              <p>Total logged purchases</p>
            </div>

            <div className="dashboard-card stat-card border-left-emerald">
              <h3>Aggregate Volume</h3>
              <h2>₹{(adminStats?.totalSpending || 0).toLocaleString()}</h2>
              <p>Total platform currency volume</p>
            </div>
          </div>

          {/* Admin Platform Graphs */}
          <div className="graphs-section">
            <h2 className="section-title">Platform Metrics Visualization</h2>
            <div className="graphs-grid">
              <div className="dashboard-card chart-card">
                <h3>Platform Category Distribution</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={adminChartData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={80}
                      innerRadius={45}
                      paddingAngle={4}
                      label
                    >
                      {adminChartData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={chartColors[index % chartColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#1c1c1e", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="dashboard-card chart-card">
                <h3>Global Spend Share Bar chart</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={adminChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} />
                    <Tooltip cursor={{ fill: "rgba(255,255,255,0.02)" }} contentStyle={{ background: "#1c1c1e", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px" }} />
                    <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Admin Tables Row */}
          <div className="admin-section">
            <div className="dashboard-card">
              <div className="admin-card-header">
                <h2 className="section-title">Registered Accounts</h2>
                <input
                  type="text"
                  placeholder="Search user name or email..."
                  value={adminSearchUser}
                  className="admin-search-bar"
                  onChange={(e) => setAdminSearchUser(e.target.value)}
                />
              </div>

              {filteredAdminUsers.length === 0 ? (
                <div className="empty-state">No matching registered accounts found.</div>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Acc Name</th>
                        <th>Email Contact</th>
                        <th>Set Income</th>
                        <th>Budget Ceiling</th>
                        <th>Registered Date</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAdminUsers.map((item) => (
                        <tr key={item._id} className="admin-user-row">
                          <td>
                            <strong className="user-name-cell">{item.name}</strong>
                          </td>
                          <td className="text-secondary">{item.email}</td>
                          <td className="text-emerald">₹{(item.monthlyIncome || 0).toLocaleString()}</td>
                          <td className="text-indigo">₹{(item.monthlyBudget || 0).toLocaleString()}</td>
                          <td className="text-secondary">{new Date(item.createdAt).toLocaleDateString()}</td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              className="admin-action-btn inspect-btn"
                              onClick={() => handleInspectUser(item)}
                            >
                              Inspect Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* User Inspection Modal Drawer */}
          {inspectingUser && (
            <div className="inspect-drawer-overlay animate-fadeIn" onClick={() => setInspectingUser(null)}>
              <div className="inspect-drawer animate-slideLeft" onClick={(e) => e.stopPropagation()}>
                <div className="drawer-header">
                  <div>
                    <h3>User Profile Details</h3>
                    <p className="text-secondary">{inspectingUser.email}</p>
                  </div>
                  <button className="close-drawer-btn" onClick={() => setInspectingUser(null)}>×</button>
                </div>

                <div className="drawer-body">
                  <div className="inspect-user-summary">
                    <div className="summary-avatar">
                      {inspectingUser.name.charAt(0).toUpperCase()}
                    </div>
                    <h4>{inspectingUser.name}</h4>
                    <p className="registered-on">Registered: {new Date(inspectingUser.createdAt).toLocaleDateString()}</p>
                  </div>

                  <div className="inspect-metrics-grid">
                    <div className="metric-box">
                      <span>Monthly Income</span>
                      <strong className="text-emerald">₹{(inspectingUser.monthlyIncome || 0).toLocaleString()}</strong>
                    </div>
                    <div className="metric-box">
                      <span>Monthly Budget</span>
                      <strong className="text-indigo">₹{(inspectingUser.monthlyBudget || 0).toLocaleString()}</strong>
                    </div>
                    <div className="metric-box">
                      <span>Total Spent (Total)</span>
                      <strong className="text-rose">
                        ₹{inspectingUserExpenses.reduce((a, b) => a + Number(b.amount), 0).toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  <div className="drawer-expenses-list-wrapper">
                    <h5>User Logged Expenses ({inspectingUserExpenses.length})</h5>
                    {inspectingUserExpenses.length === 0 ? (
                      <div className="empty-state">No transaction history recorded by this account.</div>
                    ) : (
                      <div className="drawer-expenses-list">
                        {inspectingUserExpenses.map((exp) => (
                          <div key={exp._id} className="drawer-expense-item">
                            <div>
                              <h6>{exp.title}</h6>
                              <span className="badge-category">{exp.category}</span>
                              <span className="expense-date-label">{new Date(exp.date).toLocaleDateString()}</span>
                            </div>
                            <div className="expense-right-side">
                              <span className="amount-label text-rose">₹{exp.amount}</span>
                              <button
                                className="admin-delete-expense-btn"
                                onClick={() => handleDeleteExpenseAdmin(exp._id)}
                                title="Delete Suspicious/Spam Expense"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="drawer-actions">
                    <button
                      className="delete-user-critical-btn"
                      onClick={() => handleDeleteUserAdmin(inspectingUser._id)}
                    >
                      Delete Account & Data
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {screen === "dashboard" && user && !isAdmin && (
        <section className="dashboard-page animate-fadeIn">
          <AppNavbar />

          <div className="dashboard-header-row">
            <div>
              <h1 className="dashboard-title">Dashboard Overview</h1>
              <p className="dashboard-subtitle">
                Welcome back, {user?.name}. Your financial configurations are ready.
              </p>
            </div>
            <div className="header-actions">
              <button className="export-csv-btn" onClick={handleExportCSV}>
                <span className="btn-icon">📥</span> Export CSV Report
              </button>
            </div>
          </div>

          {/* Profile Financial Configuration Form */}
          <div className="dashboard-card form-card mb-4 animate-scaleUp">
            <div className="form-card-header">
              <h3>Financial Profile Configuration</h3>
              <p className="text-secondary">Define monthly incoming streams and spending targets to automatically calculate net savings rates.</p>
            </div>
            <form className="budget-form" onSubmit={handleProfileUpdate}>
              <div className="input-group-wrapper">
                <label>Expected Monthly Income (INR)</label>
                <input
                  type="number"
                  placeholder="Set monthly income, e.g. 80000"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  required
                />
              </div>

              <div className="input-group-wrapper">
                <label>Budget Allocation Ceiling (INR)</label>
                <input
                  type="number"
                  placeholder="Set monthly budget, e.g. 20000"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="save-profile-btn">
                Apply Target Configurations
              </button>
            </form>
          </div>

          {/* Budget Limit Alerts */}
          {budgetAlert && (
            <div className="budget-alert-card animate-scaleUp">
              <div className="alert-icon">⚠️</div>
              <div>
                <h4>Budget Alert Warning</h4>
                <p>
                  You utilized {budgetUsedPercent.toFixed(1)}% of your monthly budget limit. 
                  We strongly advise reducing luxury spendings on your highest category immediately.
                </p>
              </div>
            </div>
          )}

          {/* User Financial Indicators Grid */}
          <div className="dashboard-grid">
            <div className="dashboard-card stat-card border-left-emerald">
              <h3>Monthly Income</h3>
              <h2>₹{monthlyIncome.toLocaleString()}</h2>
              <p>Reference earning stream</p>
            </div>

            <div className="dashboard-card stat-card border-left-rose">
              <h3>Spend This Month</h3>
              <h2>₹{monthlyTotal.toLocaleString()}</h2>
              <p>Total active monthly billing</p>
            </div>

            <div className="dashboard-card stat-card border-left-indigo">
              <h3>Calculated Savings</h3>
              <h2 className={monthlySavings >= 0 ? "text-emerald" : "text-rose"}>
                ₹{monthlySavings.toLocaleString()}
              </h2>
              <p>{monthlySavings >= 0 ? "Under income ceiling" : "Negative net saving state"}</p>
            </div>

            <div className="dashboard-card stat-card border-left-amber">
              <h3>Monthly Savings Rate</h3>
              <h2>{savingsRate >= 0 ? savingsRate.toFixed(1) : "0"}%</h2>
              <p>Goal minimum rate: 20%</p>
            </div>

            <div className="dashboard-card stat-card">
              <h3>Set Budget</h3>
              <h2>₹{monthlyBudget.toLocaleString()}</h2>
              <p>Max targeted monthly billing</p>
            </div>

            <div className="dashboard-card stat-card">
              <h3>Remaining Budget</h3>
              <h2 className={remainingBudget >= 0 ? "text-emerald" : "text-rose"}>
                ₹{remainingBudget.toLocaleString()}
              </h2>
              <p>{remainingBudget >= 0 ? "Under budget ceiling" : "Exceeded budget target"}</p>
            </div>

            <div className="dashboard-card stat-card">
              <h3>Highest Transaction</h3>
              <h2>{highestExpense ? `₹${highestExpense.amount.toLocaleString()}` : "₹0"}</h2>
              <p>{highestExpense ? highestExpense.title : "No logged transactions"}</p>
            </div>

            <div className="dashboard-card stat-card">
              <h3>Recent Record</h3>
              <h2>{recentExpense ? `₹${recentExpense.amount.toLocaleString()}` : "₹0"}</h2>
              <p>{recentExpense ? recentExpense.title : "No logged transactions"}</p>
            </div>
          </div>

          {/* Interactive Category Dial Breakdowns */}
          <div className="category-summary-row mb-4">
            <h3 className="section-subtitle">Active Category Totals</h3>
            <div className="category-summary">
              {Object.keys(categoryTotals).length === 0 ? (
                <div className="empty-state">Add your first expense to generate category breakdowns.</div>
              ) : (
                Object.entries(categoryTotals).map(([category, total]) => (
                  <div className="category-card" key={category}>
                    <p>{category}</p>
                    <h3>₹{total.toLocaleString()}</h3>
                    <div className="category-percentage">
                      {monthlyIncome > 0 ? `${((total / monthlyIncome) * 100).toFixed(1)}% of income` : ""}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Advanced Analytics Graphs */}
          <div className="graphs-section">
            <h2 className="section-title">Visual Analytics & Trajectory</h2>

            {chartData.length === 0 ? (
              <div className="dashboard-card chart-card empty-chart">
                <p className="text-secondary">Generate some transactions to render graphical dashboards.</p>
              </div>
            ) : (
              <div className="graphs-grid">
                <div className="dashboard-card chart-card">
                  <h3>Category Outlay Ratio (Donut)</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={95}
                        innerRadius={55}
                        paddingAngle={3}
                        label
                      >
                        {chartData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={chartColors[index % chartColors.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="dashboard-card chart-card">
                  <h3>Spend Outlay Velocity (Area Chart)</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} />
                      <Tooltip contentStyle={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px" }} />
                      <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSpent)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="dashboard-card chart-card">
                  <h3>Daily Transaction Trajectory</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={sortedDailySpendingData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={11} tickLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} />
                      <Tooltip contentStyle={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px" }} />
                      <Line
                        type="monotone"
                        dataKey="amount"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ r: 4, fill: "#10b981", strokeWidth: 0 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="dashboard-card chart-card">
                  <h3>Category Radar Footprint</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(255,255,255,0.05)" />
                      <PolarAngleAxis dataKey="category" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                      <PolarRadiusAxis stroke="rgba(255,255,255,0.2)" fontSize={10} />
                      <Radar
                        name="Outlay volume"
                        dataKey="spending"
                        stroke="#f43f5e"
                        fill="#f43f5e"
                        fillOpacity={0.2}
                      />
                      <Tooltip contentStyle={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px" }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Expense Log Interactions & Input Form */}
          <div className="expense-section">
            <div className="expense-layout-grid">
              {/* Form Side */}
              <div className="dashboard-card Form-Container">
                <h3 className="section-title text-left">Record Transaction</h3>
                <p className="text-secondary mb-4">Add a new daily purchase log to track your configurations instantly.</p>
                <form className="expense-form" onSubmit={handleAddExpense}>
                  <div className="form-group span-2">
                    <label>Transaction Title</label>
                    <input
                      type="text"
                      name="title"
                      placeholder="e.g. Weekly Groceries"
                      value={expenseData.title}
                      onChange={handleExpenseChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Amount (INR)</label>
                    <input
                      type="number"
                      name="amount"
                      placeholder="e.g. 1500"
                      value={expenseData.amount}
                      onChange={handleExpenseChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Outlay Category</label>
                    <select
                      name="category"
                      value={expenseData.category}
                      onChange={handleExpenseChange}
                      required
                    >
                      <option value="">Choose category</option>
                      <option value="Food">Food</option>
                      <option value="Transportation">Transportation</option>
                      <option value="Housing">Housing</option>
                      <option value="Electricity">Electricity</option>
                      <option value="Water Bill">Water Bill</option>
                      <option value="Education">Education</option>
                      <option value="Fitness">Fitness</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group span-2">
                    <label>Transaction Date</label>
                    <input
                      type="date"
                      name="date"
                      value={expenseData.date}
                      onChange={handleExpenseChange}
                    />
                  </div>

                  <div className="form-group span-2">
                    <label>Reference Note (Optional)</label>
                    <textarea
                      name="note"
                      placeholder="Include details e.g., location, tags, receipt ID"
                      value={expenseData.note}
                      onChange={handleExpenseChange}
                    ></textarea>
                  </div>

                  <button type="submit" className="add-expense-btn">
                    Log Transaction Entry
                  </button>
                </form>
              </div>

              {/* Lists Side */}
              <div className="dashboard-card List-Container">
                <h3 className="section-title text-left">Transaction Logs</h3>
                
                {/* Search & Filter Toolbar */}
                <div className="filter-row">
                  <input
                    type="text"
                    placeholder="Search logs..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />

                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="All">All Outlays</option>
                    <option value="Food">Food</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Housing">Housing</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Water Bill">Water Bill</option>
                    <option value="Education">Education</option>
                    <option value="Fitness">Fitness</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Other">Other</option>
                  </select>

                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="latest">Latest Logged</option>
                    <option value="oldest">Oldest Logged</option>
                    <option value="high">Highest Amount</option>
                    <option value="low">Lowest Amount</option>
                  </select>
                </div>

                {/* Edit Drawer Overlay */}
                {editingExpenseId && (
                  <div className="edit-modal-backdrop">
                    <form className="expense-form edit-form animate-scaleUp" onSubmit={handleUpdateExpense}>
                      <h4>Revise Transaction Log</h4>
                      
                      <div className="form-group">
                        <label>Title</label>
                        <input
                          type="text"
                          name="title"
                          value={editExpenseData.title}
                          onChange={handleEditExpenseChange}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Amount (INR)</label>
                        <input
                          type="number"
                          name="amount"
                          value={editExpenseData.amount}
                          onChange={handleEditExpenseChange}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Category</label>
                        <select
                          name="category"
                          value={editExpenseData.category}
                          onChange={handleEditExpenseChange}
                          required
                        >
                          <option value="">Select category</option>
                          <option value="Food">Food</option>
                          <option value="Transportation">Transportation</option>
                          <option value="Housing">Housing</option>
                          <option value="Electricity">Electricity</option>
                          <option value="Water Bill">Water Bill</option>
                          <option value="Education">Education</option>
                          <option value="Fitness">Fitness</option>
                          <option value="Shopping">Shopping</option>
                          <option value="Entertainment">Entertainment</option>
                          <option value="Healthcare">Healthcare</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Transaction Date</label>
                        <input
                          type="date"
                          name="date"
                          value={editExpenseData.date}
                          onChange={handleEditExpenseChange}
                        />
                      </div>

                      <div className="form-group">
                        <label>Note</label>
                        <textarea
                          name="note"
                          value={editExpenseData.note}
                          onChange={handleEditExpenseChange}
                        ></textarea>
                      </div>

                      <button type="submit" className="update-btn">Save Revisions</button>
                      <button
                        type="button"
                        className="cancel-edit-btn"
                        onClick={() => setEditingExpenseId(null)}
                      >
                        Cancel Revisions
                      </button>
                    </form>
                  </div>
                )}

                {/* Main List */}
                <div className="logs-list-scroll">
                  {filteredExpenses.length === 0 ? (
                    <div className="empty-state">No transaction logs match your active filters.</div>
                  ) : (
                    filteredExpenses.map((exp) => (
                      <div key={exp._id} className="expense-item-card animate-fadeIn">
                        <div className="expense-main-info">
                          <div className="category-indicator-dot" style={{ background: chartColors[Object.keys(categoryTotals).indexOf(exp.category) % chartColors.length] || "#6366f1" }}></div>
                          <div>
                            <h4>{exp.title}</h4>
                            <div className="expense-sub-tags">
                              <span className="badge-tag">{exp.category}</span>
                              <span className="date-tag">{new Date(exp.date).toLocaleDateString()}</span>
                            </div>
                            {exp.note && <p className="expense-note-content">“{exp.note}”</p>}
                          </div>
                        </div>

                        <div className="expense-actions-row">
                          <h3 className="amount-indicator">₹{exp.amount.toLocaleString()}</h3>
                          <div className="log-action-buttons">
                            <button
                              className="log-icon-btn edit-icon-btn"
                              onClick={() => startEditExpense(exp)}
                              title="Edit Entry"
                            >
                              ✎
                            </button>
                            <button
                              className="log-icon-btn delete-icon-btn"
                              onClick={() => handleDeleteExpense(exp._id)}
                              title="Delete Entry"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* AI Chatbot Floating Container */}
          <div className="chatbot-wrapper">
            {chatOpen && (
              <div className="chatbot-box animate-scaleUp">
                <div className="chatbot-header">
                  <div className="ai-title-row">
                    <div className="pulse-dot"></div>
                    <h3>ExpenseFlow AI</h3>
                  </div>
                  <button onClick={() => setChatOpen(false)} className="close-ai-btn">×</button>
                </div>

                <div className="chatbot-messages">
                  {chatMessages.map((msg, index) => (
                    <div
                      key={index}
                      className={msg.sender === "bot" ? "bot-message animate-scaleUp" : "user-message animate-scaleUp"}
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>

                {/* AI Advice Prompts Chips */}
                <div className="chat-chips-scroll">
                  <button onClick={() => triggerAIAdvice("Am I on budget?")}>💼 Am I on budget?</button>
                  <button onClick={() => triggerAIAdvice("Smart savings advice")}>💡 Savings tips</button>
                  <button onClick={() => triggerAIAdvice("Highest outlay category")}>🔥 Highest spend?</button>
                  <button onClick={() => triggerAIAdvice("Show monthly stats")}>📊 Monthly recap</button>
                </div>

                <form className="chatbot-input" id="ai-chat-form" onSubmit={handleChatSubmit}>
                  <input
                    type="text"
                    placeholder="Ask about your financial configuration..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                  />
                  <button type="submit">Submit</button>
                </form>
              </div>
            )}

            <button className="chatbot-toggle" onClick={() => setChatOpen(!chatOpen)}>
              <span className="ai-icon">✦</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export default App;