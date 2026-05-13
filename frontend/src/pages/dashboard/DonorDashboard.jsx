import { useEffect, useState, useRef } from "react";
import { http } from "../../api/http";
import ErrorAlert from "../../components/ErrorAlert";
import Loading from "../../components/Loading";
import { useAuth } from "../../context/AuthContext";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import { toast } from "react-hot-toast";
import { Bell, User, MapPin, Phone, Droplet, Calendar, HeartPulse, Activity, Plus } from "lucide-react";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function DonorDashboard({ activeKey = "dashboard" }) {
  const { user, updateUser } = useAuth();
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [me, setMe] = useState(null);
  const [donations, setDonations] = useState([]);
  const [nearbyRequests, setNearbyRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef(null);

  const [profile, setProfile] = useState({ name: "", phone: "", bloodGroup: "", location: "", age: "", allergies: "", emergencyContact: "" });
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ oldPassword: "", newPassword: "" });
  const [donationForm, setDonationForm] = useState({
    bloodGroup: "",
    quantityUnits: 1,
    scheduledDate: "",
  });

  const refresh = async () => {
    const [meRes, donationRes, reqRes, notifRes] = await Promise.all([
      http.get("/donor/me"),
      http.get("/donations/me"),
      http.get("/donor/requests/nearby"),
      http.get("/notifications/"),
    ]);
    setMe(meRes.data.user);
    setDonations(donationRes.data.donations);
    setNearbyRequests(reqRes.data.requests);
    setNotifications(notifRes.data.notifications);
    setProfile({
      name: meRes.data.user?.name ?? "",
      phone: meRes.data.user?.phone ?? "",
      bloodGroup: meRes.data.user?.bloodGroup ?? "",
      location: meRes.data.user?.location ?? "",
      age: meRes.data.user?.age ?? "",
      allergies: meRes.data.user?.allergies ?? "",
      emergencyContact: meRes.data.user?.emergencyContact ?? "",
    });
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
        if (mounted) setError(e?.response?.data?.message || "Failed to load donor dashboard");
      } finally {
        if (mounted) {
          setLoading(false);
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

  // Handle clicking outside the notification dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const onUpdateProfile = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        name: profile.name,
        phone: profile.phone,
        bloodGroup: profile.bloodGroup,
        location: profile.location,
        age: profile.age,
        allergies: profile.allergies,
        emergencyContact: profile.emergencyContact,
      };
      const res = await http.put("/donor/me", payload);
      setMe(res.data.user);
      updateUser(res.data.user);
      setProfile((p) => ({ ...p }));
      setIsEditingProfile(false);
      toast.success("Profile updated");
    } catch (e2) {
      const msg = e2?.response?.data?.message || "Profile update failed";
      setError(msg);
      toast.error(msg);
    }
  };

  const onChangePasswordSubmit = async (e) => {
    e.preventDefault();
    try {
      await http.put("/auth/change-password", passwordForm);
      toast.success("Password changed successfully");
      setIsChangingPassword(false);
      setPasswordForm({ oldPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to change password");
    }
  };

  const onSchedule = async (e) => {
    e.preventDefault();
    setError("");
    if (!me?.bloodGroup) {
      toast.error("Please set your Blood Group in the Profile section first.");
      return;
    }

    try {
      await http.post("/donations/schedule", {
        bloodGroup: me?.bloodGroup,
        quantityUnits: 1,
        scheduledDate: donationForm.scheduledDate,
      });
      await refresh();
      setDonationForm({ bloodGroup: "", quantityUnits: 1, scheduledDate: "" });
      toast.success("Donation scheduled");
    } catch (e2) {
      const msg = e2?.response?.data?.message || "Donation scheduling failed";
      setError(msg);
      toast.error(msg);
    }
  };

  const donorRouteByKey = (key) => `/dashboard/donor/${key}`;
  const unreadCount = notifications.filter((n) => !n.read).length;

  if (loading) return <DashboardLayout role="Donor" activeKey={activeKey} routeByKey={donorRouteByKey}><Loading text="Loading donor dashboard..." /></DashboardLayout>;

  return (
    <DashboardLayout role="Donor" activeKey={activeKey} routeByKey={donorRouteByKey}>
      <div className="d-flex align-items-center justify-content-between mb-5 position-relative">
        <div>
          <h1 className="h3 mb-2 fw-bold text-dark" style={{ fontFamily: "Poppins, Inter, system-ui" }}>
            {activeKey === "dashboard" ? "Overview" :
              activeKey === "profile" ? "Profile" :
                activeKey === "requests" ? "Active Needs" :
                  "Donation Status"}
          </h1>
          <div className="text-secondary small fw-medium">Welcome back, {user?.name}</div>
        </div>

        {/* Notifications Icon & Dropdown */}
        <div ref={notifRef} className="position-relative">
          <button
            type="button"
            className="btn btn-white bg-white rounded-circle p-2 position-relative shadow-sm border"
            onClick={() => setShowNotifs(!showNotifs)}
          >
            <Bell size={20} className="text-dark" />
            {unreadCount > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger border border-white border-2">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div
              className="position-absolute end-0 mt-3 bg-white shadow-lg border-0 p-0"
              style={{ width: '320px', zIndex: 1050, right: '-10px', borderRadius: '16px', overflow: 'hidden' }}
            >
              <div className="p-3 border-bottom d-flex align-items-center justify-content-between bg-light bg-opacity-50">
                <h6 className="mb-0 fw-bold text-dark">Notifications</h6>
                {unreadCount > 0 && (
                  <button
                    className="btn btn-sm btn-link text-decoration-none fw-semibold p-0 text-danger"
                    onClick={async () => {
                      try {
                        await http.post("/notifications/mark-all-read");
                        toast.success("All notifications marked read");
                        await refresh();
                      } catch (e2) {
                        toast.error(e2?.response?.data?.message || "Notification update failed");
                      }
                    }}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div style={{ maxHeight: '350px', overflowY: 'auto' }} className="p-2">
                {notifications.length === 0 ? (
                  <div className="text-muted small p-4 text-center">No new notifications.</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n._id} className={`p-3 mb-2 rounded-3 border-0 transition-all ${n.read ? "bg-white" : "bg-danger bg-opacity-10"}`}>
                      <div className="d-flex justify-content-between align-items-start mb-1">
                        <div className="fw-bold small text-dark">{n.type}</div>
                        <div className="small text-muted" style={{ fontSize: '0.70rem' }}>{new Date(n.createdAt).toLocaleDateString()}</div>
                      </div>
                      <div className="small text-secondary mt-1">{n.message}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {error ? <ErrorAlert message={error} /> : null}

      {/* Overview Section */}
      {activeKey === "dashboard" && (
        <div className="animate-fade-up">
          <div className="row g-4 mb-4">
            <div className="col-md-4">
              <div className="bg-white rounded-4 shadow-sm p-4 d-flex align-items-center border-0" style={{ transition: 'all 0.3s' }}>
                <div className="bg-danger bg-opacity-10 p-3 rounded-circle me-4">
                  <HeartPulse size={28} className="text-danger" />
                </div>
                <div>
                  <div className="text-muted small fw-bold text-uppercase mb-1" style={{ letterSpacing: '0.5px' }}>Pending Donations</div>
                  <div className="display-6 fw-bolder text-dark mb-0">{donations.filter(d => d.status === "Scheduled").length}</div>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="bg-white rounded-4 shadow-sm p-4 d-flex align-items-center border-0" style={{ transition: 'all 0.3s' }}>
                <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-4">
                  <Activity size={28} className="text-primary" />
                </div>
                <div>
                  <div className="text-muted small fw-bold text-uppercase mb-1" style={{ letterSpacing: '0.5px' }}>Nearby Requests</div>
                  <div className="display-6 fw-bolder text-dark mb-0">{nearbyRequests.length}</div>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="bg-white rounded-4 shadow-sm p-4 d-flex align-items-center border-0" style={{ transition: 'all 0.3s' }}>
                <div className="bg-success bg-opacity-10 p-3 rounded-circle me-4">
                  <Droplet size={28} className="text-success" />
                </div>
                <div>
                  <div className="text-muted small fw-bold text-uppercase mb-1" style={{ letterSpacing: '0.5px' }}>Your Blood Group</div>
                  <div className="display-6 fw-bolder text-success mb-0">{me?.bloodGroup || "-"}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profile Section */}
      {activeKey === "profile" && (
        <div className="animate-fade-up d-flex justify-content-center">
          <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 border-0 w-100" style={{ maxWidth: '800px' }}>
            <div className="text-center mb-4">
              <div className="d-inline-flex bg-danger bg-opacity-10 p-2 rounded-circle mb-2">
                <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${me?.name || 'User'}`} className="rounded-circle" style={{ width: 64, height: 64 }} alt="Avatar" />
              </div>
              <h2 className="h4 fw-bold text-dark mb-1">{me?.name || "Personal Information"}</h2>
              <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill px-3 py-2 mb-3">Pending Donations: {donations.filter(d => d.status === 'Scheduled').length}</span>
              <p className="text-muted small mb-0">Update your contact and biological details.</p>
            </div>

            <form onSubmit={onUpdateProfile}>
              <div className="row g-4 mb-4">
                <div className="col-md-6">
                  <label className="form-label text-muted small fw-bold">Email Address</label>
                  <div className="position-relative">
                    <User size={18} className="position-absolute text-muted" style={{ left: '16px', top: '14px' }} />
                    <input className="form-control form-control-lg bg-light border-0 px-5 rounded-4 fs-6 py-3" value={me?.email || ""} disabled />
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-muted small fw-bold">Full Name</label>
                  <div className="position-relative">
                    <User size={18} className="position-absolute text-muted" style={{ left: '16px', top: '14px' }} />
                    <input className="form-control form-control-lg bg-light border-0 px-5 rounded-4 fs-6 py-3" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} disabled={!isEditingProfile} />
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-muted small fw-bold">Phone Number</label>
                  <div className="position-relative">
                    <Phone size={18} className="position-absolute text-muted" style={{ left: '16px', top: '14px' }} />
                    <input className="form-control form-control-lg bg-light border-0 px-5 rounded-4 fs-6 py-3" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} disabled={!isEditingProfile} />
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-muted small fw-bold">Blood Group</label>
                  <div className="position-relative">
                    <Droplet size={18} className="position-absolute text-muted" style={{ left: '16px', top: '14px' }} />
                    <select className="form-select form-select-lg bg-light border-0 px-5 rounded-4 fs-6 py-3" value={profile.bloodGroup} onChange={(e) => setProfile((p) => ({ ...p, bloodGroup: e.target.value }))} disabled={!isEditingProfile}>
                      <option value="">Select</option>
                      {BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-muted small fw-bold">City / Location</label>
                  <div className="position-relative">
                    <MapPin size={18} className="position-absolute text-muted" style={{ left: '16px', top: '14px' }} />
                    <input className="form-control form-control-lg bg-light border-0 px-5 rounded-4 fs-6 py-3" value={profile.location} onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))} disabled={!isEditingProfile} />
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-muted small fw-bold">Age</label>
                  <div className="position-relative">
                    <Calendar size={18} className="position-absolute text-muted" style={{ left: '16px', top: '14px' }} />
                    <input type="number" className="form-control form-control-lg bg-light border-0 px-5 rounded-4 fs-6 py-3" value={profile.age} onChange={(e) => setProfile((p) => ({ ...p, age: e.target.value }))} disabled={!isEditingProfile} placeholder="e.g. 25" />
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-muted small fw-bold">Allergies (Optional)</label>
                  <div className="position-relative">
                    <Activity size={18} className="position-absolute text-muted" style={{ left: '16px', top: '14px' }} />
                    <input className="form-control form-control-lg bg-light border-0 px-5 rounded-4 fs-6 py-3" value={profile.allergies} onChange={(e) => setProfile((p) => ({ ...p, allergies: e.target.value }))} disabled={!isEditingProfile} placeholder="e.g. Peanuts" />
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-muted small fw-bold">Emergency Contact</label>
                  <div className="position-relative">
                    <Phone size={18} className="position-absolute text-muted" style={{ left: '16px', top: '14px' }} />
                    <input className="form-control form-control-lg bg-light border-0 px-5 rounded-4 fs-6 py-3" value={profile.emergencyContact} onChange={(e) => setProfile((p) => ({ ...p, emergencyContact: e.target.value }))} disabled={!isEditingProfile} placeholder="e.g. +91..." />
                  </div>
                </div>
              </div>
              <div className="pt-4 border-top d-flex justify-content-between align-items-center">
                <button type="button" className="btn btn-outline-danger fw-bold rounded-pill px-4 py-2" onClick={() => setIsChangingPassword(!isChangingPassword)}>
                  Change Password
                </button>
                <div className="d-flex gap-3">
                  {!isEditingProfile ? (
                    <button className="btn btn-danger btn-lg px-5 rounded-pill shadow-sm fw-bold border-0" type="button" onClick={() => setIsEditingProfile(true)}>
                      Edit Profile
                    </button>
                  ) : (
                    <>
                      <button className="btn btn-light btn-lg px-4 rounded-pill shadow-sm fw-bold border-0 text-secondary" type="button" onClick={() => {
                        setIsEditingProfile(false);
                        setProfile({
                          name: me?.name ?? "",
                          phone: me?.phone ?? "",
                          bloodGroup: me?.bloodGroup ?? "",
                          location: me?.location ?? "",
                          age: me?.age ?? "",
                          allergies: me?.allergies ?? "",
                          emergencyContact: me?.emergencyContact ?? "",
                        });
                      }}>
                        Cancel
                      </button>
                      <button className="btn btn-danger btn-lg px-5 rounded-pill shadow-sm fw-bold border-0" type="submit">
                        Save Changes
                      </button>
                    </>
                  )}
                </div>
              </div>
            </form>

            {isChangingPassword && (
              <div className="mt-4 pt-4 border-top animate-fade-up">
                <h3 className="h5 fw-bold text-dark mb-3">Update Security</h3>
                <form onSubmit={onChangePasswordSubmit}>
                  <div className="row g-3">
                    <div className="col-md-5">
                      <input
                        type="password"
                        className="form-control border-0 bg-light rounded-3 py-2"
                        placeholder="Current Password"
                        required
                        value={passwordForm.oldPassword}
                        onChange={(e) => setPasswordForm(p => ({ ...p, oldPassword: e.target.value }))}
                      />
                    </div>
                    <div className="col-md-5">
                      <input
                        type="password"
                        className="form-control border-0 bg-light rounded-3 py-2"
                        placeholder="New Password"
                        required
                        minLength={6}
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm(p => ({ ...p, newPassword: e.target.value }))}
                      />
                    </div>
                    <div className="col-md-2">
                      <button type="submit" className="btn btn-dark w-100 rounded-3 py-2 fw-bold">Update</button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Requests Section */}
      {activeKey === "requests" && (
        <div className="animate-fade-up">
          <div className="bg-white rounded-4 shadow-sm overflow-hidden border-0">
            <div className="p-4 border-bottom bg-light bg-opacity-50">
              <h2 className="h5 fw-bold text-dark mb-0 d-flex align-items-center">
                <Activity size={20} className="text-danger me-2" />
                Patients Near You
              </h2>
            </div>
            <div className="table-responsive p-0" style={{ maxHeight: 500, overflow: "auto" }}>
              <table className="table table-hover align-middle mb-0 border-0">
                <thead className="bg-white sticky-top shadow-sm z-1">
                  <tr>
                    <th className="text-muted small fw-bold text-uppercase py-3 border-0 ps-4">Patient</th>
                    <th className="text-muted small fw-bold text-uppercase py-3 border-0">Blood Requirement</th>
                    <th className="text-muted small fw-bold text-uppercase py-3 border-0">Location</th>
                    <th className="text-muted small fw-bold text-uppercase py-3 border-0 pe-4">Status</th>
                  </tr>
                </thead>
                <tbody className="border-top-0">
                  {nearbyRequests.map((r) => (
                    <tr key={r._id} style={{ transition: 'background-color 0.2s' }}>
                      <td className="fw-bold text-dark py-4 ps-4">{r.requestedBy?.name}</td>
                      <td className="py-4">
                        <span className="d-inline-flex align-items-center justify-content-center bg-danger bg-opacity-10 text-danger fw-bolder rounded-3 me-3" style={{ width: '44px', height: '44px', fontSize: '1.1rem' }}>
                          {r.bloodGroup}
                        </span>
                        <span className="text-secondary small fw-medium">{r.quantityUnits} Units</span>
                      </td>
                      <td className="text-secondary fw-medium py-4">
                        <div className="d-flex align-items-center">
                          <MapPin size={16} className="me-2 text-muted" />
                          {r.locationWanted}
                        </div>
                      </td>
                      <td className="py-4 pe-4">
                        <span className={`badge ${r.status === "Approved" ? "bg-success bg-opacity-10 text-success" : r.status === "Rejected" ? "bg-danger bg-opacity-10 text-danger" : "bg-warning bg-opacity-10 text-warning"} rounded-pill px-3 py-2 fw-bold`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {nearbyRequests.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center text-muted py-5 text-uppercase small fw-bold">
                        <HeartPulse size={36} className="opacity-25 mb-3 d-block mx-auto text-danger" />
                        No nearby requests found. Excellent!
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Donations Section */}
      {activeKey === "donations" && (
        <div className="animate-fade-up row g-4">
          <div className="col-lg-5">
            <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 border-0 h-100">
              <div className="d-flex align-items-center mb-4">
                <div className="bg-danger bg-opacity-10 p-2 rounded-circle text-danger me-3"><Plus size={24} /></div>
                <h3 className="h5 mb-0 fw-bold text-dark">Schedule Donation</h3>
              </div>
              <form onSubmit={onSchedule}>
                <div className="mb-4">
                  <label className="form-label text-muted small fw-bold">Blood Group</label>
                  <div className="position-relative">
                    <Droplet size={18} className="position-absolute text-muted" style={{ left: '16px', top: '14px' }} />
                    <input
                      className="form-control form-control-lg border-0 px-5 rounded-4 fs-6 py-3 fw-bold"
                      style={{ backgroundColor: "#e9ecef", color: "var(--lf-primary)", cursor: "not-allowed" }}
                      value={me?.bloodGroup || "Update profile first"}
                      disabled
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="form-label text-muted small fw-bold">Total Units</label>
                  <input
                    className="form-control form-control-lg border-0 px-4 rounded-4 fs-6 py-3"
                    style={{ backgroundColor: "#e9ecef", color: "#6c757d", cursor: "not-allowed" }}
                    type="number"
                    value={1}
                    disabled
                    title="For safety, only 1 unit can be donated per appointment"
                  />
                </div>
                <div className="mb-5">
                  <label className="form-label text-muted small fw-bold">Select Date</label>
                  <div className="position-relative">
                    <input className="form-control form-control-lg bg-light border-0 px-4 rounded-4 fs-6 py-3 text-secondary" style={{ colorScheme: 'light' }} type="date" value={donationForm.scheduledDate} onChange={(e) => setDonationForm((p) => ({ ...p, scheduledDate: e.target.value }))} />
                  </div>
                </div>
                <button className="btn w-100 btn-danger btn-lg rounded-pill shadow-sm fw-bold border-0 py-3" type="submit">
                  Confirm & Schedule
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 border-0 h-100">
              <div className="d-flex align-items-center mb-4">
                <div className="bg-dark bg-opacity-10 p-2 rounded-circle text-dark me-3"><Calendar size={24} /></div>
                <h3 className="h5 mb-0 fw-bold text-dark">Donation History</h3>
              </div>

              <div className="pe-2 mt-2" style={{ maxHeight: 420, overflowY: "auto" }}>
                {donations.length === 0 ? (
                  <div className="text-center py-5">
                    <Calendar size={40} className="text-muted opacity-25 mb-3" />
                    <div className="text-secondary small fw-bold text-uppercase">No scheduled donations yet</div>
                  </div>
                ) : (
                  donations.map((d) => (
                    <div key={d._id} className="mb-3 p-4 bg-light rounded-4 border-0 d-flex justify-content-between align-items-center transition-all hover-shadow">
                      <div className="d-flex align-items-center">
                        <div className="bg-white rounded-3 shadow-sm p-3 d-flex flex-column align-items-center justify-content-center me-4" style={{ width: 60, height: 60 }}>
                          <span className="fw-bold text-danger fs-5">{d.bloodGroup}</span>
                        </div>
                        <div>
                          <div className="fw-bold text-dark mb-1 fs-5">{d.quantityUnits} Units</div>
                          <div className="small text-secondary fw-medium d-flex align-items-center">
                            <Calendar size={14} className="me-1" />
                            {new Date(d.scheduledDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div>
                        <span className={`badge ${d.status === "Completed" ? "bg-success bg-opacity-10 text-success" : d.status === "Cancelled" ? "bg-secondary bg-opacity-10 text-secondary" : "bg-warning bg-opacity-10 text-warning"} rounded-pill px-4 py-2 fw-bold`}>
                          {d.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}


