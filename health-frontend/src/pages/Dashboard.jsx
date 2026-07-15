import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../components/AuthContext";

const ACTIVITY_LEVELS = [
  { value: "SEDENTARY", label: "Sedentary (little or no exercise)", multiplier: 1.2 },
  { value: "LIGHT", label: "Light (1-3 days/week)", multiplier: 1.375 },
  { value: "MODERATE", label: "Moderate (3-5 days/week)", multiplier: 1.55 },
  { value: "ACTIVE", label: "Active (6-7 days/week)", multiplier: 1.725 },
  { value: "VERY_ACTIVE", label: "Very active (hard exercise daily)", multiplier: 1.9 },
];

const GOALS = ["Lose weight", "Maintain weight", "Gain weight", "Build muscle"];

const emptyProfileForm = {
  height: "",
  weight: "",
  goalWeight: "",
  activityLevel: "SEDENTARY",
  goal: "Maintain weight",
  dietPreference: "",
  allergies: "",
  medicalConditions: "",
  bodyFatPercentage: "",
};

function calcAge(dateOfBirth) {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const diff = Date.now() - dob.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

function calcBmi(heightCm, weightKg) {
  const h = Number(heightCm) / 100;
  const w = Number(weightKg);
  if (!h || !w) return null;
  return w / (h * h);
}

function calcBmr({ heightCm, weightKg, age, gender }) {
  if (!heightCm || !weightKg || !age) return null;
  const base = 10 * Number(weightKg) + 6.25 * Number(heightCm) - 5 * age;
  return gender === "Female" ? base - 161 : base + 5;
}

function StatusBanner({ status }) {
  if (!status) return null;
  return (
    <div
      role="status"
      className={`mb-6 rounded-xl px-4 py-3 text-sm font-medium ${
        status.type === "success"
          ? "bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
          : "bg-[#FBEAE3] text-[#C05A3B]"
      }`}
    >
      {status.type === "success" ? "✅ " : "❌ "}
      {status.message}
    </div>
  );
}

function fieldClass() {
  return "w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none";
}

export default function Dashboard() {
  const { user, updateUser } = useAuth();

  // ---- User info card state ----
  const [userForm, setUserForm] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    gender: user?.gender || "Male",
    dateOfBirth: user?.dateOfBirth || "",
  });
  const [editingUser, setEditingUser] = useState(false);
  const [userStatus, setUserStatus] = useState(null);
  const [savingUser, setSavingUser] = useState(false);

  // ---- Health profile card state ----
  const [profile, setProfile] = useState(null); // null = not loaded/none yet
  const [profileForm, setProfileForm] = useState(emptyProfileForm);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!user?.id) return;

    console.groupCollapsed("[Dashboard] GET /api/health-profile/user/" + user.id);
    axios
      .get(`/api/health-profile/user/${user.id}`)
      .then((res) => {
        console.log("Profile found:", res.data);
        console.groupEnd();
        setProfile(res.data);
        setProfileForm({
          height: res.data.height ?? "",
          weight: res.data.weight ?? "",
          goalWeight: res.data.goalWeight ?? "",
          activityLevel: res.data.activityLevel || "SEDENTARY",
          goal: res.data.goal || "Maintain weight",
          dietPreference: res.data.dietPreference || "",
          allergies: res.data.allergies || "",
          medicalConditions: res.data.medicalConditions || "",
          bodyFatPercentage: res.data.bodyFatPercentage ?? "",
        });
      })
      .catch((err) => {
        console.warn("No profile yet or lookup failed:", err.response?.status);
        console.groupEnd();
        setProfile(null); // no profile yet — show the create form
      })
      .finally(() => setLoadingProfile(false));
  }, [user?.id]);

  if (!user) return null; // ProtectedRoute handles the redirect

  // ---------------- User info handlers ----------------

  function handleUserChange(field) {
    return (e) => setUserForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function saveUserInfo(e) {
    e.preventDefault();
    setSavingUser(true);
    setUserStatus(null);

    const payload = { ...user, ...userForm };
    console.groupCollapsed("[Dashboard] PUT /api/users/" + user.id);
    console.log("Payload:", payload);

    try {
      const res = await axios.put(`/api/users/${user.id}`, payload);
      console.log("Response:", res.data);
      console.groupEnd();

      const { password, ...safeUser } = res.data;
      updateUser(safeUser);
      setUserStatus({ type: "success", message: "Profile details updated." });
      setEditingUser(false);
    } catch (err) {
      console.error("Failed to update user:", err);
      console.groupEnd();
      setUserStatus({
        type: "error",
        message: err.response?.data?.message || "Could not save changes. Try again.",
      });
    } finally {
      setSavingUser(false);
    }
  }

  // ---------------- Health profile handlers ----------------

  function handleProfileChange(field) {
    return (e) => setProfileForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function buildProfilePayload() {
    const age = calcAge(user.dateOfBirth);
    const bmi = calcBmi(profileForm.height, profileForm.weight);
    const bmr = calcBmr({
      heightCm: profileForm.height,
      weightKg: profileForm.weight,
      age,
      gender: user.gender,
    });
    const activity = ACTIVITY_LEVELS.find((a) => a.value === profileForm.activityLevel);
    const tdee = bmr && activity ? bmr * activity.multiplier : null;

    return {
      height: Number(profileForm.height) || null,
      weight: Number(profileForm.weight) || null,
      goalWeight: profileForm.goalWeight ? Number(profileForm.goalWeight) : null,
      bmi,
      bmr,
      tdee,
      bodyFatPercentage: profileForm.bodyFatPercentage
        ? Number(profileForm.bodyFatPercentage)
        : null,
      activityLevel: profileForm.activityLevel,
      goal: profileForm.goal,
      dietPreference: profileForm.dietPreference,
      allergies: profileForm.allergies,
      medicalConditions: profileForm.medicalConditions,
      user: { id: user.id },
    };
  }

  async function saveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileStatus(null);

    const payload = buildProfilePayload();
    const isUpdate = Boolean(profile?.id);
    const url = isUpdate ? `/api/health-profile/${profile.id}` : "/api/health-profile";

    console.groupCollapsed(`[Dashboard] ${isUpdate ? "PUT" : "POST"} ${url}`);
    console.log("Payload:", payload);

    try {
      const res = isUpdate
        ? await axios.put(url, payload)
        : await axios.post(url, payload);

      console.log("Response:", res.data);
      console.groupEnd();

      setProfile(res.data);
      setProfileStatus({
        type: "success",
        message: isUpdate ? "Health profile updated." : "Health profile created.",
      });
      setEditingProfile(false);
    } catch (err) {
      console.error("Failed to save health profile:", err);
      console.groupEnd();
      setProfileStatus({
        type: "error",
        message: err.response?.data?.message || "Could not save your health profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  }

  const age = calcAge(user.dateOfBirth);
  const showProfileForm = editingProfile || (!loadingProfile && !profile);

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 bg-[var(--color-bg)]">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--color-primary)]">
            Dashboard
          </p>
          <h1 className="font-display text-3xl font-semibold text-[var(--color-primary-dark)] mt-1">
            Welcome, {user.fullName.split(" ")[0]}
          </h1>
        </div>

        {/* ---------------- User info card ---------------- */}
        <section className="bg-white rounded-3xl border border-[var(--color-border)] p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-semibold text-[var(--color-primary-dark)]">
              Account details
            </h2>
            {!editingUser && (
              <button
                onClick={() => setEditingUser(true)}
                className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)]"
              >
                Edit
              </button>
            )}
          </div>

          <StatusBanner status={userStatus} />

          {!editingUser ? (
            <dl className="grid sm:grid-cols-2 gap-y-4 gap-x-8 text-sm">
              <div>
                <dt className="text-[var(--color-text-muted)]">Full name</dt>
                <dd className="font-medium mt-0.5">{user.fullName}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">Email</dt>
                <dd className="font-medium mt-0.5">{user.email}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">Phone</dt>
                <dd className="font-medium mt-0.5">{user.phone || "—"}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">Gender</dt>
                <dd className="font-medium mt-0.5">{user.gender || "—"}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">Date of birth</dt>
                <dd className="font-medium mt-0.5">
                  {user.dateOfBirth || "—"}
                  {age ? ` (${age} yrs)` : ""}
                </dd>
              </div>
            </dl>
          ) : (
            <form onSubmit={saveUserInfo} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Full name"
                  value={userForm.fullName}
                  onChange={handleUserChange("fullName")}
                  className={fieldClass()}
                  required
                />
                <input
                  type="text"
                  placeholder="Phone"
                  value={userForm.phone}
                  onChange={handleUserChange("phone")}
                  className={fieldClass()}
                />
                <select
                  value={userForm.gender}
                  onChange={handleUserChange("gender")}
                  className={fieldClass()}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                <input
                  type="date"
                  value={userForm.dateOfBirth}
                  onChange={handleUserChange("dateOfBirth")}
                  className={fieldClass()}
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={savingUser}
                  className="bg-[var(--color-primary)] text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-[var(--color-primary-dark)] disabled:opacity-60"
                >
                  {savingUser ? "Saving…" : "Save changes"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingUser(false);
                    setUserStatus(null);
                  }}
                  className="px-6 py-2.5 rounded-lg font-semibold border border-[var(--color-border)]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>

        {/* ---------------- Health profile card ---------------- */}
        <section className="bg-white rounded-3xl border border-[var(--color-border)] p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-semibold text-[var(--color-primary-dark)]">
              Health profile
            </h2>
            <div className="flex items-center gap-4">
              {profile && (
                <Link
                  to="/meals"
                  className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)]"
                >
                  View meal plan →
                </Link>
              )}
              {profile && !editingProfile && (
                <button
                  onClick={() => setEditingProfile(true)}
                  className="text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-dark)]"
                >
                  Edit
                </button>
              )}
            </div>
          </div>

          <StatusBanner status={profileStatus} />

          {loadingProfile ? (
            <p className="text-sm text-[var(--color-text-muted)]">Loading…</p>
          ) : !showProfileForm ? (
            <dl className="grid sm:grid-cols-3 gap-y-5 gap-x-6 text-sm">
              <div>
                <dt className="text-[var(--color-text-muted)]">Height</dt>
                <dd className="font-medium mt-0.5">{profile.height} cm</dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">Weight</dt>
                <dd className="font-medium mt-0.5">{profile.weight} kg</dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">Goal weight</dt>
                <dd className="font-medium mt-0.5">{profile.goalWeight ?? "—"} kg</dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">BMI</dt>
                <dd className="font-medium mt-0.5">
                  {profile.bmi ? profile.bmi.toFixed(1) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">BMR</dt>
                <dd className="font-medium mt-0.5">
                  {profile.bmr ? `${Math.round(profile.bmr)} kcal` : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">TDEE</dt>
                <dd className="font-medium mt-0.5">
                  {profile.tdee ? `${Math.round(profile.tdee)} kcal` : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">Activity level</dt>
                <dd className="font-medium mt-0.5">
                  {ACTIVITY_LEVELS.find((a) => a.value === profile.activityLevel)?.label ||
                    profile.activityLevel}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">Goal</dt>
                <dd className="font-medium mt-0.5">{profile.goal}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-muted)]">Diet preference</dt>
                <dd className="font-medium mt-0.5">{profile.dietPreference || "—"}</dd>
              </div>
              <div className="sm:col-span-3">
                <dt className="text-[var(--color-text-muted)]">Allergies</dt>
                <dd className="font-medium mt-0.5">{profile.allergies || "None listed"}</dd>
              </div>
              <div className="sm:col-span-3">
                <dt className="text-[var(--color-text-muted)]">Medical conditions</dt>
                <dd className="font-medium mt-0.5">
                  {profile.medicalConditions || "None listed"}
                </dd>
              </div>
            </dl>
          ) : (
            <form onSubmit={saveProfile} className="space-y-4">
              {!profile && (
                <p className="text-sm text-[var(--color-text-muted)] -mt-2 mb-2">
                  You haven't set up a health profile yet — fill this in to get personalized targets.
                </p>
              )}

              <div className="grid sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs text-[var(--color-text-muted)]">Height (cm)</span>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={profileForm.height}
                    onChange={handleProfileChange("height")}
                    className={fieldClass() + " mt-1"}
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[var(--color-text-muted)]">Weight (kg)</span>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={profileForm.weight}
                    onChange={handleProfileChange("weight")}
                    className={fieldClass() + " mt-1"}
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[var(--color-text-muted)]">Goal weight (kg)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={profileForm.goalWeight}
                    onChange={handleProfileChange("goalWeight")}
                    className={fieldClass() + " mt-1"}
                  />
                </label>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs text-[var(--color-text-muted)]">Activity level</span>
                  <select
                    value={profileForm.activityLevel}
                    onChange={handleProfileChange("activityLevel")}
                    className={fieldClass() + " mt-1"}
                  >
                    {ACTIVITY_LEVELS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs text-[var(--color-text-muted)]">Goal</span>
                  <select
                    value={profileForm.goal}
                    onChange={handleProfileChange("goal")}
                    className={fieldClass() + " mt-1"}
                  >
                    {GOALS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs text-[var(--color-text-muted)]">Diet preference</span>
                <input
                  type="text"
                  placeholder="e.g. Vegetarian, Keto, No preference"
                  value={profileForm.dietPreference}
                  onChange={handleProfileChange("dietPreference")}
                  className={fieldClass() + " mt-1"}
                />
              </label>

              <label className="block">
                <span className="text-xs text-[var(--color-text-muted)]">
                  Body fat % (optional, if known)
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={profileForm.bodyFatPercentage}
                  onChange={handleProfileChange("bodyFatPercentage")}
                  className={fieldClass() + " mt-1"}
                />
              </label>

              <label className="block">
                <span className="text-xs text-[var(--color-text-muted)]">Allergies</span>
                <textarea
                  rows={2}
                  placeholder="e.g. Peanuts, shellfish"
                  value={profileForm.allergies}
                  onChange={handleProfileChange("allergies")}
                  className={fieldClass() + " mt-1"}
                />
              </label>

              <label className="block">
                <span className="text-xs text-[var(--color-text-muted)]">Medical conditions</span>
                <textarea
                  rows={2}
                  placeholder="e.g. Type 2 diabetes, hypertension"
                  value={profileForm.medicalConditions}
                  onChange={handleProfileChange("medicalConditions")}
                  className={fieldClass() + " mt-1"}
                />
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="bg-[var(--color-primary)] text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-[var(--color-primary-dark)] disabled:opacity-60"
                >
                  {savingProfile
                    ? "Saving…"
                    : profile
                    ? "Save changes"
                    : "Create health profile"}
                </button>
                {profile && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProfile(false);
                      setProfileStatus(null);
                    }}
                    className="px-6 py-2.5 rounded-lg font-semibold border border-[var(--color-border)]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}