import { useEffect, useMemo, useState } from "react";
import { Droplets, MapPin, Layers } from "lucide-react";
import { Bar, Pie } from "react-chartjs-2";
import "chart.js/auto";
import { http } from "../../api/http";
import { useAuth } from "../../context/AuthContext";
import Loading from "../../components/Loading";
import ErrorAlert from "../../components/ErrorAlert";
import StatCard from "../../components/StatCard";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { toast } from "react-hot-toast";

export default function AdminDashboard({ activeKey = "dashboard" }) {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [overview, setOverview] = useState({ totalDonors: 0, totalRequests: 0, totalUnits: 0 });
  const [requestsByStatus, setRequestsByStatus] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [scheduledDonations, setScheduledDonations] = useState([]);

  const [invForm, setInvForm] = useState({ bloodGroup: "", location: "", units: 1 });
  const [decisionLoading, setDecisionLoading] = useState(false);

  const chartData = useMemo(() => {
    const labels = requestsByStatus.map((x) => x.status);
    const values = requestsByStatus.map((x) => x.count);
    return {
      labels,
      datasets: [
        {
          label: "Requests",
          data: values,
          backgroundColor: "rgba(220, 53, 69, 0.35)",
          borderColor: "rgba(220, 53, 69, 1)",
          borderWidth: 1,
        },
      ],
    };
  }, [requestsByStatus]);

  const pieChartData = useMemo(() => {
    const labels = requestsByStatus.map((x) => x.status);
    const values = requestsByStatus.map((x) => x.count);
    const colors = [
      "rgba(229, 57, 53, 0.75)",
      "rgba(16, 185, 129, 0.75)",
      "rgba(59, 130, 246, 0.75)",
      "rgba(245, 158, 11, 0.75)",
    ];
    return {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: values.map((_, i) => colors[i % colors.length]),
          borderWidth: 0,
        },
      ],
    };
  }, [requestsByStatus]);

  const refresh = async () => {
    const [ov, rStatus, inv, us, reqs, donationsRes] = await Promise.all([
      http.get("/admin/reports/overview"),
      http.get("/admin/reports/requests-by-status"),
      http.get("/admin/inventory"),
      http.get("/admin/users"),
      http.get("/admin/requests"),
      http.get("/donations/all"),
    ]);
    setOverview(ov.data.overview);
    setRequestsByStatus(rStatus.data.data);
    setInventory(inv.data.inventory);
    setUsers(us.data.users);
    setRequests(reqs.data.requests);
    setScheduledDonations(donationsRes.data.donations);
  };

  useEffect(() => {
    let mounted = true;
    let intervalId;
    (async () => {
      try {
        setError("");
        setLoading(true);
        await refresh();
      } catch (e) {
        if (mounted) setError(e?.response?.data?.message || "Failed to load admin dashboard");
      } finally {
        if (mounted) {
          setLoading(false);
          // Auto-refresh every 10 seconds to keep the dashboard up-to-date automatically
          intervalId = setInterval(() => {
            if (mounted) refresh();
          }, 10000);
        }
      }
    })();
    return () => {
      mounted = false;
      if (intervalId) clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onInventoryUpdate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await http.post("/admin/inventory/update", {
        ...invForm,
        units: Number(invForm.units),
      });
      await refresh();
      setInvForm({ bloodGroup: "", location: "", units: 1 });
      toast.success("Inventory updated successfully");
    } catch (e2) {
      const msg = e2?.response?.data?.message || "Inventory update failed";
      setError(msg);
      toast.error(msg);
    }
  };

  const onDecision = async (id, status) => {
    setDecisionLoading(true);
    setError("");
    try {
      await http.post(`/admin/requests/${id}/decision`, { status });
      await refresh();
      toast.success(`Request ${status.toLowerCase()} successfully`);
    } catch (e) {
      const msg = e?.response?.data?.message || "Request decision failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setDecisionLoading(false);
    }
  };

  const onDonationDecision = async (id, action) => {
    setDecisionLoading(true);
    setError("");
    try {
      await http.post(`/donations/${id}/${action}`);
      await refresh();
      toast.success(`Donation ${action === 'complete' ? 'approved' : 'rejected'} successfully`);
    } catch (e) {
      const msg = e?.response?.data?.message || "Donation decision failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setDecisionLoading(false);
    }
  };

  const adminRouteByKey = (key) => {
    if (key === "dashboard") return "/dashboard/admin/dashboard";
    if (key === "profile") return "/dashboard/admin/profile";
    if (key === "requests") return "/dashboard/admin/requests";
    return "/dashboard/admin/donation";
  };

  if (loading) return <DashboardLayout role="Admin" activeKey={activeKey} routeByKey={adminRouteByKey}><Loading text="Loading admin dashboard..." /></DashboardLayout>;

  return (
    <DashboardLayout role="Admin" activeKey={activeKey} routeByKey={adminRouteByKey}>
      {activeKey === "dashboard" ? (
      <div className="position-relative">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h1 className="h3 mb-1 fw-bold" style={{ fontFamily: "'Poppins', sans-serif", color: 'var(--lf-text-heading)' }}>Admin Dashboard</h1>
            <div className="text-muted small" style={{ color: 'var(--lf-text-body)' }}>Welcome, {user?.name}</div>
          </div>
          <button className="btn btn-outline-danger fw-medium shadow-sm rounded-pill px-4" onClick={refresh}>
            Refresh
          </button>
        </div>

        {error ? <ErrorAlert message={error} /> : null}

        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <StatCard label="Total Donors" value={overview.totalDonors} />
          </div>
          <div className="col-md-4">
            <StatCard label="Total Requests" value={overview.totalRequests} />
          </div>
          <div className="col-md-4">
            <StatCard label="Blood Units" value={overview.totalUnits} />
          </div>
        </div>

        <div className="lifeflow-glass-card mb-4 p-4 border-0 position-relative overflow-hidden">
          {/* Decorative Glow */}
          <div 
            className="position-absolute bottom-0 end-0 rounded-circle" 
            style={{ width: '150px', height: '150px', background: 'rgba(229, 57, 53, 0.1)', filter: 'blur(40px)', transform: 'translate(20%, 30%)', pointerEvents: 'none' }}
          ></div>
          <div className="card-body position-relative z-1 p-0">
            <h2 className="h4 fw-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif", color: 'var(--lf-text-heading)' }}>Requests by Status</h2>
            <div className="row g-3 align-items-center">
              <div className="col-lg-7">
                <div style={{ maxWidth: 800 }}>
                  <Bar data={chartData} />
                </div>
              </div>
              <div className="col-lg-5">
                <div style={{ maxWidth: 320, margin: "0 auto" }}>
                  <Pie data={pieChartData} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      ) : null}

      {activeKey === "requests" ? (
      <div className="row g-4">
        <div className="col-lg-12" id="section-requests">
          <div className="lifeflow-glass-card mb-4 p-4 border-0 position-relative overflow-hidden">
            {/* Decorative Glow */}
            <div 
              className="position-absolute top-0 end-0 rounded-circle" 
              style={{ width: '120px', height: '120px', background: 'rgba(229, 57, 53, 0.1)', filter: 'blur(30px)', transform: 'translate(30%, -30%)', pointerEvents: 'none' }}
            ></div>
            <div className="card-body position-relative z-1 p-0">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <h2 className="h4 fw-bold mb-0" style={{ fontFamily: "'Poppins', sans-serif", color: 'var(--lf-text-heading)' }}>Approve / Reject Requests</h2>
                <button className="btn btn-outline-danger fw-medium shadow-sm rounded-pill px-4" onClick={refresh}>
                  Refresh
                </button>
              </div>

              <div className="table-responsive bg-white bg-opacity-50 rounded-4 shadow-sm p-3">
                <table className="table table-hover align-middle mb-0 bg-transparent">
                  <thead className="border-bottom" style={{ borderColor: 'var(--lf-glass-border)' }}>
                    <tr>
                      <th className="fw-bold pb-2 text-dark">Patient</th>
                      <th className="fw-bold pb-2 text-dark">Blood</th>
                      <th className="fw-bold pb-2 text-dark">Location</th>
                      <th className="fw-bold pb-2 text-dark">Status</th>
                      <th className="fw-bold pb-2 text-dark" style={{ width: 180 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((r) => (
                      <tr key={r._id}>
                        <td className="py-3">
                          <div className="fw-semibold text-dark">{r.requestedBy?.name}</div>
                          <div className="text-muted small">{r.requestedBy?.email}</div>
                        </td>
                        <td className="py-3">
                          <span className="fw-bold" style={{ color: 'var(--lf-primary)' }}>{r.bloodGroup}</span> 
                          <span className="text-muted small ms-2">({r.quantityUnits} unit)</span>
                        </td>
                        <td className="text-muted small py-3">{r.locationWanted}</td>
                        <td className="py-3">
                          <span
                            className={`badge px-3 py-2 rounded-pill ${
                              r.status === "Approved"
                                ? "bg-success bg-opacity-10 text-success border border-success"
                                : r.status === "Rejected"
                                ? "bg-danger bg-opacity-10 text-danger border border-danger"
                                : "bg-warning bg-opacity-10 text-warning border border-warning"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-success btn-sm rounded-pill px-3 fw-medium"
                              disabled={decisionLoading || r.status !== "Pending"}
                              onClick={() => onDecision(r._id, "Approved")}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-medium"
                              disabled={decisionLoading || r.status !== "Pending"}
                              onClick={() => onDecision(r._id, "Rejected")}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {requests.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center text-muted">
                          No requests found.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      ) : null}

      {activeKey === "donations" ? (
      <div className="row g-4">
        
        {/* Pending Scheduled Donations */}
        <div className="col-12 mb-2">
          <div className="lifeflow-glass-card p-4 border-0 position-relative overflow-hidden">
            {/* Decorative Glow */}
            <div 
              className="position-absolute top-0 end-0 rounded-circle" 
              style={{ width: '150px', height: '150px', background: 'rgba(59, 130, 246, 0.1)', filter: 'blur(30px)', transform: 'translate(30%, -30%)', pointerEvents: 'none' }}
            ></div>
            <div className="card-body position-relative z-1 p-0">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <h2 className="h4 fw-bold mb-0" style={{ fontFamily: "'Poppins', sans-serif", color: 'var(--lf-text-heading)' }}>Pending Donations</h2>
              </div>

              <div className="table-responsive bg-white bg-opacity-50 rounded-4 shadow-sm p-3">
                <table className="table table-hover align-middle mb-0 bg-transparent">
                  <thead className="border-bottom" style={{ borderColor: 'var(--lf-glass-border)' }}>
                    <tr>
                      <th className="fw-bold pb-2 text-dark">Donor</th>
                      <th className="fw-bold pb-2 text-dark">Blood Group</th>
                      <th className="fw-bold pb-2 text-dark">Location</th>
                      <th className="fw-bold pb-2 text-dark">Date</th>
                      <th className="fw-bold pb-2 text-dark">Unit(s)</th>
                      <th className="fw-bold pb-2 text-dark">Status</th>
                      <th className="fw-bold pb-2 text-dark" style={{ width: 180 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scheduledDonations.filter(d => d.status === "Scheduled").map((d) => (
                      <tr key={d._id}>
                        <td className="py-3">
                          <div className="fw-semibold text-dark">{d.donorId?.name}</div>
                          <div className="text-muted small">{d.donorId?.phone || d.donorId?.email}</div>
                        </td>
                        <td className="py-3">
                          <span className="fw-bold" style={{ color: 'var(--lf-primary)' }}>{d.bloodGroup}</span> 
                        </td>
                        <td className="text-muted small py-3">{d.donorId?.location || 'Unknown'}</td>
                        <td className="text-muted small py-3">{new Date(d.scheduledDate).toLocaleDateString()}</td>
                        <td className="text-muted small py-3">{d.quantityUnits}</td>
                        <td className="py-3">
                          <span className="badge px-3 py-2 rounded-pill bg-warning bg-opacity-10 text-warning border border-warning">
                            {d.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-success btn-sm rounded-pill px-3 fw-medium"
                              disabled={decisionLoading || !d.donorId?.location}
                              title={!d.donorId?.location ? "Donor location is missing" : ""}
                              onClick={() => onDonationDecision(d._id, "complete")}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-medium"
                              disabled={decisionLoading}
                              onClick={() => onDonationDecision(d._id, "cancel")}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {scheduledDonations.filter(d => d.status === "Scheduled").length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center text-muted">
                          No pending donations to approve.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="lifeflow-glass-card h-100 p-4 border-0 position-relative overflow-hidden">
            {/* Decorative Glow */}
            <div 
              className="position-absolute top-0 end-0 rounded-circle" 
              style={{ width: '150px', height: '150px', background: 'rgba(229, 57, 53, 0.1)', filter: 'blur(30px)', transform: 'translate(30%, -30%)', pointerEvents: 'none' }}
            ></div>
            <div className="card-body position-relative z-1 p-0">
              <h2 className="h4 fw-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif", color: 'var(--lf-text-heading)' }}>Add Stock</h2>
              <p className="text-muted small mb-4">Register new blood units received from donors into the system.</p>
              <form onSubmit={onInventoryUpdate}>
                <datalist id="bloodGroupsList">
                  <option value="A+" />
                  <option value="A-" />
                  <option value="B+" />
                  <option value="B-" />
                  <option value="AB+" />
                  <option value="AB-" />
                  <option value="O+" />
                  <option value="O-" />
                </datalist>
                <datalist id="locationsList">
                  <option value="Ahmedabad" />
                  <option value="Surat" />
                  <option value="Vadodara" />
                  <option value="Rajkot" />
                  <option value="Mumbai" />
                  <option value="Pune" />
                  <option value="Delhi" />
                  <option value="Bangalore" />
                </datalist>

                <div className="mb-4">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Blood Group</label>
                  <div className="position-relative">
                    <Droplets size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                    <input
                      list="bloodGroupsList"
                      className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-3"
                      style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                      value={invForm.bloodGroup}
                      onChange={(e) => setInvForm((p) => ({ ...p, bloodGroup: e.target.value.toUpperCase() }))}
                      placeholder="e.g., O+"
                      required
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Location Center</label>
                  <div className="position-relative">
                    <MapPin size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                    <input
                      list="locationsList"
                      className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-3"
                      style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                      value={invForm.location}
                      onChange={(e) => setInvForm((p) => ({ ...p, location: e.target.value }))}
                      placeholder="City/Area"
                      required
                    />
                  </div>
                </div>
                <div className="mb-5">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Units Received</label>
                  <div className="position-relative">
                    <Layers size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                    <input
                      className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-3"
                      style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                      type="number"
                      min={0}
                      value={invForm.units}
                      onChange={(e) => setInvForm((p) => ({ ...p, units: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <button className="btn btn-lg w-100 fw-bold rounded-pill text-white border-0 mt-2" style={{ background: 'linear-gradient(135deg, #e53935, #b71c1c)', boxShadow: '0 8px 20px rgba(229, 57, 53, 0.3)', transition: 'transform 0.2s, box-shadow 0.2s' }} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 25px rgba(229, 57, 53, 0.4)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(229, 57, 53, 0.3)'; }} type="submit">
                  Update Stock
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="lifeflow-glass-card h-100 p-4 border-0 position-relative overflow-hidden">
            {/* Decorative Glow */}
            <div 
              className="position-absolute bottom-0 start-0 rounded-circle" 
              style={{ width: '150px', height: '150px', background: 'rgba(229, 57, 53, 0.1)', filter: 'blur(40px)', transform: 'translate(-30%, 30%)', pointerEvents: 'none' }}
            ></div>
            <div className="card-body position-relative z-1 p-0">
              <h2 className="h4 fw-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif", color: 'var(--lf-text-heading)' }}>Current Inventory</h2>
              <div className="table-responsive bg-white bg-opacity-50 rounded-4 shadow-sm p-3 border" style={{ borderColor: 'var(--lf-glass-border)' }}>
                <table className="table table-hover align-middle mb-0 bg-transparent">
                  <thead className="border-bottom" style={{ borderColor: 'var(--lf-glass-border)' }}>
                    <tr>
                      <th className="fw-bold pb-2 text-dark">Blood Group</th>
                      <th className="fw-bold pb-2 text-dark">Location</th>
                      <th className="fw-bold pb-2 text-dark text-end">Available Units</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map((item) => (
                      <tr key={`${item.bloodGroup}-${item.location}`}>
                        <td className="py-3">
                            <span className="fw-bold d-inline-block text-center rounded bg-danger bg-opacity-10 text-danger" style={{ width: 44, padding: "4px 0" }}>
                                {item.bloodGroup}
                            </span>
                        </td>
                        <td className="text-muted fw-medium py-3">{item.location}</td>
                        <td className="fw-bold fs-5 py-3 text-end" style={{ color: 'var(--lf-text-heading)' }}>
                            {item.units} <span className="small fs-6 text-muted fw-normal ms-1">units</span>
                        </td>
                      </tr>
                    ))}
                    {inventory.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center text-muted py-5">
                          <Droplets size={48} className="text-danger opacity-25 mb-3" />
                          <div>No inventory records yet.</div>
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      ) : null}

      {activeKey === "profile" ? (
      <div className="row g-4">
        <div className="col-12">
          <div className="lifeflow-glass-card mb-4 p-4 border-0 position-relative overflow-hidden">
            {/* Decorative Glow */}
            <div 
              className="position-absolute bottom-0 start-0 rounded-circle" 
              style={{ width: '150px', height: '150px', background: 'rgba(229, 57, 53, 0.1)', filter: 'blur(30px)', transform: 'translate(-30%, 30%)', pointerEvents: 'none' }}
            ></div>
            <div className="card-body position-relative z-1 p-0">
              <h2 className="h4 fw-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif", color: 'var(--lf-text-heading)' }}>Manage Users</h2>
              <div className="table-responsive bg-white bg-opacity-50 rounded-4 shadow-sm p-3">
                <table className="table table-hover align-middle mb-0 bg-transparent">
                  <thead className="border-bottom" style={{ borderColor: 'var(--lf-glass-border)' }}>
                    <tr>
                      <th className="fw-bold pb-2 text-dark">Name</th>
                      <th className="fw-bold pb-2 text-dark">Email</th>
                      <th className="fw-bold pb-2 text-dark">Role</th>
                      <th className="fw-bold pb-2 text-dark">Created</th>
                      <th className="fw-bold pb-2 text-dark text-end" style={{ width: 100 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td className="fw-bold text-dark py-3">{u.name}</td>
                        <td className="text-muted small py-3">{u.email}</td>
                        <td className="py-3">
                          <span className={`badge px-3 py-1 rounded-pill ${u.role === 'Admin' ? 'bg-danger bg-opacity-10 text-danger border border-danger' : 'bg-secondary bg-opacity-10 text-secondary border border-secondary'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="text-muted small py-3">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="py-3 text-end">
                          <button
                            className="btn btn-outline-danger btn-sm rounded-pill fw-medium px-3"
                            onClick={async () => {
                              if (!confirm(`Delete user ${u.email}?`)) return;
                              try {
                                await http.delete(`/admin/users/${u._id}`);
                                toast.success("User deleted");
                                await refresh();
                              } catch (e2) {
                                const msg = e2?.response?.data?.message || "Delete failed";
                                toast.error(msg);
                                setError(msg);
                              }
                            }}
                            disabled={u.email === user?.email}
                            title={u.email === user?.email ? "You can’t delete yourself" : "Delete user"}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center text-muted">
                          No users found.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      ) : null}
    </DashboardLayout>
  );
}

