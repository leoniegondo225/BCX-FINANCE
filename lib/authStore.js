const KEYS = { users:"bcx_users", currentUser:"bcx_current_user" };

function lire(cle, def) {
  if (typeof window === "undefined") return def;
  try { return JSON.parse(localStorage.getItem(cle) || JSON.stringify(def)); }
  catch { return def; }
}
function ecrire(cle, val) {
  if (typeof window !== "undefined") localStorage.setItem(cle, JSON.stringify(val));
}

export function register({ firstName, lastName, businessName, city, email, password }) {
  const users = lire(KEYS.users, []);
  if (users.find(u => u.email === email?.trim().toLowerCase()))
    return { success:false, error:"Un compte existe déjà avec cet email." };
  const initials = `${firstName?.[0]||""}${lastName?.[0]||""}`.toUpperCase();
  const newUser = {
    id:`user-${Date.now()}`, firstName:firstName.trim(), lastName:lastName.trim(),
    fullName:`${firstName.trim()} ${lastName.trim()}`, businessName:businessName.trim(),
    city:city?.trim()||"Ma ville", email:email.trim().toLowerCase(), password,
    initials, role:"Gérant(e)", createdAt:new Date().toISOString(),
  };
  ecrire(KEYS.users, [...users, newUser]);
  setCurrentUser(newUser);
  return { success:true, user:newUser };
}

export function login(email, password) {
  const users = lire(KEYS.users, []);
  const user  = users.find(u => u.email === email?.trim().toLowerCase() && u.password === password);
  if (!user) return { success:false, error:"Email ou mot de passe incorrect." };
  setCurrentUser(user);
  return { success:true, user };
}

export function setCurrentUser(user) {
  ecrire(KEYS.currentUser, user);
  if (typeof window !== "undefined") {
    localStorage.setItem("bcx_merchant_info", JSON.stringify(user));
    localStorage.setItem("bcx_onboarded", "true");
  }
}
export function getCurrentUser() { return lire(KEYS.currentUser, null); }
export function isLoggedIn()     { return !!getCurrentUser(); }
export function logout() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEYS.currentUser);
  localStorage.removeItem("bcx_onboarded");
}
